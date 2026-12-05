import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  },
  // "vite preview" serves the build for the Cypress tests in CI, where there is
  // no browser to open.
  preview: {
    open: false
  }
});
