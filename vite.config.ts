import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/scale-map-route-finder/',
  plugins: [react()],
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
