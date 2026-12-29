import { useState, type FormEvent } from 'react';
import { api, post } from './client-api.ts';
import { areas, placeTypes, safetyLevels, type Place, type Point } from './data/places.ts';
import { PageLink } from './links.tsx';
import { PinMap } from './places-map.tsx';

const centers: Record<Place['area'], Point> = {
  'Seoul - Itaewon/Yongsan': [37.534, 126.994],
  'Seoul - Hongdae/Mapo': [37.553, 126.922],
  'Seoul - Gangnam/Seongsu': [37.52, 127.042],
  'Seoul - Myeongdong/Jongno': [37.571, 126.983],
  Busan: [35.165, 129.115],
  Jeju: [33.48, 126.51],
  'Seoul - Yeongdeungpo': [37.523, 126.894],
};

export function SubmitPage() {
  const [area, setArea] = useState<Place['area'] | ''>('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const point: Point | null = lat && lng && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))
    ? [Number(lat), Number(lng)] : null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setSending(true);
    setError('');
    try {
      await api('/submissions', post({ ...form, lat: lat ? Number(lat) : null, lng: lng ? Number(lng) : null }));
      setSent(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not send your submission.');
    } finally {
      setSending(false);
    }
  }

  return <section className="section wrap workflow" aria-labelledby="submit-title">
    <p className="eyebrow">COMMUNITY SUGGESTIONS</p>
    <h1 id="submit-title">Submit a place</h1>
    {sent ? <div className="workflow-panel" role="status">
      <h2 className="form-success">Thanks! Your submission was saved.</h2>
      <p>It stays off the public map until the site owner (info@mrhouse.co.kr) reviews and approves it.</p>
      <PageLink href="/" className="button secondary">Back to the map</PageLink>
    </div> : <>
      <p>Know a restaurant or bakery that offers gluten-free food? Tell us what to order and what other diners should double-check.</p>
      <form className="workflow-panel place-form" onSubmit={submit}>
        <div className="form-grid">
          <label className="form-field">Name (English)<input name="name" required maxLength={160} /></label>
          <label className="form-field">Korean name (optional)<input name="korean" maxLength={160} /></label>
          <label className="form-field">Area<select name="area" required value={area} onChange={(event) => setArea(event.target.value as typeof area)}>
            <option value="">Choose an area</option>{areas.map((choice) => <option key={choice}>{choice}</option>)}
          </select></label>
          <label className="form-field">Neighborhood / address<input name="neighborhood" required maxLength={300} /></label>
          <label className="form-field">Place type<select name="type" required defaultValue="">
            <option value="">Choose a place type</option>{placeTypes.map((choice) => <option key={choice}>{choice}</option>)}
          </select></label>
          <label className="form-field">Safety<select name="safety" required defaultValue="">
            <option value="">Choose a safety level</option>{safetyLevels.map((choice) => <option key={choice}>{choice}</option>)}
          </select></label>
        </div>
        <p className="form-hint">Choose Dedicated GF only for a fully gluten-free kitchen or menu. Choose GF-Friendly for places offering gluten-free options in a shared kitchen.</p>
        <label className="form-field">What to order<textarea name="order" required maxLength={1200} rows={2} /></label>
        <label className="form-field">Notes / cross-contamination info<textarea name="note" required maxLength={2400} rows={3} /></label>
        <div className="form-grid">
          <label className="form-field">Hours (optional)<input name="hours" maxLength={300} /></label>
          <label className="form-field">Reservation note (optional)<input name="reservation" maxLength={300} /></label>
          <label className="form-field">Source / Naver Map URL (optional)<input name="sourceUrl" type="url" maxLength={2000} placeholder="https://" /></label>
          <label className="form-field">Your name or email (optional)<input name="submitter" maxLength={250} /><span className="form-hint">Visible only to the reviewer.</span></label>
        </div>
        <div><h2>Location pin (optional)</h2><p className="form-hint">Tap the map to drop a pin, or enter both coordinates manually.</p></div>
        <PinMap center={centers[area || areas[0]]} point={point} onPick={([latitude, longitude]) => { setLat(String(latitude)); setLng(String(longitude)); }} />
        <div className="form-grid">
          <label className="form-field">Latitude<input type="number" min="-90" max="90" step="any" value={lat} onChange={(event) => setLat(event.target.value)} /></label>
          <label className="form-field">Longitude<input type="number" min="-180" max="180" step="any" value={lng} onChange={(event) => setLng(event.target.value)} /></label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="actions"><button type="submit" className="button primary" disabled={sending}>{sending ? 'Sending…' : 'Send for review'}</button>
          <span className="form-hint">Your suggestion won’t appear until it’s approved.</span></div>
      </form>
    </>}
  </section>;
}
