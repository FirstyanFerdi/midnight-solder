import { getCustomerProfile } from '../../data/customers';

interface CustomerSpriteProps {
  customerId: string;
  isActive?: boolean;
  size?: 'sm' | 'md';
}

export function CustomerSprite({
  customerId,
  isActive = false,
  size = 'md',
}: CustomerSpriteProps) {
  const profile = getCustomerProfile(customerId);
  const w = size === 'sm' ? 68 : 112;
  const h = size === 'sm' ? 84 : 136;

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 112 136"
      className={`transition-transform duration-150 ${isActive ? 'scale-105' : 'opacity-85'}`}
      aria-label={profile.name}
    >
      {/* Aura hangat di belakang siluet */}
      <ellipse
        cx="56"
        cy="72"
        rx="44"
        ry="52"
        fill={profile.accentColor}
        fillOpacity={isActive ? 0.18 : 0.08}
      />
      {/* Bahu & jas hujan / jaket */}
      <path
        d="M20 134 C20 92, 34 80, 56 80 C78 80, 92 92, 92 134 Z"
        fill={profile.coatColor}
        stroke={profile.accentColor}
        strokeOpacity="0.6"
        strokeWidth="2"
      />
      {/* Kerah */}
      <path d="M44 80 L56 96 L68 80" fill="none" stroke="#EAE4D3" strokeOpacity="0.55" strokeWidth="2" />
      {/* Kepala */}
      <circle
        cx="56"
        cy="50"
        r="21"
        fill="#1F2433"
        stroke={profile.accentColor}
        strokeWidth="2"
      />
      {/* Mata lembut */}
      <circle cx="49" cy="49" r="2.2" fill="#EAE4D3" />
      <circle cx="63" cy="49" r="2.2" fill="#EAE4D3" />
      {/* Senyum kecil */}
      <path
        d="M50 58 Q56 62 62 58"
        fill="none"
        stroke="#EAE4D3"
        strokeOpacity="0.7"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
