import { useEffect, useRef, useState } from 'react';
import type { LayerGroup, Map as LeafletMap, Marker } from 'leaflet';
import type { Place, Point } from './data/places.ts';
import 'leaflet/dist/leaflet.css';

const korea: Point = [36.1, 127.9];
export const regions = {
  'All Korea': { center: korea, zoom: 6 },
  Seoul: { center: [37.551, 126.97], zoom: 11 },
  Busan: { center: [35.165, 129.115], zoom: 12 },
  Jeju: { center: [33.48, 126.51], zoom: 12 },
} satisfies Record<string, View>;

type View = { center: Point; zoom: number };
type MapAPI = { leaflet: typeof import('leaflet'); map: LeafletMap; layer: LayerGroup };

function useMap(view: View, onPick?: (point: Point) => void) {
  const container = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<MapAPI>();
  const [error, setError] = useState('');
  const initialView = useRef(view);
  const handlePick = useRef(onPick);
  useEffect(() => { handlePick.current = onPick; }, [onPick]);

  useEffect(() => {
    let canceled = false;
    let map: LeafletMap | undefined;
    let resize: ResizeObserver | undefined;
    setApi(undefined);
    void import('leaflet').then((leaflet) => {
      if (canceled || !container.current) return;
      map = leaflet.map(container.current, { scrollWheelZoom: false, minZoom: 4, maxZoom: 19, zoomSnap: 0.5 })
        .setView(initialView.current.center, initialView.current.zoom);
      const tiles = leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);
      tiles.on('tileerror', () => setError('Some map tiles could not load. You can still use the place links.'));
      tiles.on('tileload', () => setError(''));
      map.on('click', ({ latlng }) => {
        const point: Point = [Number(latlng.lat.toFixed(6)), Number(latlng.lng.toFixed(6))];
        handlePick.current?.(point);
      });
      resize = new ResizeObserver(() => map?.invalidateSize({ pan: false }));
      resize.observe(container.current);
      setApi({ leaflet, map, layer: leaflet.layerGroup().addTo(map) });
    }).catch(() => {
      if (!canceled) setError('The interactive map could not load.');
    });
    return () => {
      canceled = true;
      resize?.disconnect();
      map?.remove();
    };
  }, []);

  return { container, api, error };
}

function markerIcon(leaflet: MapAPI['leaflet'], kind: 'safe' | 'caution' | 'picked') {
  return leaflet.divIcon({
    className: 'finder-marker finder-marker-' + kind,
    html: '<span aria-hidden="true"></span>',
    iconSize: [25, 32],
    iconAnchor: [12, 28],
  });
}

export function PlacesMap({ places, selection, view, jump, onSelect }: {
  places: Place[]; selection: Place | undefined; view: View; jump: number; onSelect: (id: string) => void;
}) {
  const { container, api, error } = useMap(view);
  const markers = useRef(new Map<string, Marker>());
  useEffect(() => {
    if (!api) return;
    const { leaflet, layer } = api;
    const icons = { 'Dedicated GF': markerIcon(leaflet, 'safe'), 'GF-Friendly': markerIcon(leaflet, 'caution') };
    for (const place of places) {
      const marker = leaflet.marker([place.lat, place.lng], {
        icon: icons[place.safety], title: `${place.name} · ${place.safety}`, alt: `${place.name} · ${place.safety}`, riseOnHover: true,
      }).on('click', () => onSelect(place.id)).addTo(layer);
      marker.getElement()?.setAttribute('aria-label', `${place.name}, ${place.safety}`);
      markers.current.set(place.id, marker);
    }
    const index = markers.current;
    return () => { layer.clearLayers(); index.clear(); };
  }, [api, places, onSelect]);

  useEffect(() => {
    if (!api) return;
    for (const [id, marker] of markers.current) {
      marker.getElement()?.classList.toggle('marker-selected', id === selection?.id);
      marker.setZIndexOffset(id === selection?.id ? 1000 : 0);
    }
  }, [api, places, selection]);

  useEffect(() => {
    if (!api) return;
    const center: Point = selection ? [selection.lat, selection.lng] : view.center;
    const zoom = selection ? 16 : view.zoom;
    api.map.stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) api.map.setView(center, zoom, { animate: false });
    else api.map.flyTo(center, zoom, { duration: 0.65 });
  }, [api, selection, view, jump]);

  return <div className="map-shell">
    <div ref={container} className="leaflet-view" aria-label="Interactive map of gluten-free restaurants" role="region" />
    {error && <p className="tile-notice" role="status">{error}</p>}
    <div className="map-legend"><span><i className="pin-key safe-key" /> Dedicated GF</span><span><i className="pin-key" /> GF-Friendly</span></div>
  </div>;
}

export function PinMap({ center, point, onPick }: { center: Point; point: Point | null; onPick: (point: Point) => void }) {
  const { container, api, error } = useMap({ center, zoom: 12 }, onPick);
  useEffect(() => { api?.map.setView(center, 12); }, [api, center]);
  useEffect(() => {
    if (!api) return;
    api.layer.clearLayers();
    if (point) api.leaflet.marker(point, { icon: markerIcon(api.leaflet, 'picked'), keyboard: false }).addTo(api.layer);
  }, [api, point]);
  return <div className="map-shell mini-map">
    <div ref={container} className="leaflet-view" aria-label="Map to select the submission location" role="region" />
    {error && <p className="tile-notice" role="status">{error}</p>}
  </div>;
}
