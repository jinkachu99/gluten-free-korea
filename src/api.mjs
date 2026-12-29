import { areas, placeTypes, safetyLevels } from './data/places.ts';

const lifetime = 604800;
const cookieName = 'gf_admin_session';
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });
const failure = (message, status) => json({ error: message }, status);
const encode = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const decode = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (value) => value.charCodeAt(0));
const hmacKey = (token) => crypto.subtle.importKey('raw', encoder.encode(token), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

async function accessIdentity(request, email, env) {
  const assertion = request.headers.get('CF-Access-Jwt-Assertion');
  if (!assertion || request.headers.get('CF-Access-Authenticated-User-Email')?.toLowerCase() !== email ||
      !env.CF_ACCESS_AUDIENCE || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/i.test(env.CF_ACCESS_TEAM_DOMAIN ?? '')) return false;
  try {
    const [head, body, signature, extra] = assertion.split('.');
    if (!signature || extra !== undefined) return false;
    const { alg, kid } = JSON.parse(decoder.decode(decode(head)));
    const claims = JSON.parse(decoder.decode(decode(body)));
    const now = Date.now() / 1000;
    if (alg !== 'RS256' || !kid || claims.iss !== env.CF_ACCESS_TEAM_DOMAIN ||
        !Array.isArray(claims.aud) || !claims.aud.includes(env.CF_ACCESS_AUDIENCE) ||
        !Number.isFinite(claims.exp) || claims.exp <= now || (claims.nbf !== undefined && !(claims.nbf <= now)) ||
        claims.email?.toLowerCase() !== email) return false;
    const response = await fetch(env.CF_ACCESS_TEAM_DOMAIN + '/cdn-cgi/access/certs');
    if (!response.ok) return false;
    const { keys } = await response.json();
    const jwk = keys.find((key) => key.kid === kid);
    if (!jwk) return false;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, decode(signature), encoder.encode(head + '.' + body));
  } catch {
    return false;
  }
}

async function authenticated(request, email, env) {
  const cookie = request.headers.get('Cookie')?.split(/;\s*/).find((part) => part.startsWith(cookieName + '='));
  if (cookie && env.ADMIN_TOKEN) {
    try {
      const [expires, nonce, signature, extra] = cookie.slice(cookieName.length + 1).split('.');
      const now = Math.floor(Date.now() / 1000);
      if (/^\d{10,}$/.test(expires) && nonce && signature && extra === undefined &&
          Number(expires) > now && Number(expires) <= now + lifetime &&
          await crypto.subtle.verify('HMAC', await hmacKey(env.ADMIN_TOKEN), decode(signature), encoder.encode(email + '.' + expires + '.' + nonce))) return true;
    } catch {
      // A malformed cookie cannot authenticate the request.
    }
  }
  return accessIdentity(request, email, env);
}

