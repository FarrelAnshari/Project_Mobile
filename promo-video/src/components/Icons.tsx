import React from 'react';
import { BRAND } from '../theme';

interface IconProps {
  size?: number;
  color?: string;
}

const svgProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  shapeRendering: 'geometricPrecision' as const,
  style: { display: 'block', flexShrink: 0 },
});

export const IconBellAlert: React.FC<IconProps> = ({ size = 28, color = BRAND.coral }) => (
  <svg {...svgProps(size)}>
    <path
      d="M12 3a6 6 0 0 0-6 6v4.2l-1.6 2.3A1 1 0 0 0 5.2 17h13.6a1 1 0 0 0 .8-1.5L18 13.2V9a6 6 0 0 0-6-6Z"
      fill={color}
      fillOpacity="0.18"
      stroke={color}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M9.5 18a2.5 2.5 0 0 0 5 0" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <circle cx="18.5" cy="5.5" r="3" fill={color} stroke={BRAND.white} strokeWidth="1.5" />
  </svg>
);

export const IconPollChart: React.FC<IconProps> = ({ size = 20, color = BRAND.primary }) => (
  <svg {...svgProps(size)}>
    <rect x="3" y="12" width="4.5" height="9" rx="1.6" fill={color} fillOpacity="0.45" />
    <rect x="9.75" y="4" width="4.5" height="17" rx="1.6" fill={color} />
    <rect x="16.5" y="8" width="4.5" height="13" rx="1.6" fill={color} fillOpacity="0.72" />
  </svg>
);

/** Glossy HD vector emoji wajah berkeringat (pengganti emoji sistem yang buram) */
export const IconSweatFace: React.FC<IconProps> = ({ size = 34 }) => (
  <svg {...svgProps(size)} viewBox="0 0 36 36">
    <defs>
      <radialGradient id="sfGrad" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#FFE98A" />
        <stop offset="65%" stopColor="#FFC83D" />
        <stop offset="100%" stopColor="#F59E0B" />
      </radialGradient>
      <linearGradient id="sfSweat" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#7DD3FC" />
        <stop offset="100%" stopColor="#0EA5E9" />
      </linearGradient>
    </defs>
    <circle cx="18" cy="18" r="16" fill="url(#sfGrad)" />
    <ellipse cx="14" cy="8.5" rx="7" ry="3.2" fill="#FFFFFF" opacity="0.35" />
    {/* Alis cemas */}
    <path d="M9.5 13.5 Q12.5 10.8 15.2 13.2" stroke="#78350F" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M20.8 13.2 Q23.5 10.8 26.5 13.5" stroke="#78350F" strokeWidth="2.1" strokeLinecap="round" />
    {/* Mata canggung melengkung */}
    <path d="M10.2 17.5 Q12.6 14.5 15 17.5" stroke="#451A03" strokeWidth="2.3" strokeLinecap="round" />
    <path d="M21 17.5 Q23.4 14.5 25.8 17.5" stroke="#451A03" strokeWidth="2.3" strokeLinecap="round" />
    {/* Pipi */}
    <ellipse cx="9.2" cy="21" rx="2.6" ry="1.5" fill="#FB7185" opacity="0.45" />
    <ellipse cx="26.8" cy="21" rx="2.6" ry="1.5" fill="#FB7185" opacity="0.45" />
    {/* Mulut senyum gugup terbuka */}
    <path d="M11.5 22.2 Q18 29.2 24.5 22.2 Z" fill="#991B1B" />
    <path d="M12.5 22.6 Q18 24.5 23.5 22.6" fill="#FFFFFF" />
    {/* Tetes keringat glossy */}
    <path
      d="M29 6.5 C26.4 10.8, 25.2 13.4, 25.2 15.2 A3.8 3.8 0 1 0 32.8 15.2 C32.8 13.4, 31.6 10.8, 29 6.5 Z"
      fill="url(#sfSweat)"
      stroke="#FFFFFF"
      strokeWidth="0.9"
    />
    <ellipse cx="27.8" cy="14" rx="0.9" ry="1.7" fill="#FFFFFF" opacity="0.7" />
  </svg>
);

