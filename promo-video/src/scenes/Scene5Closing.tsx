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

const BENEFITS = [
  '⚡ Parkir Lebih Cepat',
  '📍 Info Real-Time & GPS',
  '🎟️ Tanpa Ribet',
];

export const Scene5Closing: React.FC<Props> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoPop = spring({ frame, fps, config: { damping: 11, stiffness: 170 } });
  const ctaPop = spring({ frame: Math.max(0, frame - 32), fps, config: { damping: 10, stiffness: 200 } });
  const ctaPulse = 1 + Math.sin(frame * 0.16) * 0.035;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${BRAND.primaryDark} 0%, ${BRAND.primary} 55%, #8E7BFF 100%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
      <FloatingShapes variant="purple" />

      {/* Brand Logo & Headline */}
      <div
        style={{
          position: 'absolute',
          top: REELS_SAFE.top,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          transform: `scale(${logoPop})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            background: 'rgba(255,255,255,0.16)',
            border: '3px solid rgba(255,255,255,0.34)',
            padding: '16px 34px',
            borderRadius: 36,
          }}
        >
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 20,
              background: BRAND.white,
              color: BRAND.primary,
              fontSize: 44,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            P
          </div>
          <div style={{ color: BRAND.white }}>
            <div style={{ fontSize: 48, fontWeight: 900, letterSpacing: 4, lineHeight: 1 }}>
              PARKIN
            </div>
            <div style={{ fontSize: 20, fontWeight: 600, opacity: 0.9, marginTop: 4 }}>
              Smart Campus Parking
            </div>
          </div>
        </div>

        <h1
          style={{
            margin: '16px 0 0',
            fontSize: 66,
            fontWeight: 900,
            lineHeight: 1.08,
            color: BRAND.white,
            textAlign: 'center',
            letterSpacing: -1.6,
          }}
        >
          Lebih cepat, lebih pasti,
          <br />
          <span style={{ color: BRAND.gold }}>tanpa ribet!</span>
        </h1>

        {/* 3 Benefit Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 14,
            marginTop: 10,
          }}
        >
          {BENEFITS.map((b, idx) => {
            const p = spring({
              frame: Math.max(0, frame - 14 - idx * 8),
              fps,
              config: { damping: 12, stiffness: 200 },
            });
            return (
              <div
                key={b}
                style={{
                  background: BRAND.white,
                  color: BRAND.navy,
                  fontSize: 26,
                  fontWeight: 800,
                  padding: '12px 24px',
                  borderRadius: 99,
                  transform: `scale(${p})`,
                  boxShadow: '0 12px 24px rgba(26,32,66,0.2)',
                }}
              >
                {b}
              </div>
            );
          })}
        </div>
      </div>

      {/* Karakter melambai senang */}
      <div
        style={{
          position: 'absolute',
          top: 715,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <Character mood="happy" scale={1.12} />
      </div>

      {/* Tombol CTA */}
      <div
        style={{
          position: 'absolute',
          top: 1290,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          justifyContent: 'center',
          transform: `translateY(${interpolate(ctaPop, [0, 1], [30, 0])}px) scale(${ctaPop * ctaPulse})`,
          opacity: ctaPop,
        }}
      >
        <div
          style={{
            background: BRAND.mint,
            color: BRAND.white,
            fontSize: 40,
            fontWeight: 900,
            padding: '24px 56px',
            borderRadius: 99,
            border: '5px solid #FFFFFF',
            boxShadow: '0 22px 48px rgba(16,185,129,0.48)',
            letterSpacing: 0.4,
          }}
        >
          Gunakan Parkin Sekarang →
        </div>
      </div>

      <SubtitleBar cues={subtitles} accentColor={BRAND.gold} />
    </AbsoluteFill>
  );
};
