import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '../components/Character';
import { FloatingShapes } from '../components/FloatingShapes';
import { SubtitleBar } from '../components/SubtitleBar';
import type { SubtitleCue } from '../audioTimings';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface Props {
  subtitles: SubtitleCue[];
}

const PAIN_CARDS = [
  { icon: '⏳', title: 'Buang Waktu', desc: 'Waktu habis berputar-putar', color: BRAND.peach, bg: BRAND.peachBg, delay: 10 },
  { icon: '❓', title: 'Tanpa Info Slot', desc: 'Tidak tahu area yang tersedia', color: BRAND.coral, bg: BRAND.coralBg, delay: 46 },
  { icon: '😫', title: 'Panik & Antre', desc: 'Antrean panjang & telat kelas', color: BRAND.primary, bg: BRAND.primarySoft, delay: 84 },
];

export const Scene2Problems: React.FC<Props> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerPop = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  // Jarum jam berputar cepat
  const minuteAngle = frame * 18;
  const hourAngle = frame * 2.5;
  const qFloat = Math.sin(frame * 0.14) * 14;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #FFE4E6 0%, #FFF7ED 55%, ${BRAND.canvas} 100%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
      <FloatingShapes variant="warm" />

      {/* Header */}
      <div
        style={{
          position: 'absolute',
          top: REELS_SAFE.top,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          transform: `translateY(${interpolate(headerPop, [0, 1], [-24, 0])}px)`,
          opacity: headerPop,
        }}
      >
        <div
          style={{
            background: BRAND.white,
            border: `3px solid ${BRAND.coral}`,
            color: BRAND.coral,
            fontSize: 28,
            fontWeight: 900,
            padding: '10px 28px',
            borderRadius: 99,
          }}
        >
          MASALAH TIAP HARI
        </div>
        <h2
          style={{
            margin: 0,
            fontSize: 66,
            fontWeight: 900,
            textAlign: 'center',
            color: BRAND.navy,
            lineHeight: 1.08,
            letterSpacing: -1.6,
          }}
        >
          Tanpa kepastian
          <br />
          <span style={{ color: BRAND.coral }}>slot parkir kampus</span>
        </h2>
      </div>

      {/* Jam berputar cepat di kiri atas */}
      <div
        style={{
          position: 'absolute',
          top: 495,
          left: 88,
          width: 150,
          height: 150,
          borderRadius: '50%',
          background: BRAND.white,
          border: `10px solid ${BRAND.navy}`,
          boxShadow: '0 16px 32px rgba(26,32,66,0.18)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg viewBox="0 0 120 120" width="120" height="120">
          <circle cx="60" cy="60" r="6" fill={BRAND.coral} />
          <line
            x1="60"
            y1="60"
            x2="60"
            y2="20"
            stroke={BRAND.navy}
            strokeWidth="7"
            strokeLinecap="round"
            transform={`rotate(${minuteAngle} 60 60)`}
          />
          <line
            x1="60"
            y1="60"
            x2="60"
            y2="34"
            stroke={BRAND.coral}
            strokeWidth="8"
            strokeLinecap="round"
            transform={`rotate(${hourAngle} 60 60)`}
          />
        </svg>
      </div>

      {/* Tanda tanya melayang di kanan */}
      <div
        style={{
          position: 'absolute',
          top: 490 + qFloat,
          right: 108,
          fontSize: 120,
          fontWeight: 900,
          color: BRAND.primary,
          textShadow: '0 12px 24px rgba(108,92,231,0.25)',
        }}
      >
        ?
      </div>

      {/* 3 Kartu Masalah */}
      <div
        style={{
          position: 'absolute',
          top: 660,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          zIndex: 5,
        }}
      >
        {PAIN_CARDS.map((item) => {
          const cardPop = spring({
            frame: Math.max(0, frame - item.delay),
            fps,
            config: { damping: 12, stiffness: 190 },
          });
          return (
            <div
              key={item.title}
              style={{
                background: BRAND.white,
                borderRadius: 28,
                padding: '22px 28px',
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                border: `3px solid ${item.color}`,
                boxShadow: '0 14px 30px rgba(26,32,66,0.1)',
                transform: `translateX(${interpolate(cardPop, [0, 1], [-80, 0])}px) scale(${cardPop})`,
                opacity: cardPop,
              }}
            >
              <div
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: 22,
                  background: item.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 42,
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </div>
              <div>
                <div style={{ fontSize: 34, fontWeight: 900, color: BRAND.navy }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 25, fontWeight: 600, color: BRAND.muted, marginTop: 2 }}>
                  {item.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Karakter pusing / stres */}
      <div
        style={{
          position: 'absolute',
          bottom: 430,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <Character mood={frame > 130 ? 'stressed' : 'confused'} scale={0.95} />
      </div>

      <SubtitleBar cues={subtitles} accentColor={BRAND.peach} />
    </AbsoluteFill>
  );
};
