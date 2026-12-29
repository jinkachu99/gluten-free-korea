import { useEffect, useState, type FormEvent } from 'react';
import { ApiError, api, post } from './client-api.ts';
import { safetyLevels, type Place } from './data/places.ts';
import { MapLinks } from './links.tsx';

const tabs = ['pending', 'approved', 'rejected'] as const;
type Status = typeof tabs[number];
type Submission = {
  id: string; name: string; korean: string; map_term: string; area: string; neighborhood: string;
  type: string; safety: Place['safety']; order_tip: string; note: string; hours: string; reservation: string;
  source_url: string; lat: number | null; lng: number | null; submitter: string; status: Status;
  review_note: string | null; created_at: string; reviewed_at: string | null;
};

const label = (status: Status) => status.charAt(0).toUpperCase() + status.slice(1);
const message = (error: unknown) => error instanceof Error ? error.message : 'The request could not be completed.';

export function ReviewPage() {
  const [email, setEmail] = useState<string | null>();
  const [tab, setTab] = useState<Status>('pending');
  const [queue, setQueue] = useState<{ tab: Status; rows: Submission[] }>();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api<{ email: string }>('/admin/me', { signal: controller.signal }).then(({ email }) => setEmail(email)).catch((error) => {
      if (controller.signal.aborted) return;
      setEmail(null);
      if (!(error instanceof ApiError && error.status === 401)) setError(message(error));
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!email) return;
    const controller = new AbortController();
    api<{ submissions: Submission[] }>('/admin/submissions?status=' + tab, { signal: controller.signal }).then(({ submissions }) => {
      setQueue({ tab, rows: submissions });
    }).catch((error) => {
      if (controller.signal.aborted) return;
      if (error instanceof ApiError && error.status === 401) { setEmail(null); setQueue(undefined); }
      setError(message(error));
    });
    return () => controller.abort();
  }, [email, tab, reload]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      const { email } = await api<{ email: string }>('/admin/login', post(form));
      setTab('pending');
      setEmail(email);
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      const { logoutUrl } = await api<{ logoutUrl?: string }>('/admin/logout', post());
      setEmail(null);
      setQueue(undefined);
      setNotice('');
      if (logoutUrl) window.location.assign(logoutUrl);
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }

  function reviewed(id: string, outcome: 'approve' | 'reject') {
    setQueue((current) => current && { ...current, rows: current.rows.filter((row) => row.id !== id) });
    setNotice(outcome === 'approve' ? 'Approved. The place is now visible on the public map.' : 'Rejected. The place stays off the public map.');
  }

  function selectTab(next: Status) {
    if (next === tab) return;
    setTab(next);
    setQueue(undefined);
    setError('');
    setNotice('');
  }

  return <section className="section wrap workflow" aria-labelledby="review-title">
    <div className="review-header">
      <div><p className="eyebrow">PRIVATE MODERATION</p><h1 id="review-title">Owner review</h1></div>
      {email && <button className="button secondary" type="button" onClick={signOut} disabled={busy}>Sign out</button>}
    </div>
    {email === undefined && <p role="status">Checking your session…</p>}
    {email === null && <>
      <p>Sign in to check submissions before they appear on the map.</p>
      <form className="workflow-panel place-form" onSubmit={signIn}>
        <h2>Owner sign-in</h2>
        <label className="form-field">Owner email<input name="email" type="email" defaultValue="info@mrhouse.co.kr" autoComplete="username" required /></label>
        <label className="form-field">Admin passcode<input name="passcode" type="password" autoComplete="current-password" required /></label>
        <div><button className="button primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></div>
      </form>
    </>}
    {email && <>
      <p>Signed in as <b>{email}</b>. Verify the address, safety level, and cross-contamination notes before approving.</p>
      <div className="review-tabs" role="group" aria-label="Submission status">{tabs.map((status) => <button type="button" key={status} aria-pressed={status === tab} onClick={() => selectTab(status)}>{label(status)}</button>)}</div>
      {notice && <p className="form-success" role="status">{notice}</p>}
      {!queue && !error && <p role="status">Loading {tab} submissions…</p>}
      {queue?.tab === tab && (queue.rows.length === 0
        ? <div className="workflow-panel">No {tab} submissions.</div>
        : <div className="review-list">{queue.rows.map((row) => <ReviewCard row={row} key={row.id} onReviewed={reviewed} onExpired={() => { setEmail(null); setQueue(undefined); setError('Your session expired. Sign in again.'); }} />)}</div>)}
      {!queue && error && <button type="button" className="button secondary" onClick={() => { setError(''); setReload(reload + 1); }}>Retry loading</button>}
    </>}
    {error && <p className="form-error" role="alert">{error}</p>}
  </section>;
}

