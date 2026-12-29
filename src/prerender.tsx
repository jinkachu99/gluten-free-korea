import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './main.tsx';

export function renderGuide() {
  return renderToString(<StrictMode><App /></StrictMode>);
}
