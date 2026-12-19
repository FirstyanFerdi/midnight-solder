import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { SpriteFactory } from '../../art/SpriteFactory';
import {
  CustomerExpression,
  getMainPortraitSprite,
} from '../../art/sprites/characterSprites';
import { getJarotPortraitSprite } from '../../art/sprites/jarotSprites';
import {
  getNightGuestPortraitSprite,
  getTeguhPortraitSprite,
} from '../../art/sprites/teguhAndNightSprites';
import { getLarasPortraitSprite } from '../../art/sprites/larasSprites';
import { useGameStore } from '../../store/useGameStore';
import { DialogueChoice } from '../../types/game';

interface DialogueBoxProps {
  speaker: string;
  role?: string;
  portraitCustomerId?: string;
  expression?: CustomerExpression;
  text?: string;
  lines?: string[];
  choices?: DialogueChoice[];
  reduceMotion?: boolean;
  onSelectChoice?: (choiceId: string) => void;
  onContinue?: () => void;
}

function PortraitFrame({
  customerId,
  expression,
  isTalking,
  reduceMotion,
}: {
  customerId: string;
  expression: CustomerExpression;
  isTalking: boolean;
  reduceMotion: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mouthOpen, setMouthOpen] = useState(false);

  const portrait = useMemo(
    () =>
      customerId === 'char_jarot'
        ? getJarotPortraitSprite(expression)
        : customerId === 'char_teguh'
          ? getTeguhPortraitSprite(expression)
          : customerId === 'char_laras'
            ? getLarasPortraitSprite(expression)
            : getNightGuestPortraitSprite(customerId) ??
              getMainPortraitSprite(customerId, expression),
    [customerId, expression]
  );

  useEffect(() => {
    if (!portrait || !isTalking || reduceMotion) {
      setMouthOpen(false);
      return;
    }
    const id = window.setInterval(() => {
      setMouthOpen((m) => !m);
    }, 180);
    return () => window.clearInterval(id);
  }, [isTalking, portrait, reduceMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !portrait) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 64;
    canvas.height = 64;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    SpriteFactory.drawSprite(ctx, portrait, 0, 0, {
      scale: 1,
      frame: mouthOpen ? 1 : 0,
    });
  }, [mouthOpen, portrait]);

  if (!portrait) return null;

  return (
    <div className="shrink-0 rounded-lg border-2 border-[#F5A623]/70 bg-[#080B14] p-1 shadow-inner">
      <canvas
        ref={canvasRef}
        style={{ width: '64px', height: '64px', imageRendering: 'pixelated' }}
        className="block rounded-sm"
        aria-label={`Potret ${customerId}`}
      />
    </div>
  );
}

export function DialogueBox({
  speaker,
  role,
  portraitCustomerId,
  expression = 'neutral',
  text,
  lines,
  choices,
  reduceMotion = false,
  onSelectChoice,
  onContinue,
}: DialogueBoxProps) {
  const dialogScale = useGameStore((s) => s.settings.dialogScale);
  const normalizedLines = lines && lines.length > 0 ? lines.slice(0, 3) : text ? [text] : [''];
  const fullText = normalizedLines.join('\n');

  const [revealedCount, setRevealedCount] = useState(
    reduceMotion ? fullText.length : 0
  );

  useEffect(() => {
    if (reduceMotion) {
      setRevealedCount(fullText.length);
      return;
    }
    setRevealedCount(0);
    const interval = window.setInterval(() => {
      setRevealedCount((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 2;
      });
    }, 16);
    return () => window.clearInterval(interval);
  }, [fullText, reduceMotion]);

  const isTyping = !reduceMotion && revealedCount < fullText.length;
  const shownLines = (isTyping ? fullText.slice(0, revealedCount) : fullText).split('\n');

  const hasChoices = Boolean(choices && choices.length > 0);

  useEffect(() => {
    if (!hasChoices && !onContinue) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (hasChoices && choices && onSelectChoice) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < choices.length && idx < 3) {
          e.preventDefault();
          if (isTyping) {
            setRevealedCount(fullText.length);
          } else {
            onSelectChoice(choices[idx].id);
          }
        }
      } else if (onContinue && (e.key === 'Enter' || e.key === ' ')) {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (isTyping) setRevealedCount(fullText.length);
          else onContinue();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasChoices, choices, onSelectChoice, onContinue, isTyping, fullText.length]);

  return (
    <div
      onClick={() => {
        if (isTyping) setRevealedCount(fullText.length);
      }}
      className="retro-panel rounded-lg px-4 py-3 animate-pop-in space-y-2.5"
      role="region"
      aria-live="polite"
      aria-label={`Dialog ${speaker}`}
    >
      <div className="flex items-start gap-3">
        {portraitCustomerId && (
          <PortraitFrame
            customerId={portraitCustomerId}
            expression={expression}
            isTalking={isTyping}
            reduceMotion={reduceMotion}
          />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-mono font-bold text-sm text-[#F5A623]">{speaker}</span>
            {role && <span className="text-xs text-[#4EF0D0]/85">· {role}</span>}
          </div>

          <div
            className="mt-1 space-y-1 min-h-[2.6rem]"
            style={{ fontSize: `${Math.round(14 * dialogScale)}px` }}
          >
            {shownLines.map((line, i) => (
              <p key={i} className="leading-snug text-[#EAE4D3]">
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>

      {!isTyping && hasChoices && choices && onSelectChoice && (
        <div className="pt-1.5 border-t border-[#EAE4D3]/15 flex flex-col gap-1.5">
          {choices.slice(0, 3).map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectChoice(ch.id);
              }}
              className="text-left px-3 py-1.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/45 hover:border-[#F5A623] hover:bg-[#1E5631] text-xs font-mono text-[#EAE4D3] flex items-center gap-2 transition-colors"
            >
              <span className="px-1.5 py-0.5 rounded bg-[#0F1423] text-[#F5A623] font-bold">
                {idx + 1}
              </span>
              <span>{ch.label}</span>
            </button>
          ))}
        </div>
      )}

      {!isTyping && !hasChoices && onContinue && (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onContinue();
            }}
            className="px-3 py-1 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1 hover:brightness-110"
          >
            <span>Lanjut</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