function ReviewCard({ row, onReviewed, onExpired }: {
  row: Submission; onReviewed: (id: string, outcome: 'approve' | 'reject') => void; onExpired: () => void;
}) {
  const [lat, setLat] = useState(row.lat?.toString() ?? '');
  const [lng, setLng] = useState(row.lng?.toString() ?? '');
  const [safety, setSafety] = useState(row.safety);
  const [reviewNote, setReviewNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const point = { lat: lat ? Number(lat) : null, lng: lng ? Number(lng) : null };
  const fields = {
    Area: row.area, 'Neighborhood / address': row.neighborhood, Type: row.type, Safety: row.safety,
    'What to order': row.order_tip, 'Cross-contamination notes': row.note, Hours: row.hours,
    Reservation: row.reservation, 'Map search term': row.map_term, 'Submitted by': row.submitter,
    'Submitted at': row.created_at, Coordinates: row.lat == null ? null : `${row.lat}, ${row.lng}`,
    'Review note': row.review_note, 'Reviewed at': row.reviewed_at,
  };

  async function review(outcome: 'approve' | 'reject') {
    setError('');
    setBusy(true);
    try {
      await api('/admin/submissions/' + encodeURIComponent(row.id) + '/' + outcome,
        post(outcome === 'approve' ? { ...point, safety, reviewNote } : { reviewNote }));
      onReviewed(row.id, outcome);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onExpired();
      else setError(message(error));
    } finally {
      setBusy(false);
    }
  }

  return <article className="workflow-panel review-card">
    <div><h2>{row.name}</h2>{row.korean && <p lang="ko">{row.korean}</p>}</div>
    <dl className="review-details">{Object.entries(fields).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value || '—'}</dd></div>)}
      <div><dt>Source</dt><dd>{row.source_url ? <a href={row.source_url} target="_blank" rel="noreferrer">Open submitted source ↗</a> : '—'}</dd></div>
    </dl>
    <MapLinks term={row.map_term} lat={point.lat} lng={point.lng} />
    {row.status === 'pending' && <form className="place-form" onSubmit={(event) => { event.preventDefault(); void review('approve'); }}>
      <p className="form-hint">A valid location is required to approve a place.</p>
      <div className="review-edit">
        <label className="form-field">Latitude<input type="number" min="-90" max="90" step="any" required value={lat} onChange={(event) => setLat(event.target.value)} /></label>
        <label className="form-field">Longitude<input type="number" min="-180" max="180" step="any" required value={lng} onChange={(event) => setLng(event.target.value)} /></label>
        <label className="form-field">Safety level<select value={safety} onChange={(event) => setSafety(event.target.value as typeof safety)}>
          {safetyLevels.map((option) => <option key={option}>{option}</option>)}
        </select></label>
      </div>
      <label className="form-field">Private review note (optional)<textarea rows={2} maxLength={1200} value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="actions"><button className="button primary" type="submit" disabled={busy}>Approve</button>
        <button className="button secondary" type="button" disabled={busy} onClick={() => void review('reject')}>Reject</button></div>
    </form>}
  </article>;
}
