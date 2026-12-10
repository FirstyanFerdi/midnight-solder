import {
  CROSS_SCENES_CATALOG,
  MOMEN_BERSAMA_CATALOG,
} from '../data/dialogue/momentsAndCrossovers';
import { GameState, StoryCharacterId } from '../types/game';

export interface EligibleSceneOffer {
  kind: 'MOMEN_BERSAMA' | 'CROSS_SCENE';
  sceneId: string;
  title: string;
  entryNodeId: string;
  characterId: StoryCharacterId;
}

export function pickEligibleMomenOrCrossScene(
  state: Pick<
    GameState,
    'day' | 'customers' | 'storyFlags' | 'momenBersama' | 'crossScenesSeen'
  >
): EligibleSceneOffer | null {
  if (state.day < 3) return null;

  const crossSeen = new Set(state.crossScenesSeen ?? []);
  for (const cr of CROSS_SCENES_CATALOG) {
    if (crossSeen.has(cr.id) || state.storyFlags[cr.flag]) continue;
    const allMet = cr.requiredAffinity.every(
      (req) => (state.customers[req.customerId]?.affinity ?? 0) >= req.value
    );
    if (allMet) {
      return {
        kind: 'CROSS_SCENE',
        sceneId: cr.id,
        title: cr.title,
        entryNodeId: `${cr.id}_1`,
        characterId: cr.primarySpeakerId,
      };
    }
  }

  const momenSeen = new Set(state.momenBersama?.triggeredIds ?? []);
  for (const m of MOMEN_BERSAMA_CATALOG) {
    if (momenSeen.has(m.id) || state.storyFlags[m.flag]) continue;
    const aff = state.customers[m.characterId]?.affinity ?? 0;
    if (aff >= m.minAffinity) {
      return {
        kind: 'MOMEN_BERSAMA',
        sceneId: m.id,
        title: m.title,
        entryNodeId: `${m.id}_1`,
        characterId: m.characterId,
      };
    }
  }

  return null;
}
