import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Vite configuration.
 *
 * The React plugin does two things: it compiles JSX, and it wires up Fast
 * Refresh so an edit to a component updates the page without losing the state
 * already in it.
 *
 * Milestone 5 adds a `server.proxy` entry here so that requests to `/api`
 * reach the Express server without the browser treating them as cross-origin.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Fail loudly instead of silently moving to another port, so the URL in
    // the docs is always the URL in use.
    strictPort: true,
  },
});
