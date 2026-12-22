import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BRAND } from '../theme';

export type CharacterMood =
  | 'rushed'
  | 'shocked'
  | 'slumped'
  | 'stressed'
  | 'confused'
  | 'relieved'
  | 'happy'
  | 'pointing'
  | 'thumbsup';

interface CharacterProps {
  mood: CharacterMood;
  /** Amplitudo suara VO aktual (0..1) untuk lip-sync akurat; 0 = mulut tertutup */
  speechLevel?: number;
  scale?: number;
  style?: React.CSSProperties;
}

/**
 * Karakter SVG orisinal bergaya 2D flat vector anak muda Indonesia:
 * - Desain jaket varsity ungu-krem & rambut bergelombang modern tetap dipertahankan
 * - Lip-sync nyata mengikuti speechLevel (buka-tutup mulut selaras VO, diam saat jeda)
 * - Kedipan mata natural, head bob halus, dan gestur tangan sesuai emosi
 */
export const Character: React.FC<CharacterProps> = ({
  mood,
  speechLevel = 0,
  scale = 1,
  style,
}) => {
  const frame = useCurrentFrame();

  const isTalking = speechLevel > 0.08;
  const mouthOpen = Math.min(1, speechLevel);

  // Napas + bahu lesu saat slumped
  const slumpOffset = mood === 'slumped' ? 16 : 0;
  const breathe = Math.sin(frame * 0.1) * (mood === 'slumped' ? 2.5 : 4) + slumpOffset;

  // Head bob ringan saat bicara
  const talkBob = isTalking ? Math.sin(frame * 0.55) * 3.5 * mouthOpen : 0;
  const headTilt =
    mood === 'confused'
      ? Math.sin(frame * 0.12) * 5 - 4
      : mood === 'rushed'
        ? Math.sin(frame * 0.35) * 4 + 4
        : mood === 'shocked'
          ? Math.sin(frame * 0.5) * 2.5
          : mood === 'slumped'
            ? 8 + Math.sin(frame * 0.07) * 1.5
            : mood === 'stressed'
              ? Math.sin(frame * 0.45) * 2.5
              : Math.sin(frame * 0.08) * 2.5 + talkBob * 0.55;

  // Kedip mata otomatis tiap ~92 frame (jangan kedip saat shocked)
  const blinkPhase = frame % 92;
  const isBlinking = mood !== 'shocked' && blinkPhase >= 86 && blinkPhase <= 90;

  // Ayunan tangan natural
  const wave = Math.sin(frame * 0.22) * 14;
  const rushSwing = Math.sin(frame * 0.38) * 22;

  // Tetes keringat animasi
  const sweatY = (frame * 2.2) % 36;
  const sweatOpacity = 1 - sweatY / 36;

  // Warna kulit hangat natural Indonesia
  const skin = '#F2C19E';
  const skinShadow = '#E2A880';
  const hair = '#231D2D';
  const hairHighlight = '#3F3452';
  const cheek = '#F48C8C';

  // Sudut lengan SVG (keluar dari badan)
  const leftArmAngle =
    mood === 'rushed'
      ? 36 + rushSwing
      : mood === 'shocked'
        ? 112 + Math.sin(frame * 0.35) * 4
        : mood === 'slumped'
          ? 6
          : mood === 'stressed'
            ? 128 + Math.sin(frame * 0.3) * 6
            : mood === 'confused'
              ? 24
              : mood === 'happy' || mood === 'relieved' || mood === 'thumbsup'
                ? 24 - wave * 0.3
                : 20;

  const rightArmAngle =
    mood === 'rushed'
      ? -36 + rushSwing
      : mood === 'shocked'
        ? -112 - Math.sin(frame * 0.35) * 4
        : mood === 'slumped'
          ? -6
          : mood === 'stressed'
            ? -128 - Math.sin(frame * 0.3) * 6
            : mood === 'confused'
              ? -120 + Math.sin(frame * 0.16) * 6
              : mood === 'pointing'
                ? -86 + Math.sin(frame * 0.15) * 5
                : mood === 'thumbsup'
                  ? -96 + Math.sin(frame * 0.14) * 5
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
        style={{ overflow: 'visible' }}
      >
        {/* Bayangan lembut di lantai */}
        <ellipse
          cx="210"
          cy="505"
          rx={110 - breathe * 0.4}
          ry="20"
          fill="rgba(26, 32, 66, 0.12)"
        />

        {/* Tubuh + Animasi napas */}
        <g transform={`translate(0, ${breathe})`}>
          {/* Celana / Bagian bawah */}
          <rect x="148" y={405 - slumpOffset * 0.4} width="52" height={84 + slumpOffset * 0.4} rx="22" fill="#2A3152" />
          <rect x="220" y={405 - slumpOffset * 0.4} width="52" height={84 + slumpOffset * 0.4} rx="22" fill="#2A3152" />
          {/* Sepatu kasual */}
          <g transform={`translate(0, ${-slumpOffset})`}>
            <rect x="134" y="472" width="70" height="32" rx="16" fill={BRAND.white} stroke="#CBD5E1" strokeWidth="3" />
            <rect x="216" y="472" width="70" height="32" rx="16" fill={BRAND.white} stroke="#CBD5E1" strokeWidth="3" />
            <rect x="134" y="492" width="70" height="12" rx="6" fill={BRAND.primary} />
            <rect x="216" y="492" width="70" height="12" rx="6" fill={BRAND.primary} />
          </g>

          {/* Badan — Jaket Varsity Ungu Parkin (tetap utuh) */}
          <path
            d="M126 286 C126 254, 160 244, 210 244 C260 244, 294 254, 294 286 L286 420 C286 432, 276 440, 264 440 L156 440 C144 440, 134 432, 134 420 Z"
            fill={BRAND.primary}
          />
          <path d="M180 248 L240 248 L230 340 L190 340 Z" fill={BRAND.white} />
          <line x1="184" y1="250" x2="192" y2="436" stroke={BRAND.primaryDark} strokeWidth="5" />
          <line x1="236" y1="250" x2="228" y2="436" stroke={BRAND.primaryDark} strokeWidth="5" />
          <rect x="134" y="422" width="152" height="18" rx="9" fill={BRAND.primaryDark} />
          <rect x="138" y="429" width="144" height="4" rx="2" fill={BRAND.white} opacity="0.85" />
          <rect x="242" y="294" width="34" height="34" rx="9" fill="#F8F5EE" />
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
          <path d="M168 248 Q210 278 252 248" fill="none" stroke={BRAND.primaryDark} strokeWidth="14" strokeLinecap="round" />
          <path d="M172 249 Q210 274 248 249" fill="none" stroke={BRAND.white} strokeWidth="4" strokeLinecap="round" />

          {/* Lengan Kiri — Lengan Krem Jaket Varsity */}
          <g transform={`rotate(${leftArmAngle} 135 288)`}>
            <rect x="108" y="276" width="50" height="122" rx="25" fill="#F8F5EE" stroke="#E6E1D6" strokeWidth="3" />
            <rect x="108" y="370" width="50" height="18" rx="9" fill={BRAND.primaryDark} />
            <rect x="108" y="377" width="50" height="4" fill={BRAND.white} />
            <circle cx="133" cy="404" r="22" fill={skin} />
          </g>

          {/* Lengan Kanan — Lengan Krem Jaket Varsity */}
          <g transform={`rotate(${rightArmAngle} 285 288)`}>
            <rect x="262" y="276" width="50" height="122" rx="25" fill="#F8F5EE" stroke="#E6E1D6" strokeWidth="3" />
            <rect x="262" y="370" width="50" height="18" rx="9" fill={BRAND.primaryDark} />
            <rect x="262" y="377" width="50" height="4" fill={BRAND.white} />
            <circle cx="287" cy="404" r="22" fill={skin} />
            {mood === 'thumbsup' && (
              <rect x="298" y="388" width="14" height="28" rx="7" fill={skin} transform="rotate(90 298 398)" />
            )}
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

          {/* Kepala + Ekspresi + Head bob */}
          <g transform={`translate(0, ${talkBob}) rotate(${headTilt} 210 175)`}>
            {/* Rambut belakang bergelombang */}
            <path
              d="M122 150 C114 96, 152 54, 212 54 C272 54, 306 96, 298 152 C298 184, 286 202, 272 204 L148 204 C134 202, 122 182, 122 150 Z"
              fill={hair}
            />

            {/* Telinga */}
            <circle cx="132" cy="166" r="19" fill={skinShadow} />
            <circle cx="288" cy="166" r="19" fill={skinShadow} />

            {/* Wajah */}
            <rect x="134" y="88" width="152" height="148" rx="68" fill={skin} />

            {/* Pipi merona */}
            <ellipse
              cx="164"
              cy="182"
              rx="14"
              ry="8"
              fill={cheek}
              opacity={mood === 'happy' || mood === 'relieved' || mood === 'thumbsup' ? 0.52 : 0.24}
            />
            <ellipse
              cx="256"
              cy="182"
              rx="14"
              ry="8"
              fill={cheek}
              opacity={mood === 'happy' || mood === 'relieved' || mood === 'thumbsup' ? 0.52 : 0.24}
            />

            {/* Rambut depan bergelombang modern + poni rapi (tetap utuh) */}
            <path
              d="M124 148 C122 86, 166 56, 214 58 C258 60, 296 86, 296 144 C282 116, 258 108, 238 118 C220 96, 194 98, 174 118 C154 106, 136 122, 124 148 Z"
              fill={hair}
            />
            <path
              d="M168 78 Q196 46 238 66 Q262 78 274 96"
              fill="none"
              stroke={hairHighlight}
              strokeWidth="12"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M204 54 C214 38, 238 40, 246 58"
              fill="none"
              stroke={hair}
              strokeWidth="16"
              strokeLinecap="round"
            />

            {/* Alis */}
            {mood === 'shocked' ? (
              <>
                <path d="M158 132 Q174 118 190 130" fill="none" stroke={hair} strokeWidth="6" strokeLinecap="round" />
                <path d="M230 130 Q246 118 262 132" fill="none" stroke={hair} strokeWidth="6" strokeLinecap="round" />
              </>
            ) : mood === 'slumped' ? (
              <>
                <line x1="160" y1="148" x2="188" y2="138" stroke={hair} strokeWidth="6" strokeLinecap="round" />
                <line x1="232" y1="138" x2="260" y2="148" stroke={hair} strokeWidth="6" strokeLinecap="round" />
              </>
            ) : mood === 'stressed' || mood === 'rushed' ? (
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
            ) : mood === 'happy' || mood === 'relieved' || mood === 'thumbsup' ? (
              <>
                <path d="M162 167 Q174 152 186 167" fill="none" stroke={BRAND.navy} strokeWidth="6" strokeLinecap="round" />
                <path d="M234 167 Q246 152 258 167" fill="none" stroke={BRAND.navy} strokeWidth="6" strokeLinecap="round" />
              </>
            ) : mood === 'shocked' || mood === 'stressed' ? (
              <>
                <circle cx="174" cy="164" r="12" fill={BRAND.white} stroke={BRAND.navy} strokeWidth="3.5" />
                <circle cx="174" cy="164" r="4.8" fill={BRAND.navy} />
                <circle cx="246" cy="164" r="12" fill={BRAND.white} stroke={BRAND.navy} strokeWidth="3.5" />
                <circle cx="246" cy="164" r="4.8" fill={BRAND.navy} />
              </>
            ) : mood === 'slumped' ? (
              <>
                <path d="M162 162 Q174 170 186 162" fill="none" stroke={BRAND.navy} strokeWidth="5" strokeLinecap="round" />
                <path d="M234 162 Q246 170 258 162" fill="none" stroke={BRAND.navy} strokeWidth="5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="174" cy="164" r="9.5" fill={BRAND.navy} />
                <circle cx="177" cy="160" r="3" fill={BRAND.white} />
                <circle cx="246" cy="164" r="9.5" fill={BRAND.navy} />
                <circle cx="249" cy="160" r="3" fill={BRAND.white} />
              </>
            )}

            {/* Mulut: lip-sync halus mengikuti speechLevel aktual */}
            {mood === 'shocked' ? (
              <ellipse
                cx="210"
                cy="202"
                rx={12 + mouthOpen * 4}
                ry={13 + mouthOpen * 6}
                fill="#B83B5E"
                stroke={BRAND.navy}
                strokeWidth="3.5"
              />
            ) : mood === 'stressed' || mood === 'rushed' ? (
              <ellipse
                cx="210"
                cy="202"
                rx={11 + mouthOpen * 5}
                ry={4 + mouthOpen * 10}
                fill="#B83B5E"
                stroke={BRAND.navy}
                strokeWidth="3"
              />
            ) : mood === 'slumped' ? (
              isTalking ? (
                <ellipse
                  cx="210"
                  cy="204"
                  rx={10 + mouthOpen * 4}
                  ry={3 + mouthOpen * 7}
                  fill="#B83B5E"
                  stroke={BRAND.navy}
                  strokeWidth="3"
                />
              ) : (
                <path d="M192 208 Q210 194 228 208" fill="none" stroke={BRAND.navy} strokeWidth="5" strokeLinecap="round" />
              )
            ) : mood === 'confused' ? (
              <path
                d={`M192 ${204 + mouthOpen * 2} Q205 ${196 - mouthOpen * 6} 214 204 T228 ${200 + mouthOpen * 4}`}
                fill="none"
                stroke={BRAND.navy}
                strokeWidth="5"
                strokeLinecap="round"
              />
            ) : (
              <path
                d={
                  isTalking
                    ? `M186 194 Q210 ${202 + mouthOpen * 26} 234 194 Z`
                    : 'M186 196 Q210 218 234 196'
                }
                fill={isTalking ? '#F43F5E' : 'none'}
                stroke={BRAND.navy}
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Tetes keringat animasi */}
            {(mood === 'stressed' || mood === 'rushed' || mood === 'confused' || mood === 'shocked') && (
              <g transform={`translate(292, ${110 + sweatY})`} opacity={sweatOpacity}>
                <path d="M0 0 C-10 14, -10 26, 0 26 C10 26, 10 14, 0 0 Z" fill={BRAND.sky} />
              </g>
            )}

            {/* Sparkles ceria */}
            {(mood === 'happy' || mood === 'relieved' || mood === 'thumbsup') && (
              <g>
                <path
                  d="M312 86 L316 98 L328 102 L316 106 L312 118 L308 106 L296 102 L308 98 Z"
                  fill={BRAND.gold}
                  transform={`scale(${0.82 + Math.sin(frame * 0.25) * 0.2})`}
                  style={{ transformOrigin: '312px 102px' }}
                />
                <path
                  d="M106 102 L109 111 L118 114 L109 117 L106 126 L103 117 L94 114 L103 111 Z"
                  fill={BRAND.mint}
                  transform={`scale(${0.82 + Math.cos(frame * 0.25) * 0.2})`}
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
