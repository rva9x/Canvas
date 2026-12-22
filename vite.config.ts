import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* base './' : the built site (pnpm run build -> dist/) works from any folder or address, not only from the root. */
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173 }
});
