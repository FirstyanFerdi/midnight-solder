import { useEffect, useMemo, useRef, useState } from 'react';
import { SpriteFactory } from '../../art/SpriteFactory';
import {
  CustomerExpression,
  getMainCharacterSprite,
} from '../../art/sprites/characterSprites';
import { getGenericCustomerSprite } from '../../art/sprites/genericCustomerSprites';
import { getJarotCharacterSprite } from '../../art/sprites/jarotSprites';
import {
  getNightGuestCharacterSprite,
  getTeguhCharacterSprite,
} from '../../art/sprites/teguhAndNightSprites';
import { getCustomerProfile } from '../../data/customers';
import { useGameStore } from '../../store/useGameStore';

interface CustomerSpriteProps {
  customerId: string;
  isActive?: boolean;
  size?: 'sm' | 'md';
  expression?: CustomerExpression;
  isTalking?: boolean;
}

const IDLE_SEQUENCE = [0, 1, 0, 2];

export function CustomerSprite({
  customerId,
  isActive = false,
  size = 'md',
  expression = 'neutral',
  isTalking = false,
}: CustomerSpriteProps) {
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const profile = getCustomerProfile(customerId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tick, setTick] = useState(0);

  const sprite = useMemo(
    () =>
      customerId === 'char_jarot'
        ? getJarotCharacterSprite(expression)
        : customerId === 'char_teguh'
          ? getTeguhCharacterSprite(expression)
          : getNightGuestCharacterSprite(customerId) ??
            getMainCharacterSprite(customerId, expression) ??
            getGenericCustomerSprite(customerId),
    [customerId, expression]
  );

  useEffect(() => {
    if (reduceMotion) {
      setTick(0);
      return;
    }
    const intervalMs = isTalking ? 210 : 520;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isTalking, reduceMotion]);

  const frameIndex = useMemo(() => {
    if (reduceMotion) return 0;
    if (sprite.frames.length >= 4) {
      return isTalking
        ? tick % 2 === 0
          ? 0
          : 3
        : IDLE_SEQUENCE[tick % IDLE_SEQUENCE.length];
    }
    if (sprite.frames.length >= 2) {
      return isTalking ? tick % 2 : 0;
    }
    return 0;
  }, [isTalking, reduceMotion, sprite.frames.length, tick]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 2;
    canvas.width = sprite.width * scale;
    canvas.height = sprite.height * scale;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Aura lembut di belakang sprite
    ctx.fillStyle = profile.accentColor;
    ctx.globalAlpha = isActive ? 0.16 : 0.07;
    ctx.beginPath();
    ctx.ellipse(
      canvas.width / 2,
      canvas.height * 0.56,
      canvas.width * 0.4,
      canvas.height * 0.42,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.globalAlpha = 1;

    SpriteFactory.drawSprite(ctx, sprite, 0, 0, {
      scale,
      frame: frameIndex,
    });
  }, [frameIndex, isActive, profile.accentColor, sprite]);

  const cssWidth = size === 'sm' ? 72 : 96;
  const cssHeight = size === 'sm' ? 96 : 128;

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: `${cssWidth}px`,
        height: `${cssHeight}px`,
        imageRendering: 'pixelated',
      }}
      className={`transition-transform duration-150 block ${
        isActive && !reduceMotion ? 'scale-105' : isActive ? '' : 'opacity-85'
      }`}
      aria-label={`${profile.name} (${expression})`}
    />
  );
}