/** Glossy HD vector emoji keren berkacamata hitam */
export const IconCoolFace: React.FC<IconProps> = ({ size = 34 }) => (
  <svg {...svgProps(size)} viewBox="0 0 36 36">
    <defs>
      <radialGradient id="cfGrad" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#FFE98A" />
        <stop offset="65%" stopColor="#FFC83D" />
        <stop offset="100%" stopColor="#F59E0B" />
      </radialGradient>
    </defs>
    <circle cx="18" cy="18" r="16" fill="url(#cfGrad)" />
    <ellipse cx="14" cy="8.5" rx="7" ry="3.2" fill="#FFFFFF" opacity="0.35" />
    {/* Kacamata hitam glossy */}
    <rect x="6.2" y="12.2" width="10.4" height="7.4" rx="3.2" fill="#0F172A" />
    <rect x="19.4" y="12.2" width="10.4" height="7.4" rx="3.2" fill="#0F172A" />
    <rect x="16" y="13.8" width="4" height="2.4" rx="1" fill="#0F172A" />
    <path d="M5 14.2 L6.5 14.2 M29.5 14.2 L31 14.2" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
    {/* Kilau kaca */}
    <path d="M8.5 14 L12.5 14 L10.2 18 L8.5 18 Z" fill="#FFFFFF" opacity="0.28" />
    <path d="M21.7 14 L25.7 14 L23.4 18 L21.7 18 Z" fill="#FFFFFF" opacity="0.28" />
    {/* Senyum santai */}
    <path d="M12.5 23.8 Q18 28.2 24 23.2" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" fill="none" />
  </svg>
);

export const IconFlame: React.FC<IconProps> = ({ size = 24 }) => (
  <svg {...svgProps(size)}>
    <defs>
      <linearGradient id="flmGrad" x1="0%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stopColor="#F43F5E" />
        <stop offset="55%" stopColor="#FB923C" />
        <stop offset="100%" stopColor="#FDE047" />
      </linearGradient>
    </defs>
    <path
      d="M12.8 2.2c.4 3.4-2.2 5.2-2.2 7.8 0 1 .6 1.8 1.4 2.2-.2-1.8.8-3.4 2.5-4.4 2.6 2 4.5 5 4.5 8a7 7 0 1 1-14 0c0-4.2 3.1-7.4 4.8-9.2 1.2-1.3 2.5-2.7 3-4.4Z"
      fill="url(#flmGrad)"
    />
    <path
      d="M12 13.5c-1.8 1.4-3 3-3 4.8a3 3 0 0 0 6 0c0-1.9-1.2-3.3-3-4.8Z"
      fill="#FEF08A"
    />
  </svg>
);

export const IconScooter: React.FC<IconProps> = ({ size = 30, color = BRAND.white }) => (
  <svg {...svgProps(size)} viewBox="0 0 32 32">
    <circle cx="8" cy="23" r="4.2" fill={BRAND.navy} stroke={color} strokeWidth="2.2" />
    <circle cx="24" cy="23" r="4.2" fill={BRAND.navy} stroke={color} strokeWidth="2.2" />
    <path
      d="M7 19.5 C8 14.5, 11.5 13, 15.5 13 L18.5 13 L21.5 19.5 Z"
      fill={color}
    />
    <path d="M18.5 13 L20.5 8.5 L24 8.5" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="23.5" cy="11.2" r="2" fill={BRAND.gold} />
    <rect x="7.5" y="10.5" width="7.5" height="3.2" rx="1.6" fill={BRAND.gold} />
  </svg>
);

