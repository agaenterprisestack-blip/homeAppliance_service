import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // In development the API runs separately on port 5080.
  server: { port: 5173, proxy: { '/api': 'http://localhost:5080' } },
  // In production ASP.NET Core serves the built files.
  build: { outDir: '../server/wwwroot', emptyOutDir: true },
});
