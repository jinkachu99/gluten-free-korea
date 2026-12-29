import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './main.tsx';
import { normalizePath } from './routes.ts';
import './styles.css';

const root = document.getElementById('root')!;
const page = normalizePath(window.location.pathname);
const app = <StrictMode><App initialPage={page} /></StrictMode>;
if (root.hasChildNodes() && root.dataset.page === page) hydrateRoot(root, app);
else createRoot(root).render(app);
