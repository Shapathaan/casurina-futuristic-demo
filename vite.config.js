import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/casurina-futuristic-demo/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
  },
});