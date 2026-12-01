import { getCustomerProfile } from '../../data/customers';
import { STORY_DIALOGUES } from '../../data/dialogue';
import { resolveDialogue } from '../../engine/StoryEngine';
import { useGameStore } from '../../store/useGameStore';
import { CustomerSprite } from './CustomerSprite';
import { DialogueBox } from './DialogueBox';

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

  return (
    <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="w-full max-w-2xl flex flex-col items-center gap-4 animate-pop-in">
        {!isNarrator && profile && (
          <div className="p-3 rounded-2xl bg-[#0F1423]/80 border border-[#F5A623]/35 shadow-xl">
            <CustomerSprite customerId={profile.id} isActive />
          </div>
        )}

        <div className="w-full">
          <DialogueBox
            speaker={speakerName}
            role={speakerRole}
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
