import { ID_STRINGS } from '../../i18n/id';
import { ViewMode } from '../../types/game';
import { formatGameTime } from '../../utils/format';

interface ClockWidgetProps {
  clockMinutes: number;
  viewMode: ViewMode;
  zenMode: boolean;
  isPaused: boolean;
  size?: 'sm' | 'lg' | 'pill';
}

export function ClockWidget({
  clockMinutes,
  viewMode,
  zenMode,
  isPaused,
  size = 'sm',
}: ClockWidgetProps) {
  // 0 menit = 21:00 (jam 9 malam)
  const totalMins = 21 * 60 + clockMinutes;
  const hourAngle = ((totalMins / 60) % 12) * 30;
  const minuteAngle = (totalMins % 60) * 6;
  const isStopped = isPaused || (zenMode && viewMode === 'WORKBENCH');
  const isHalfSpeed = !isStopped && viewMode === 'WORKBENCH';

  const dim = size === 'lg' ? 76 : size === 'pill' ? 28 : 42;

  return (
    <div className="flex items-center gap-2 shrink-0">
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 64 64"
        className="shrink-0 drop-shadow"
        aria-label="Jam dinding analog"
      >
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="#0F1423"
          stroke="#F5A623"
          strokeWidth="2.5"
        />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1="32"
            y1="6"
            x2="32"
            y2={deg % 90 === 0 ? '11' : '9'}
            stroke="#EAE4D3"
            strokeOpacity={deg % 90 === 0 ? 0.9 : 0.45}
            strokeWidth={deg % 90 === 0 ? 2 : 1}
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
        {/* Jarum jam */}
        <line
          x1="32"
          y1="32"
          x2="32"
          y2="16"
          stroke="#EAE4D3"
          strokeWidth="2.8"
          strokeLinecap="round"
          transform={`rotate(${hourAngle} 32 32)`}
        />
        {/* Jarum menit */}
        <line
          x1="32"
          y1="32"
          x2="32"
          y2="10"
          stroke="#4EF0D0"
          strokeWidth="1.8"
          strokeLinecap="round"
          transform={`rotate(${minuteAngle} 32 32)`}
        />
        <circle cx="32" cy="32" r="2.5" fill="#F5A623" />
      </svg>

      <div className="leading-tight">
        <div
          className={`font-mono font-bold text-[#EAE4D3] tracking-wider ${
            size === 'pill' ? 'text-xs' : 'text-base'
          }`}
        >
          {formatGameTime(clockMinutes)}
        </div>
        <div className="text-[10px] font-mono text-[#EAE4D3]/70">
          {isPaused
            ? ID_STRINGS.hud.paused
            : isStopped
              ? 'ZEN'
              : isHalfSpeed
                ? '0.5x MEJA'
                : '1.0x KONTER'}
        </div>
      </div>
    </div>
  );
}