function sessionCookie(value, maxAge, local) {
  return `${cookieName}=${value}; HttpOnly; ${local ? '' : 'Secure; '}SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

async function bodyOf(request) {
  if (!request.headers.get('Content-Type')?.match(/^application\/json\b/i) || !request.body) throw new Error('Send a JSON object.');
  const reader = request.body.getReader();
  let size = 0;
  let body = '';
  const streamDecoder = new TextDecoder();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 24000) {
        await reader.cancel();
        throw new Error('Request is too large.');
      }
      body += streamDecoder.decode(value, { stream: true });
    }
    let result;
    try { result = JSON.parse(body + streamDecoder.decode()); } catch { throw new Error('Send valid JSON.'); }
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error('Send a JSON object.');
    return result;
  } finally {
    reader.releaseLock();
  }
}

function field(body, name, limit, required = false) {
  const input = body[name];
  if (input != null && typeof input !== 'string') throw new Error(`${name} must be text.`);
  const value = input?.trim() ?? '';
  if (!value && required) throw new Error(`${name} is required.`);
  if (value.length > limit) throw new Error(`${name} is too long.`);
  return value;
}

function coordinates(lat, lng, required) {
  if (lat == null && lng == null && !required) return { lat: null, lng: null };
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    throw new Error('Enter a valid latitude and longitude together.');
  }
  return { lat, lng };
}

function submission(body) {
  const name = field(body, 'name', 160, true);
  const korean = field(body, 'korean', 160);
  const area = field(body, 'area', 80, true);
  const neighborhood = field(body, 'neighborhood', 300, true);
  const type = field(body, 'type', 80, true);
  const safety = field(body, 'safety', 80, true);
  if (!areas.includes(area) || !placeTypes.includes(type) || !safetyLevels.includes(safety)) throw new Error('Choose a valid area, place type and safety level.');
  const source_url = field(body, 'sourceUrl', 2000);
  if (source_url) {
    let url;
    try { url = new URL(source_url); } catch { throw new Error('Enter a valid source URL.'); }
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Use an HTTP or HTTPS source URL.');
  }
  return {
    id: 'community-' + crypto.randomUUID(),
    name, korean, map_term: (korean || name) + ' ' + neighborhood, area, neighborhood, type, safety,
    order_tip: field(body, 'order', 1200, true), note: field(body, 'note', 2400, true),
    hours: field(body, 'hours', 300), reservation: field(body, 'reservation', 300),
    source_url, ...coordinates(body.lat, body.lng, false), submitter: field(body, 'submitter', 250),
    status: 'pending', review_note: null, created_at: new Date().toISOString(), reviewed_at: null,
  };
}

function publicPlace(row) {
  return {
    id: row.id, name: row.name, korean: row.korean, mapTerm: row.map_term, area: row.area,
    neighborhood: row.neighborhood, type: row.type, safety: row.safety, order: row.order_tip,
    note: row.note, hours: row.hours, reservation: row.reservation, lat: row.lat, lng: row.lng,
    source: row.source_url ? { label: 'Submitted source', url: row.source_url } : undefined, community: true,
  };
}

export function createMemoryStore() {
  const records = new Map();
  return {
    list: (status) => [...records.values()].filter((row) => row.status === status).reverse(),
    insert: (row) => records.set(row.id, row),
    get: (id) => records.get(id),
    review(id, update) {
      const row = records.get(id);
      if (row?.status !== 'pending') return null;
      const reviewed = { ...row, ...update };
      records.set(id, reviewed);
      return reviewed;
    },
  };
}

export function createD1Store(db) {
  const columns = ['id', 'name', 'korean', 'map_term', 'area', 'neighborhood', 'type', 'safety',
    'order_tip', 'note', 'hours', 'reservation', 'source_url', 'lat', 'lng', 'submitter', 'created_at'];
  return {
    async list(status) {
      const { results } = await db.prepare('SELECT * FROM submissions WHERE status = ? ORDER BY created_at DESC').bind(status).all();
      return results;
    },
    insert: (row) => db.prepare(`INSERT INTO submissions (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`)
      .bind(...columns.map((key) => row[key])).run(),
    get: (id) => db.prepare('SELECT * FROM submissions WHERE id = ?').bind(id).first(),
    review: (id, row) => db.prepare(`UPDATE submissions SET lat = ?, lng = ?, safety = ?, status = ?, review_note = ?, reviewed_at = ?
      WHERE id = ? AND status = 'pending' RETURNING *`).bind(row.lat, row.lng, row.safety, row.status, row.review_note, row.reviewed_at, id).first(),
  };
}

export async function handleApi(request, store, env, { local = false } = {}) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const email = (env.ADMIN_EMAIL || 'info@mrhouse.co.kr').toLowerCase();
  const action = path.match(/^\/api\/admin\/submissions\/([\w-]+)\/(approve|reject)$/);
  const routes = {
    '/api/places': 'GET', '/api/submissions': 'POST', '/api/admin/me': 'GET',
    '/api/admin/login': 'POST', '/api/admin/logout': 'POST', '/api/admin/submissions': 'GET',
  };
  const allowed = Object.hasOwn(routes, path) ? routes[path] : action ? 'POST' : null;
  if (!allowed) return failure('Not found.', 404);
  if (method !== allowed) return json({ error: 'Method not allowed.' }, 405, { Allow: allowed });
  const origin = request.headers.get('Origin');
  if (method === 'POST' && origin && origin !== url.origin) return failure('Invalid origin.', 403);
  try {
    if (path === '/api/admin/login') {
      if (!env.ADMIN_TOKEN) return failure('Passcode sign-in is not configured.', 503);
      let body;
      try { body = await bodyOf(request); } catch (error) { return failure(error.message, 400); }
      const key = await hmacKey(env.ADMIN_TOKEN);
      const challenge = encoder.encode('gf-admin-passcode-check');
      const expected = await crypto.subtle.sign('HMAC', key, challenge);
      const passcodeKey = await hmacKey(typeof body.passcode === 'string' && body.passcode ? body.passcode : '\0');
      if (!await crypto.subtle.verify('HMAC', passcodeKey, expected, challenge) ||
          typeof body.email !== 'string' || body.email.trim().toLowerCase() !== email) return failure('Email or passcode is incorrect.', 401);
      const data = `${Math.floor(Date.now() / 1000) + lifetime}.${crypto.randomUUID()}`;
      const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(email + '.' + data));
      return json({ email }, 200, { 'Set-Cookie': sessionCookie(data + '.' + encode(signature), lifetime, local) });
    }
    if (path === '/api/admin/logout') {
      const logoutUrl = await accessIdentity(request, email, env) ? '/cdn-cgi/access/logout' : undefined;
      return json({ ok: true, logoutUrl }, 200, { 'Set-Cookie': sessionCookie('', 0, local) });
    }
    if (path.startsWith('/api/admin/') && !await authenticated(request, email, env)) return failure('Owner sign-in required.', 401);
    if (path === '/api/admin/me') return json({ email });
    if (!store) return failure('Submissions storage is not configured.', 503);
    if (path === '/api/places') return json({ places: (await store.list('approved')).map(publicPlace) });
    if (path === '/api/submissions') {
      let row;
      try { row = submission(await bodyOf(request)); } catch (error) { return failure(error.message, 400); }
      await store.insert(row);
      return json({ id: row.id, status: row.status }, 201);
    }
    if (path === '/api/admin/submissions') {
      const status = url.searchParams.get('status') ?? 'pending';
      if (!['pending', 'approved', 'rejected'].includes(status)) return failure('Unknown review status.', 400);
      return json({ submissions: await store.list(status) });
    }
    const [, id, decision] = action;
    const row = await store.get(id);
    if (!row) return failure('Submission not found.', 404);
    if (row.status !== 'pending') return failure('This submission has already been reviewed.', 409);
    let update;
    try {
      const body = request.body ? await bodyOf(request) : {};
      const approve = decision === 'approve';
      const safety = approve && Object.hasOwn(body, 'safety') ? body.safety : row.safety;
      if (!safetyLevels.includes(safety)) throw new Error('Choose a valid safety level.');
      update = {
        ...(approve ? coordinates(Object.hasOwn(body, 'lat') ? body.lat : row.lat, Object.hasOwn(body, 'lng') ? body.lng : row.lng, true)
          : { lat: row.lat, lng: row.lng }),
        safety, status: approve ? 'approved' : 'rejected', review_note: field(body, 'reviewNote', 1200) || null,
        reviewed_at: new Date().toISOString(),
      };
    } catch (error) { return failure(error.message, 400); }
    const reviewed = await store.review(id, update);
    return reviewed ? json({ submission: reviewed }) : failure('This submission has already been reviewed.', 409);
  } catch (error) {
    console.error('API request failed', { method, name: error?.name });
    return failure('The request could not be completed. Try again later.', 500);
  }
}
