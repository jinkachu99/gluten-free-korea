import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from '../src/worker.mjs';

function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const env = {
    ADMIN_TOKEN: 'test-only-passcode',
    DB: { prepare(sql) {
      const stmt = db.prepare(sql);
      return { bind: (...args) => ({ first: () => stmt.get(...args) ?? null, all: () => ({ results: stmt.all(...args) }), run: () => stmt.run(...args) }) };
    } },
  };
  function request(path, { body, cookie, headers = {}, method = body === undefined ? 'GET' : 'POST' } = {}) {
    return worker.fetch(new Request('https://example.test' + path, {
      method,
      headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(cookie ? { Cookie: cookie } : {}), ...headers },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }), env);
  }
  return { db, env, request };
}

const sample = {
  name: 'Test Cafe', korean: '테스트', area: 'Busan', neighborhood: 'Haeundae', type: 'Bakery / cafe',
  safety: 'GF-Friendly', order: 'Rice cake', note: 'Shared equipment', sourceUrl: 'https://example.test/listing',
  submitter: 'private@example.test',
};

test('Pages Worker validates submissions and exposes only approved public fields', async (t) => {
  const { db, request } = setup(t);
  db.exec(await readFile(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8'));
  assert.deepEqual(await (await request('/api/places')).json(), { places: [] });
  assert.equal((await request('/api/submissions', { body: {} })).status, 400);
  assert.equal((await request('/api/submissions', { body: { ...sample, lat: 35 } })).status, 400);
  assert.equal((await request('/api/submissions', { body: { ...sample, sourceUrl: 'javascript:void(0)' } })).status, 400);
  assert.equal((await request('/api/submissions', { body: sample, headers: { Origin: 'https://unrelated.test' } })).status, 403);
  assert.equal((await request('/api/submissions')).status, 405);
  assert.equal((await request('/api/no-such-route')).status, 404);
  const saved = await request('/api/submissions', { body: { ...sample, status: 'approved' } });
  assert.equal(saved.status, 201);
  const { id, status } = await saved.json();
  assert.equal(status, 'pending');
  assert.deepEqual(await (await request('/api/places')).json(), { places: [] });
  assert.equal((await request('/api/admin/submissions')).status, 401);
  assert.equal((await request('/api/admin/submissions', { headers: { 'CF-Access-Authenticated-User-Email': 'info@mrhouse.co.kr' } })).status, 401);
  assert.equal((await request('/api/admin/login', { body: { email: 'someone@example.test', passcode: 'test-only-passcode' } })).status, 401);
  const login = await request('/api/admin/login', { body: { email: 'INFO@MRHOUSE.CO.KR', passcode: 'test-only-passcode' } });
  assert.equal(login.status, 200);
  const setCookie = login.headers.get('Set-Cookie');
  assert.match(setCookie, /; HttpOnly; Secure; SameSite=Lax; Path=\/; Max-Age=604800$/);
  const cookie = setCookie.split(';')[0];
  assert.equal((await request('/api/admin/me', { cookie: cookie + 'tampered' })).status, 401);
  assert.deepEqual(await (await request('/api/admin/me', { cookie })).json(), { email: 'info@mrhouse.co.kr' });
  const pending = await (await request('/api/admin/submissions?status=pending', { cookie })).json();
  assert.equal(pending.submissions[0].submitter, sample.submitter);
  assert.equal((await request('/api/admin/submissions/' + id + '/approve', { body: {}, cookie })).status, 400);
  const approve = await request('/api/admin/submissions/' + id + '/approve', {
    body: { lat: 35.16, lng: 129.11, safety: 'Dedicated GF', reviewNote: 'Private' }, cookie,
  });
  assert.equal(approve.status, 200);
  const visible = await (await request('/api/places')).json();
  assert.deepEqual(visible.places, [{
    id, name: sample.name, korean: sample.korean, mapTerm: '테스트 Haeundae', area: sample.area, neighborhood: sample.neighborhood,
    type: sample.type, safety: 'Dedicated GF', order: sample.order, note: sample.note, hours: '', reservation: '',
    lat: 35.16, lng: 129.11, source: { label: 'Submitted source', url: sample.sourceUrl }, community: true,
  }]);
  const second = await (await request('/api/submissions', { body: sample })).json();
  assert.equal((await request('/api/admin/submissions/' + second.id + '/reject', { body: { reviewNote: 'Not enough evidence' }, cookie })).status, 200);
  assert.equal((await request('/api/admin/submissions/' + second.id + '/approve', { body: {}, cookie })).status, 409);
  assert.equal((await (await request('/api/admin/submissions?status=rejected', { cookie })).json()).submissions[0].id, second.id);
  assert.equal((await (await request('/api/admin/submissions?status=approved', { cookie })).json()).submissions[0].id, id);
  assert.deepEqual(await (await request('/api/places')).json(), visible);
  const logout = await request('/api/admin/logout', { body: {}, cookie });
  assert.match(logout.headers.get('Set-Cookie'), /gf_admin_session=;.*Max-Age=0$/);
  assert.equal((await request('/api/admin/me')).status, 401);
});

test('Pages Worker serves clean prerendered routes and falls back only for known pages', async () => {
  const env = { ASSETS: { fetch: (request) => {
    const path = new URL(request.url).pathname;
    return new Response(path, { status: ['/', '/dining-card'].includes(path) ? 200 : 404 });
  } } };
  assert.equal(await (await worker.fetch(new Request('https://example.test/dining-card/'), env)).text(), '/dining-card');
  assert.equal(await (await worker.fetch(new Request('https://example.test/submit'), env)).text(), '/');
  assert.equal((await worker.fetch(new Request('https://example.test/missing'), env)).status, 404);
  assert.equal((await worker.fetch(new Request('https://example.test/api/places'), env)).status, 503);
});
