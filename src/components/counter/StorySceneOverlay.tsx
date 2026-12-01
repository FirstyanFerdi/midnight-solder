import { CustomerExpression } from '../../art/sprites/characterSprites';
import { getCustomerProfile } from '../../data/customers';
import { STORY_DIALOGUES } from '../../data/dialogue';
import { resolveDialogue } from '../../engine/StoryEngine';
import { useGameStore } from '../../store/useGameStore';
import { QualityTier } from '../../types/game';
import { CustomerSprite } from './CustomerSprite';
import { DialogueBox } from './DialogueBox';

function inferStoryExpression(
  nodeId: string,
  lastResultTier?: QualityTier
): CustomerExpression {
  const lower = nodeId.toLowerCase();
  if (
    lower.includes('botched') ||
    lower.includes('shoddy') ||
    lower.includes('warn') ||
    lower.includes('worry') ||
    lastResultTier === 'BOTCHED' ||
    lastResultTier === 'SHODDY'
  ) {
    return 'anxious';
  }
  if (
    lower.includes('masterwork') ||
    lower.includes('happy') ||
    lower.includes('alliance') ||
    lower.includes('epilogue') ||
    lastResultTier === 'MASTERWORK' ||
    lastResultTier === 'FUNCTIONAL'
  ) {
    return 'happy';
  }
  return 'neutral';
}

export function StorySceneOverlay() {
  const state = useGameStore((s) => s);
  const advanceStoryNode = useGameStore((s) => s.advanceStoryNode);

  if (state.nightSubState !== 'STORY_SCENE' || !state.activeStoryNodeId) {
    return null;
  }

  const node = resolveDialogue(state.activeStoryNodeId, STORY_DIALOGUES, state);
  if (!node) {
    return null;
  }

  const isNarrator = node.speakerId === 'narrator';
  const profile = isNarrator ? null : getCustomerProfile(node.speakerId);
  const speakerName = node.speakerName ?? profile?.name ?? 'Catatan Bengkel';
  const speakerRole = node.speakerRole ?? profile?.role;
  const expression = inferStoryExpression(node.id, state.lastResultTier);

  return (
    <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="w-full max-w-2xl flex flex-col items-center gap-4 animate-pop-in">
        {!isNarrator && profile && (
          <div className="p-3 rounded-2xl bg-[#0F1423]/80 border border-[#F5A623]/35 shadow-xl">
            <CustomerSprite
              customerId={profile.id}
              expression={expression}
              isTalking
              isActive
            />
          </div>
        )}

        <div className="w-full">
          <DialogueBox
            speaker={speakerName}
            role={speakerRole}
            portraitCustomerId={profile?.id}
            expression={expression}
            lines={node.lines}
            choices={node.choices}
            reduceMotion={state.settings.reduceMotion}
            onSelectChoice={(choiceId) => advanceStoryNode(choiceId)}
            onContinue={() => advanceStoryNode()}
          />
        </div>
      </div>
    </div>
  );
}
