import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { api } from './client-api.ts';
import { areas, places, placeTypes, safetyLevels, type Place } from './data/places.ts';
import { filterPlaces, mergePlaces } from './guide.ts';
import { MapLinks, PageLink } from './links.tsx';
import { PlacesMap, regions } from './places-map.tsx';

export function Finder({ CopyButton }: {
  CopyButton: ComponentType<{ value: string; label: string; className: string }>;
}) {
  const [query, setQuery] = useState('');
  const [area, setArea] = useState<Place['area'] | 'All'>('All');
  const [safety, setSafety] = useState<Place['safety'] | 'All'>('All');
  const [type, setType] = useState<Place['type'] | 'All'>('All');
  const [region, setRegion] = useState<keyof typeof regions>('All Korea');
  const [jump, setJump] = useState(0);
  const [selection, setSelection] = useState<string>();
  const [community, setCommunity] = useState<Place[]>([]);
  const [status, setStatus] = useState('');
  const cards = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    api<{ places: Place[] }>('/places', { signal: controller.signal }).then(({ places }) => {
      setCommunity(places);
    }).catch(() => {
      if (!controller.signal.aborted) setStatus('Community places are temporarily unavailable. Curated places are shown below.');
    });
    return () => controller.abort();
  }, []);

  const listed = useMemo(() => {
    const combined = mergePlaces(places, community);
    return filterPlaces(area, safety, type, query, region === 'All Korea' ? combined :
      combined.filter((place) => place.area.split(' - ')[0] === region));
  }, [area, safety, type, query, community, region]);
  const selected = listed.find((place) => place.id === selection);
  const selectMarker = useCallback((id: string) => { setSelection(id); }, []);

  useEffect(() => {
    const list = cards.current;
    const card = list?.querySelector<HTMLElement>('[data-selected="true"]');
    if (list && card && list.scrollHeight > list.clientHeight) list.scrollTop += card.getBoundingClientRect().top - list.getBoundingClientRect().top;
  }, [selected]);

  function reset() { setQuery(''); setArea('All'); setSafety('All'); setType('All'); setRegion('All Korea'); setSelection(undefined); setJump((value) => value + 1); }

  return <section className="finder wrap" aria-labelledby="finder-title">
    <div className="finder-intro">
      <div><p className="eyebrow finder-tag">SOUTH KOREA · RESTAURANT FINDER</p>
      <h1 id="finder-title">Find gluten-free food in Korea</h1>
      <p>Explore restaurants and bakeries on the map, then open directions in Naver Map or KakaoMap.</p></div>
      <PageLink href="/submit" className="button primary">+ Submit a place</PageLink>
    </div>
    <div className="finder-layout">
      <aside className="finder-sidebar" aria-label="Restaurant results and filters">
        <div className="finder-controls">
          <label className="finder-field">Search places
            <input type="search" placeholder="Name, neighborhood, or dish" value={query} onChange={(event) => { setQuery(event.target.value); setSelection(undefined); }} />
          </label>
          <div className="finder-filters">
            <Filter title="Area" value={area} choices={areas} onChange={(value) => { setArea(value); setSelection(undefined); if (value !== 'All') setRegion(value.startsWith('Seoul') ? 'Seoul' : value === 'Busan' ? 'Busan' : 'Jeju'); else setRegion('All Korea'); }} />
            <Filter title="Safety" value={safety} choices={safetyLevels} onChange={(value) => { setSafety(value); setSelection(undefined); }} />
            <Filter title="Place type" value={type} choices={placeTypes} onChange={(value) => { setType(value); setSelection(undefined); }} />
          </div>
          <p className="finder-count" role="status">{listed.length} {listed.length === 1 ? 'place' : 'places'}</p>
          {status && <p className="finder-note" role="status">{status}</p>}
        </div>
        <div className="finder-results" ref={cards}>
          {!listed.length && <div className="empty"><p>No places match. Try a different search or clear the filters.</p>
            <button type="button" className="button secondary compact" onClick={reset}>Reset filters</button></div>}
          {listed.map((place) => {
            const active = selection === place.id;
            return <article key={place.id} className="finder-card" data-selected={active}>
              <button className="finder-card-select" type="button" aria-expanded={active} aria-controls={'details-' + place.id} onClick={() => setSelection(active ? undefined : place.id)}>
                <span className="card-meta"><span className={'badge ' + (place.safety === 'Dedicated GF' ? 'safe' : 'caution')}>{place.safety}</span><span>{place.type}</span></span>
                <span className="finder-place-title">{place.name}</span>
                {place.korean && <span lang="ko" className="local-name">{place.korean}</span>}
                <span className="finder-note">{place.neighborhood}</span>
                {place.community && <span className="community-badge">Community verified</span>}
              </button>
              <div className="finder-details" id={'details-' + place.id} hidden={!active}>
                <p><b>What to order:</b> {place.order}</p>
                <p>{place.note}</p>
                <p><b>Hours:</b> {place.hours || 'Check Naver Map for current hours.'}</p>
                {place.reservation && <p><b>Reservations:</b> {place.reservation}</p>}
                <MapLinks term={place.mapTerm} lat={place.lat} lng={place.lng} />
                <CopyButton value={place.mapTerm} label="Copy Korean search term" className="button secondary compact" />
                {place.source && <a className="text-link place-source" href={place.source.url} target="_blank" rel="noreferrer">{place.source.label} ↗</a>}
              </div>
            </article>;
          })}
        </div>
      </aside>
      <div className="finder-map">
        <div className="region-buttons" aria-label="Jump to a region">
          {(Object.keys(regions) as (keyof typeof regions)[]).map((key) =>
            <button key={key} type="button" aria-pressed={key === region && area === 'All'} onClick={() => { setRegion(key); setArea('All'); setSelection(undefined); setJump((value) => value + 1); }}>{key}</button>)}
        </div>
        <PlacesMap places={listed} selection={selected} view={regions[region]} jump={jump} onSelect={selectMarker} />
      </div>
    </div>
    <p className="finder-advisory"><strong>Dedicated GF</strong> indicates sources describe an entirely gluten-free kitchen or menu. <strong>GF-Friendly</strong> means gluten-free options, often in a shared kitchen. Confirm ingredients and preparation with staff using the <PageLink href="/dining-card">Korean Dining Card</PageLink>.</p>
  </section>;
}

function Filter<T extends string>({ choices, title, value, onChange }: { choices: readonly T[]; title: string; value: T | 'All'; onChange: (value: T | 'All') => void }) {
  return <label className="finder-field">{title}<select value={value} onChange={(event) => onChange(event.target.value as T | 'All')}>
    <option value="All">All</option>
    {choices.map((choice) => <option key={choice}>{choice}</option>)}
  </select></label>;
}
