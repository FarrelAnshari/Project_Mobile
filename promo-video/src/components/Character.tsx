import React from 'react';
import { useCurrentFrame } from 'remotion';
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
 * Karakter SVG orisinal bergaya 2D flat vector anak muda Indonesia:
 * - Rambut gelap bergelombang modern dengan poni rapi
 * - Jaket varsity kasual ungu Clay Violet + lengan krem & kerah garis putih
 * - Animasi kedip mata, gerakan mulut saat bicara, gestur tangan, keringat & sparkle
 */
export const Character: React.FC<CharacterProps> = ({
  mood,
  isSpeaking = true,
  scale = 1,
  style,
}) => {
  const frame = useCurrentFrame();

  // Gerakan bernapas halus
  const breathe = Math.sin(frame * 0.1) * 4;
  const headTilt =
    mood === 'confused'
      ? Math.sin(frame * 0.12) * 5 - 4
      : mood === 'rushed'
        ? Math.sin(frame * 0.35) * 4 + 4
        : mood === 'stressed'
          ? Math.sin(frame * 0.45) * 2.5
          : Math.sin(frame * 0.08) * 2.5;

  // Kedip mata otomatis tiap ~95 frame
  const blinkPhase = frame % 95;
  const isBlinking = blinkPhase >= 88 && blinkPhase <= 92;

  // Mulut bicara saat narasi aktif
  const talkOpen = isSpeaking ? Math.abs(Math.sin(frame * 0.45)) : 0;

  // Ayunan tangan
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

  // Sudut lengan kiri & kanan berdasarkan mood
  // Di SVG (lengan menghadap ke bawah): +angle = searah jarum jam (ke kiri/keluar untuk lengan kiri)
  //                                      -angle = berlawanan jarum jam (ke kanan/keluar untuk lengan kanan)
  const leftArmAngle =
    mood === 'rushed'
      ? 36 + rushSwing
      : mood === 'stressed'
        ? 130 + Math.sin(frame * 0.3) * 6
        : mood === 'confused'
          ? 24
          : mood === 'happy' || mood === 'relieved'
            ? 28 - wave * 0.35
            : 22;

  const rightArmAngle =
    mood === 'rushed'
      ? -36 + rushSwing
      : mood === 'stressed'
        ? -130 - Math.sin(frame * 0.3) * 6
        : mood === 'confused'
          ? -122 + Math.sin(frame * 0.16) * 6
          : mood === 'pointing'
            ? -86 + Math.sin(frame * 0.15) * 5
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
          rx={110 - breathe * 0.8}
          ry="20"
          fill="rgba(26, 32, 66, 0.12)"
        />

        {/* Tubuh + Animasi napas */}
        <g transform={`translate(0, ${breathe})`}>
          {/* Celana / Bagian bawah */}
          <rect x="148" y="405" width="52" height="84" rx="22" fill="#2A3152" />
          <rect x="220" y="405" width="52" height="84" rx="22" fill="#2A3152" />
          {/* Sepatu kasual */}
          <rect x="134" y="472" width="70" height="32" rx="16" fill={BRAND.white} stroke="#CBD5E1" strokeWidth="3" />
          <rect x="216" y="472" width="70" height="32" rx="16" fill={BRAND.white} stroke="#CBD5E1" strokeWidth="3" />
          <rect x="134" y="492" width="70" height="12" rx="6" fill={BRAND.primary} />
          <rect x="216" y="492" width="70" height="12" rx="6" fill={BRAND.primary} />

          {/* Badan — Jaket Varsity Ungu Parkin */}
          <path
            d="M126 286 C126 254, 160 244, 210 244 C260 244, 294 254, 294 286 L286 420 C286 432, 276 440, 264 440 L156 440 C144 440, 134 432, 134 420 Z"
            fill={BRAND.primary}
          />
          {/* Kaos dalam putih */}
          <path d="M180 248 L240 248 L230 340 L190 340 Z" fill={BRAND.white} />
          {/* Kancing & trim jaket varsity */}
          <line x1="184" y1="250" x2="192" y2="436" stroke={BRAND.primaryDark} strokeWidth="5" />
          <line x1="236" y1="250" x2="228" y2="436" stroke={BRAND.primaryDark} strokeWidth="5" />
          {/* Strip bawah jaket */}
          <rect x="134" y="422" width="152" height="18" rx="9" fill={BRAND.primaryDark} />
          <rect x="138" y="429" width="144" height="4" rx="2" fill={BRAND.white} opacity="0.85" />
          {/* Emblem huruf P kecil khas Parkin di dada kiri */}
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
          {/* Kerah leher bergaris */}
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

            {/* Pipi merona halus */}
            <ellipse cx="164" cy="182" rx="14" ry="8" fill={cheek} opacity={mood === 'happy' || mood === 'relieved' ? 0.52 : 0.25} />
            <ellipse cx="256" cy="182" rx="14" ry="8" fill={cheek} opacity={mood === 'happy' || mood === 'relieved' ? 0.52 : 0.25} />

            {/* Rambut depan bergelombang modern + poni rapi */}
            <path
              d="M124 148 C122 86, 166 56, 214 58 C258 60, 296 86, 296 144 C282 116, 258 108, 238 118 C220 96, 194 98, 174 118 C154 106, 136 122, 124 148 Z"
              fill={hair}
            />
            {/* Aksen gelombang jambul atas */}
            <path
              d="M168 78 Q196 46 238 66 Q262 78 274 96"
              fill="none"
              stroke={hairHighlight}
              strokeWidth="12"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Jambul samping kanan kecil */}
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
                <circle cx="174" cy="164" r="11" fill={BRAND.white} stroke={BRAND.navy} strokeWidth="3" />
                <circle cx="174" cy="164" r="4.5" fill={BRAND.navy} />
                <circle cx="246" cy="164" r="11" fill={BRAND.white} stroke={BRAND.navy} strokeWidth="3" />
                <circle cx="246" cy="164" r="4.5" fill={BRAND.navy} />
              </>
            ) : (
              <>
                <circle cx="174" cy="164" r="9.5" fill={BRAND.navy} />
                <circle cx="177" cy="160" r="3" fill={BRAND.white} />
                <circle cx="246" cy="164" r="9.5" fill={BRAND.navy} />
                <circle cx="249" cy="160" r="3" fill={BRAND.white} />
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

            {/* Tetes keringat animasi saat stressed/rushed/confused */}
            {(mood === 'stressed' || mood === 'rushed' || mood === 'confused') && (
              <g transform={`translate(292, ${110 + sweatY})`} opacity={sweatOpacity}>
                <path
                  d="M0 0 C-10 14, -10 26, 0 26 C10 26, 10 14, 0 0 Z"
                  fill={BRAND.sky}
                />
              </g>
            )}

            {/* Sparkles ceria saat happy/relieved */}
            {(mood === 'happy' || mood === 'relieved') && (
              <g>
                <path
                  d="M312 86 L316 98 L328 102 L316 106 L312 118 L308 106 L296 102 L308 98 Z"
                  fill={BRAND.gold}
                  transform={`scale(${0.8 + Math.sin(frame * 0.25) * 0.22})`}
                  style={{ transformOrigin: '312px 102px' }}
                />
                <path
                  d="M106 102 L109 111 L118 114 L109 117 L106 126 L103 117 L94 114 L103 111 Z"
                  fill={BRAND.mint}
                  transform={`scale(${0.8 + Math.cos(frame * 0.25) * 0.22})`}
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