export const IconStopwatch: React.FC<IconProps> = ({ size = 26, color = BRAND.coral }) => (
  <svg {...svgProps(size)}>
    <circle cx="12" cy="13.5" r="8" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2.2" />
    <path d="M9.5 2.5h5M12 2.5v3M18 6.5l1.8-1.8" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M12 13.5V9.2M12 13.5l3 2" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const IconLightbulb: React.FC<IconProps> = ({ size = 26, color = BRAND.gold }) => (
  <svg {...svgProps(size)}>
    <path
      d="M12 3a6.5 6.5 0 0 0-3.9 11.7c.7.6 1.1 1.4 1.1 2.3h5.6c0-.9.4-1.7 1.1-2.3A6.5 6.5 0 0 0 12 3Z"
      fill={color}
      fillOpacity="0.28"
      stroke={color}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path d="M9.5 20h5M10.5 22h3" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

export const IconSparkle: React.FC<IconProps> = ({ size = 24, color = BRAND.gold }) => (
  <svg {...svgProps(size)}>
    <path d="M12 1.5 L14.6 9.4 L22.5 12 L14.6 14.6 L12 22.5 L9.4 14.6 L1.5 12 L9.4 9.4 Z" fill={color} />
  </svg>
);

export const IconCrossCircle: React.FC<IconProps> = ({ size = 22, color = BRAND.coral }) => (
  <svg {...svgProps(size)}>
    <circle cx="12" cy="12" r="10" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2.2" />
    <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const IconCheckCircle: React.FC<IconProps> = ({ size = 22, color = BRAND.mint }) => (
  <svg {...svgProps(size)}>
    <circle cx="12" cy="12" r="10" fill={color} />
    <path d="M7.5 12.4l3 3 6-6.2" stroke={BRAND.white} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconBolt: React.FC<IconProps> = ({ size = 22, color = BRAND.mint }) => (
  <svg {...svgProps(size)}>
    <path d="M13.5 2L5 13h6l-1 9 9-11h-6l.5-9Z" fill={color} stroke={color} strokeWidth="1" strokeLinejoin="round" />
  </svg>
);

export const IconMapPin: React.FC<IconProps> = ({ size = 22, color = BRAND.sky }) => (
  <svg {...svgProps(size)}>
    <path
      d="M12 2.2c-4 0-7.2 3.2-7.2 7.2 0 5.1 7.2 12.4 7.2 12.4s7.2-7.3 7.2-12.4c0-4-3.2-7.2-7.2-7.2Z"
      fill={color}
    />
    <circle cx="12" cy="9.4" r="2.8" fill={BRAND.white} />
  </svg>
);

export const IconTicketQR: React.FC<IconProps> = ({ size = 28, color = BRAND.primary }) => (
  <svg {...svgProps(size)}>
    <rect x="2.5" y="5" width="19" height="14" rx="3" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2.1" />
    <rect x="6.5" y="8.5" width="4" height="4" rx="0.8" fill={color} />
    <rect x="13.5" y="8.5" width="4" height="4" rx="0.8" fill={color} />
    <rect x="6.5" y="13.5" width="4" height="2.5" rx="0.6" fill={color} />
    <path d="M13.5 14h4M15.5 13v2.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const IconStar: React.FC<IconProps> = ({ size = 16, color = BRAND.mint }) => (
  <svg {...svgProps(size)}>
    <path
      d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"
      fill={color}
    />
  </svg>
);

export const IconArrowRight: React.FC<IconProps> = ({ size = 28, color = BRAND.white }) => (
  <svg {...svgProps(size)}>
    <path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconHome: React.FC<IconProps> = ({ size = 20, color = BRAND.primary }) => (
  <svg {...svgProps(size)}>
    <path
      d="M3.5 10.5L12 3.5l8.5 7v9a1.5 1.5 0 0 1-1.5 1.5h-4.5v-5.5h-5V21H5a1.5 1.5 0 0 1-1.5-1.5v-9Z"
      fill={color}
      fillOpacity="0.16"
      stroke={color}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

export const IconMap: React.FC<IconProps> = ({ size = 20, color = BRAND.muted }) => (
  <svg {...svgProps(size)}>
    <path
      d="M9 4.5L3.5 6.5v13l5.5-2 6 2 5.5-2v-13L15 6.5l-6-2Z"
      fill={color}
      fillOpacity="0.14"
      stroke={color}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M9 4.5v13M15 6.5v13" stroke={color} strokeWidth="1.8" />
  </svg>
);

export const IconChart: React.FC<IconProps> = ({ size = 20, color = BRAND.muted }) => (
  <svg {...svgProps(size)}>
    <rect x="3.5" y="11" width="4" height="9" rx="1.2" fill={color} />
    <rect x="10" y="5" width="4" height="15" rx="1.2" fill={color} />
    <rect x="16.5" y="8.5" width="4" height="11.5" rx="1.2" fill={color} />
  </svg>
);

export const IconQrScan: React.FC<IconProps> = ({ size = 20, color = BRAND.muted }) => (
  <svg {...svgProps(size)}>
    <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
    <rect x="8.5" y="8.5" width="7" height="7" rx="1.2" fill={color} />
  </svg>
);

export const IconSignal: React.FC<IconProps> = ({ size = 16, color = BRAND.white }) => (
  <svg {...svgProps(size)}>
    <rect x="2" y="15" width="3.2" height="5" rx="1" fill={color} />
    <rect x="7.2" y="11.5" width="3.2" height="8.5" rx="1" fill={color} />
    <rect x="12.4" y="8" width="3.2" height="12" rx="1" fill={color} />
    <rect x="17.6" y="4" width="3.2" height="16" rx="1" fill={color} />
  </svg>
);

export const IconWifi: React.FC<IconProps> = ({ size = 16, color = BRAND.white }) => (
  <svg {...svgProps(size)}>
    <path d="M2.5 9.2a13.5 13.5 0 0 1 19 0" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M6 12.8a9 9 0 0 1 12 0" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M9.5 16.4a4.5 4.5 0 0 1 5 0" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="12" cy="19.5" r="1.5" fill={color} />
  </svg>
);

export const IconBattery: React.FC<IconProps> = ({ size = 22, color = BRAND.white }) => (
  <svg width={size} height={Math.round(size * 0.56)} viewBox="0 0 28 16" fill="none" shapeRendering="geometricPrecision" style={{ display: 'block', flexShrink: 0 }}>
    <rect x="1" y="2" width="22.5" height="12" rx="3.4" stroke={color} strokeOpacity="0.65" strokeWidth="1.6" />
    <rect x="3.2" y="4.2" width="16.5" height="7.6" rx="2" fill={color} />
    <path d="M25 6v4a1.5 1.5 0 0 0 1.4-2A1.5 1.5 0 0 0 25 6Z" fill={color} fillOpacity="0.6" />
  </svg>
);
