import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.split('\\').join('/');
          if (normalized.includes('/node_modules/')) {
            if (
              normalized.includes('/react/') ||
              normalized.includes('/react-dom/') ||
              normalized.includes('/zustand/')
            ) {
              return 'vendor-react';
            }
            if (normalized.includes('/lucide-react/')) {
              return 'vendor-icons';
            }
            return 'vendor-misc';
          }
          if (
            normalized.includes('/src/data/dialogue/') ||
            normalized.includes('/src/data/radio/')
          ) {
            return 'data-dialogue';
          }
          if (
            normalized.includes('/src/data/letters/') ||
            normalized.includes('/src/art/sprites/postcardSprites.ts')
          ) {
            return 'data-letters';
          }
          if (
            normalized.includes('/src/data/scenarios/') ||
            normalized.includes('/src/data/cases/') ||
            normalized.includes('/src/data/exhibitionTaste.ts') ||
            normalized.includes('/src/data/commissions.ts') ||
            normalized.includes('/src/data/memories.ts') ||
            normalized.includes('/src/data/nightEvents.ts') ||
            normalized.includes('/src/data/reactions.ts') ||
            normalized.includes('/src/data/achievements.ts') ||
            normalized.includes('/src/data/interviews.ts')
          ) {
            return 'data-world';
          }
          if (normalized.includes('/src/store/')) {
            return 'store-state';
          }
          if (normalized.includes('/src/components/minigames/')) {
            return 'minigames-ui';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
