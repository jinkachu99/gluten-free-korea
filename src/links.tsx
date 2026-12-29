import { createContext, useContext, type AnchorHTMLAttributes } from 'react';

export const Navigation = createContext<((path: string) => void) | null>(null);

export function PageLink({ href, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const navigate = useContext(Navigation);
  return <a href={href} {...props} onClick={(event) => {
    onClick?.(event);
    if (!navigate || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || props.target || props.download !== undefined) return;
    event.preventDefault();
    navigate(href);
  }} />;
}

export function MapLinks({ term, lat, lng }: { term: string; lat?: number | null; lng?: number | null }) {
  const query = encodeURIComponent(term);
  const point = lat == null || lng == null ? query : `${lat},${lng}`;
  return <div className="actions place-links">
    <a className="button secondary compact" href={'https://map.naver.com/p/search/' + query} target="_blank" rel="noreferrer">Naver Map ↗</a>
    <a className="button secondary compact" href={'https://map.kakao.com/link/search/' + query} target="_blank" rel="noreferrer">KakaoMap ↗</a>
    <a className="button secondary compact" href={'https://www.google.com/maps/search/?api=1&query=' + point} target="_blank" rel="noreferrer">Google Maps ↗</a>
  </div>;
}
