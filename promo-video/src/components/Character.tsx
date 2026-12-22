import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../theme';

export type CharacterMood =
  | 'rushed'
  | 'stressed'
  | 'confused'
  | 'relieved'
  | 'happy'
  | 'pointing';

interface CharacterProps {
  mood: CharacterMood;
  isSpeaking?: boolean;
  scale?: number;
  style?: React.CSSProperties;
}

/**
 * Karakter SVG HD bergaya shaded 2D vector anak muda Indonesia:
 * - Multi-stop radial/linear gradients pada kulit, rambut, jaket varsity, lengan & sepatu
 * - Semua animasi dinormalisasi ke waktu (detik = frame / fps) agar super mulus di 60fps
 * - geometricPrecision rendering agar tepi tetap tajam di resolusi 1080x1920
 */
export const Character: React.FC<CharacterProps> = ({
  mood,
  isSpeaking = true,
  scale = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Gerakan bernapas & gestur mulus berbasis waktu (detik)
  const breathe = Math.sin(t * 3.0) * 3.8;
  const headTilt =
    mood === 'confused'
      ? Math.sin(t * 3.6) * 5 - 4
      : mood === 'rushed'
        ? Math.sin(t * 10.5) * 4 + 4
        : mood === 'stressed'
          ? Math.sin(t * 13.5) * 2.5
          : Math.sin(t * 2.4) * 2.5;

  // Kedip mata otomatis tiap ~3.2 detik
  const blinkMod = t % 3.2;
  const isBlinking = blinkMod >= 2.95 && blinkMod <= 3.1;

  // Mulut bicara saat narasi aktif
  const talkOpen = isSpeaking ? Math.abs(Math.sin(t * 13.5)) : 0;

  // Ayunan tangan mulus
  const wave = Math.sin(t * 6.6) * 14;
  const rushSwing = Math.sin(t * 11.4) * 22;

  // Tetes keringat animasi
  const sweatY = (t * 66) % 36;
  const sweatOpacity = 1 - sweatY / 36;

  const skin = '#F2C19E';
  const skinShadow = '#DDA076';
  const hair = '#231D2D';
  const cheek = '#F48C8C';

  const leftArmAngle =
    mood === 'rushed'
      ? 36 + rushSwing
      : mood === 'stressed'
        ? 130 + Math.sin(t * 9.0) * 6
        : mood === 'confused'
          ? 24
          : mood === 'happy' || mood === 'relieved'
            ? 28 - wave * 0.35
            : 22;

  const rightArmAngle =
    mood === 'rushed'
      ? -36 + rushSwing
      : mood === 'stressed'
        ? -130 - Math.sin(t * 9.0) * 6
        : mood === 'confused'
          ? -122 + Math.sin(t * 4.8) * 6
          : mood === 'pointing'
            ? -86 + Math.sin(t * 4.5) * 5
            : mood === 'happy'
              ? -128 + wave
              : -30;

  return (
    <div
      style={{
        width: 420 * scale,
        height: 540 * scale,
        position: 'relative',
        ...style,
      }}
    >
      <svg
        viewBox="0 0 420 540"
        width="100%"
        height="100%"
        shapeRendering="geometricPrecision"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <radialGradient id="pkSkinGrad" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FAD5B8" />
            <stop offset="68%" stopColor={skin} />
            <stop offset="100%" stopColor="#E1A47A" />
          </radialGradient>
          <linearGradient id="pkJacketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8575FF" />
            <stop offset="52%" stopColor={BRAND.primary} />
            <stop offset="100%" stopColor="#4F3FC9" />
          </linearGradient>
          <linearGradient id="pkSleeveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#F5F0E6" />
            <stop offset="100%" stopColor="#E4DDD0" />
          </linearGradient>
          <linearGradient id="pkHairGrad" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#3B3150" />
            <stop offset="48%" stopColor="#241D30" />
            <stop offset="100%" stopColor="#16111F" />
          </linearGradient>
          <linearGradient id="pkPantGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#333C64" />
            <stop offset="100%" stopColor="#1E2440" />
          </linearGradient>
          <linearGradient id="pkShoeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>

        {/* Bayangan lembut di lantai */}
        <ellipse
          cx="210"
          cy="506"
          rx={112 - breathe * 0.9}
          ry="20"
          fill="rgba(26, 32, 66, 0.14)"
        />

        {/* Tubuh + Animasi napas */}
        <g transform={`translate(0, ${breathe})`}>
          {/* Celana */}
          <rect x="148" y="405" width="52" height="84" rx="22" fill="url(#pkPantGrad)" />
          <rect x="220" y="405" width="52" height="84" rx="22" fill="url(#pkPantGrad)" />
          {/* Sepatu kasual */}
          <rect x="134" y="472" width="70" height="32" rx="16" fill="url(#pkShoeGrad)" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="216" y="472" width="70" height="32" rx="16" fill="url(#pkShoeGrad)" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="134" y="492" width="70" height="12" rx="6" fill={BRAND.primary} />
          <rect x="216" y="492" width="70" height="12" rx="6" fill={BRAND.primary} />
          <ellipse cx="160" cy="480" rx="16" ry="3.5" fill="#FFFFFF" opacity="0.65" />
          <ellipse cx="242" cy="480" rx="16" ry="3.5" fill="#FFFFFF" opacity="0.65" />

          {/* Badan — Jaket Varsity Ungu Parkin */}
          <path
            d="M126 286 C126 254, 160 244, 210 244 C260 244, 294 254, 294 286 L286 420 C286 432, 276 440, 264 440 L156 440 C144 440, 134 432, 134 420 Z"
            fill="url(#pkJacketGrad)"
          />
          {/* Highlight bahu halus */}
          <path
            d="M140 282 C142 260, 168 250, 210 250 C252 250, 278 260, 280 282"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            opacity="0.22"
            strokeLinecap="round"
          />
          {/* Kaos dalam putih */}
          <path d="M180 248 L240 248 L230 340 L190 340 Z" fill="#FFFFFF" />
          {/* Kancing & trim jaket */}
          <line x1="184" y1="250" x2="192" y2="436" stroke={BRAND.primaryDark} strokeWidth="4.5" opacity="0.65" />
          <line x1="236" y1="250" x2="228" y2="436" stroke={BRAND.primaryDark} strokeWidth="4.5" opacity="0.65" />
          {/* Strip bawah jaket */}
          <rect x="134" y="422" width="152" height="18" rx="9" fill={BRAND.primaryDark} />
          <rect x="138" y="429" width="144" height="4" rx="2" fill="#FFFFFF" opacity="0.88" />
          {/* Emblem huruf P khas Parkin di dada kiri */}
          <rect x="241" y="293" width="36" height="36" rx="10" fill="#FFFFFF" opacity="0.96" />
          <text
            x="259"
            y="320"
            textAnchor="middle"
            fontSize="24"
            fontWeight="900"
            fill={BRAND.primary}
            fontFamily="system-ui, sans-serif"
          >
            P
          </text>
          {/* Kerah leher bergaris */}
          <path d="M168 248 Q210 278 252 248" fill="none" stroke={BRAND.primaryDark} strokeWidth="14" strokeLinecap="round" />
          <path d="M172 249 Q210 274 248 249" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />

          {/* Lengan Kiri */}
          <g transform={`rotate(${leftArmAngle} 135 288)`}>
            <rect x="108" y="276" width="50" height="122" rx="25" fill="url(#pkSleeveGrad)" stroke="#DDD7CB" strokeWidth="2.5" />
            <rect x="108" y="370" width="50" height="18" rx="9" fill={BRAND.primaryDark} />
            <rect x="108" y="377" width="50" height="4" fill="#FFFFFF" />
            <circle cx="133" cy="404" r="22" fill="url(#pkSkinGrad)" />
          </g>

          {/* Lengan Kanan */}
          <g transform={`rotate(${rightArmAngle} 285 288)`}>
            <rect x="262" y="276" width="50" height="122" rx="25" fill="url(#pkSleeveGrad)" stroke="#DDD7CB" strokeWidth="2.5" />
            <rect x="262" y="370" width="50" height="18" rx="9" fill={BRAND.primaryDark} />
            <rect x="262" y="377" width="50" height="4" fill="#FFFFFF" />
            <circle cx="287" cy="404" r="22" fill="url(#pkSkinGrad)" />
            {mood === 'relieved' && (
              <g transform="translate(274, 386) rotate(18)">
                <rect x="0" y="0" width="38" height="62" rx="9" fill={BRAND.navy} />
                <rect x="4" y="6" width="30" height="50" rx="5" fill={BRAND.primaryLight} />
                <circle cx="19" cy="31" r="8" fill={BRAND.mint} />
              </g>
            )}
          </g>

          {/* Leher */}
          <rect x="190" y="218" width="40" height="40" rx="14" fill={skinShadow} />

          {/* Kepala + Ekspresi */}
          <g transform={`rotate(${headTilt} 210 175)`}>
            {/* Rambut belakang */}
            <path
              d="M122 150 C114 96, 152 54, 212 54 C272 54, 306 96, 298 152 C298 184, 286 202, 272 204 L148 204 C134 202, 122 182, 122 150 Z"
              fill="url(#pkHairGrad)"
            />

            {/* Telinga */}
            <circle cx="132" cy="166" r="19" fill={skinShadow} />
            <circle cx="288" cy="166" r="19" fill={skinShadow} />

            {/* Wajah */}
            <rect x="134" y="88" width="152" height="148" rx="68" fill="url(#pkSkinGrad)" />

            {/* Pipi merona halus */}
            <ellipse cx="164" cy="182" rx="15" ry="8.5" fill={cheek} opacity={mood === 'happy' || mood === 'relieved' ? 0.52 : 0.25} />
            <ellipse cx="256" cy="182" rx="15" ry="8.5" fill={cheek} opacity={mood === 'happy' || mood === 'relieved' ? 0.52 : 0.25} />

            {/* Rambut depan bergelombang modern */}
            <path
              d="M124 148 C122 86, 166 56, 214 58 C258 60, 296 86, 296 144 C282 116, 258 108, 238 118 C220 96, 194 98, 174 118 C154 106, 136 122, 124 148 Z"
              fill="url(#pkHairGrad)"
            />
            {/* Aksen kilau jambul atas */}
            <path
              d="M168 78 Q196 46 238 66 Q262 78 274 96"
              fill="none"
              stroke="#5A4B78"
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.58"
            />
            <path
              d="M204 54 C214 38, 238 40, 246 58"
              fill="none"
              stroke={hair}
              strokeWidth="16"
              strokeLinecap="round"
            />

            {/* Alis */}
            {mood === 'stressed' || mood === 'rushed' ? (
              <>
                <line x1="160" y1="138" x2="188" y2="146" stroke={hair} strokeWidth="6" strokeLinecap="round" />
                <line x1="260" y1="138" x2="232" y2="146" stroke={hair} strokeWidth="6" strokeLinecap="round" />
              </>
            ) : mood === 'confused' ? (
              <>
                <line x1="160" y1="142" x2="188" y2="136" stroke={hair} strokeWidth="6" strokeLinecap="round" />
                <line x1="232" y1="146" x2="260" y2="140" stroke={hair} strokeWidth="6" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M160 140 Q174 130 188 138" fill="none" stroke={hair} strokeWidth="6" strokeLinecap="round" />
                <path d="M232 138 Q246 130 260 140" fill="none" stroke={hair} strokeWidth="6" strokeLinecap="round" />
              </>
            )}

            {/* Mata */}
            {isBlinking ? (
              <>
                <line x1="162" y1="164" x2="186" y2="164" stroke={BRAND.navy} strokeWidth="5" strokeLinecap="round" />
                <line x1="234" y1="164" x2="258" y2="164" stroke={BRAND.navy} strokeWidth="5" strokeLinecap="round" />
              </>
            ) : mood === 'happy' || mood === 'relieved' ? (
              <>
                <path d="M162 167 Q174 152 186 167" fill="none" stroke={BRAND.navy} strokeWidth="6" strokeLinecap="round" />
                <path d="M234 167 Q246 152 258 167" fill="none" stroke={BRAND.navy} strokeWidth="6" strokeLinecap="round" />
              </>
            ) : mood === 'stressed' ? (
              <>
                <circle cx="174" cy="164" r="11" fill="#FFFFFF" stroke={BRAND.navy} strokeWidth="3" />
                <circle cx="174" cy="164" r="4.5" fill={BRAND.navy} />
                <circle cx="246" cy="164" r="11" fill="#FFFFFF" stroke={BRAND.navy} strokeWidth="3" />
                <circle cx="246" cy="164" r="4.5" fill={BRAND.navy} />
              </>
            ) : (
              <>
                <circle cx="174" cy="164" r="9.5" fill={BRAND.navy} />
                <circle cx="177.2" cy="160" r="3.2" fill="#FFFFFF" />
                <circle cx="246" cy="164" r="9.5" fill={BRAND.navy} />
                <circle cx="249.2" cy="160" r="3.2" fill="#FFFFFF" />
              </>
            )}

            {/* Mulut ekspresif & sinkron bicara */}
            {mood === 'stressed' || mood === 'rushed' ? (
              <ellipse
                cx="210"
                cy="202"
                rx={12 + talkOpen * 4}
                ry={9 + talkOpen * 7}
                fill="#B83B5E"
                stroke={BRAND.navy}
                strokeWidth="3"
              />
            ) : mood === 'confused' ? (
              <path
                d={`M192 ${204 + talkOpen * 2} Q205 ${196 - talkOpen * 4} 214 204 T228 ${200 + talkOpen * 3}`}
                fill="none"
                stroke={BRAND.navy}
                strokeWidth="5"
                strokeLinecap="round"
              />
            ) : (
              <path
                d={
                  talkOpen > 0.35
                    ? `M188 194 Q210 ${220 + talkOpen * 10} 232 194 Z`
                    : 'M186 196 Q210 218 234 196'
                }
                fill={talkOpen > 0.35 ? '#F43F5E' : 'none'}
                stroke={BRAND.navy}
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Tetes keringat animasi */}
            {(mood === 'stressed' || mood === 'rushed' || mood === 'confused') && (
              <g transform={`translate(292, ${110 + sweatY})`} opacity={sweatOpacity}>
                <path
                  d="M0 0 C-10 14, -10 26, 0 26 C10 26, 10 14, 0 0 Z"
                  fill={BRAND.sky}
                />
                <ellipse cx="-2.5" cy="15" rx="1.8" ry="3.4" fill="#FFFFFF" opacity="0.65" />
              </g>
            )}

            {/* Sparkles ceria */}
            {(mood === 'happy' || mood === 'relieved') && (
              <g>
                <path
                  d="M312 86 L316 98 L328 102 L316 106 L312 118 L308 106 L296 102 L308 98 Z"
                  fill={BRAND.gold}
                  transform={`scale(${0.8 + Math.sin(t * 7.5) * 0.22})`}
                  style={{ transformOrigin: '312px 102px' }}
                />
                <path
                  d="M106 102 L109 111 L118 114 L109 117 L106 126 L103 117 L94 114 L103 111 Z"
                  fill={BRAND.mint}
                  transform={`scale(${0.8 + Math.cos(t * 7.5) * 0.22})`}
                  style={{ transformOrigin: '106px 114px' }}
                />
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};
