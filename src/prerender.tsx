import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './main.tsx';
import type { Page } from './routes.ts';

export function renderGuide(page: Page) {
  return renderToString(<StrictMode><App initialPage={page} /></StrictMode>);
}
