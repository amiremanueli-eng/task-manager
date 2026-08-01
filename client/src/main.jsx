import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const container = document.getElementById('root');

// A missing root element is a broken build, not a runtime condition to recover
// from — fail immediately with a message that names the file to look in.
if (!container) {
  throw new Error('Mount point #root is missing — check client/index.html.');
}

createRoot(container).render(
  // StrictMode intentionally double-invokes rendering in development. It costs
  // nothing in production builds and it surfaces impure components early,
  // which is far cheaper than debugging them later.
  <StrictMode>
    <App />
  </StrictMode>,
);
