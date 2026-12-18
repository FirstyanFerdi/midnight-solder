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
            normalized.includes('/src/data/furniture.ts') ||
            normalized.includes('/src/data/synergies.ts') ||
            normalized.includes('/src/data/dayLocations.ts') ||
            normalized.includes('/src/data/dayEvents.ts') ||
            normalized.includes('/src/data/exams.ts') ||
            normalized.includes('/src/data/teguhComments.ts') ||
            normalized.includes('/src/data/nightGuests.ts') ||
            normalized.includes('/src/data/exhibitionTaste.ts') ||
            normalized.includes('/src/data/skyEvents.ts') ||
            normalized.includes('/src/data/bautEvolution.ts') ||
            normalized.includes('/src/data/commissions.ts') ||
            normalized.includes('/src/data/memories.ts') ||
            normalized.includes('/src/data/nightEvents.ts') ||
            normalized.includes('/src/data/reactions.ts') ||
            normalized.includes('/src/data/achievements.ts') ||
            normalized.includes('/src/data/interviews.ts')
          ) {
            return 'data-world';
          }
          if (
            normalized.includes('/src/engine/LayoutEngine.ts') ||
            normalized.includes('/src/engine/DayPhaseEngine.ts') ||
            normalized.includes('/src/engine/ExamEngine.ts') ||
            normalized.includes('/src/engine/NightGuestEngine.ts') ||
            normalized.includes('/src/engine/ExhibitionEngine.ts') ||
            normalized.includes('/src/engine/SkyEventEngine.ts') ||
            normalized.includes('/src/engine/PhotoStorage.ts') ||
            normalized.includes('/src/engine/PhotoTagger.ts') ||
            normalized.includes('/src/engine/RivalEngine.ts') ||
            normalized.includes('/src/engine/CaseEngine.ts') ||
            normalized.includes('/src/engine/CommissionEngine.ts') ||
            normalized.includes('/src/engine/HeirloomEngine.ts') ||
            normalized.includes('/src/engine/ScenarioEngine.ts') ||
            normalized.includes('/src/engine/MusicEngine.ts') ||
            normalized.includes('/src/engine/SoundEngine.ts')
          ) {
            return 'engines-features';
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
