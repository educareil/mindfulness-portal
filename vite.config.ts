import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BASE: "/" עם דומיין מותאם (mindfulness.educare.co.il),
// "/mindfulness-portal/" כשהאתר מוגש מכתובת ברירת המחדל של GitHub Pages.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base: env.VITE_BASE || '/',
    plugins: [react()],
  };
});
