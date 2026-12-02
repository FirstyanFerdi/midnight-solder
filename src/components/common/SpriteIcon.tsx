import { useEffect, useRef } from 'react';
import { SpriteDefinition, SpriteFactory } from '../../art/SpriteFactory';

interface SpriteIconProps {
  sprite: SpriteDefinition;
  scale?: number;
  variant?: string;
  frame?: number;
  flipX?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function SpriteIcon({
  sprite,
  scale = 2,
  variant = 'default',
  frame = 0,
  flipX = false,
  className = '',
  ariaLabel,
}: SpriteIconProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = sprite.width * scale;
    canvas.height = sprite.height * scale;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    SpriteFactory.drawSprite(ctx, sprite, 0, 0, {
      scale,
      variant,
      frame,
      flipX,
    });
  }, [sprite, scale, variant, frame, flipX]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: `${sprite.width * scale}px`,
        height: `${sprite.height * scale}px`,
        imageRendering: 'pixelated',
      }}
      className={`block shrink-0 ${className}`}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    />
  );
}
