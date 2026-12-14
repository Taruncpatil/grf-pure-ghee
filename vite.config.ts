import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function normalizeBase(value?: string): string {
  if (!value || value === '/') return '/';
  const withLeading = value.startsWith('/') ? value : `/${value}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export default defineConfig(({ command, isPreview }) => {
  const ciBase = process.env.VITE_BASE_PATH;
  const base =
    ciBase !== undefined
      ? normalizeBase(ciBase)
      : command === 'build' || isPreview
        ? '/grf-pure-ghee/'
        : '/';

  return {
    base,
    plugins: [react(), tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom'],
            'three-vendor': ['three'],
          },
        },
      },
    },
  };
});
