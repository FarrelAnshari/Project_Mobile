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

export const Scene1Hook: React.FC<Props> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgePop = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 11, stiffness: 210 } });
  const titlePop = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 12, stiffness: 170 } });
  const signPop = spring({ frame: Math.max(0, frame - 28), fps, config: { damping: 10, stiffness: 220 } });
  const charSlide = spring({ frame, fps, config: { damping: 13, stiffness: 120 } });

  const clockShake = Math.sin(frame * 0.8) * 6;
  const charBob = Math.abs(Math.sin(frame * 0.36)) * 14;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #FFF7ED 0%, ${BRAND.canvas} 60%, #EDE9FE 100%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
      <FloatingShapes variant="warm" />

      {/* Header Warning Pill */}
      <div
        style={{
          position: 'absolute',
          top: REELS_SAFE.top,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div
          style={{
            background: BRAND.coral,
            color: BRAND.white,
            padding: '16px 34px',
            borderRadius: 99,
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 1,
            transform: `scale(${badgePop}) rotate(${clockShake * 0.35}deg)`,
            boxShadow: '0 14px 30px rgba(244, 63, 94, 0.35)',
          }}
        >
          ⏰ KELAS MULAI 5 MENIT LAGI!
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1.06,
            textAlign: 'center',
            color: BRAND.navy,
            letterSpacing: -2,
            transform: `translateY(${interpolate(titlePop, [0, 1], [34, 0])}px)`,
            opacity: titlePop,
          }}
        >
          Waktu habis cuma
          <br />
          <span style={{ color: BRAND.primary }}>buat cari parkir?</span>
        </h1>
      </div>

      {/* Palang Parkir PENUH */}
      <div
        style={{
          position: 'absolute',
          top: 640,
          right: 84,
          transform: `scale(${signPop}) rotate(6deg)`,
        }}
      >
        <div
          style={{
            background: BRAND.white,
            border: `8px solid ${BRAND.coral}`,
            borderRadius: 28,
            padding: '20px 30px',
            boxShadow: '0 18px 40px rgba(244,63,94,0.22)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.coral, letterSpacing: 2 }}>
            PENUH
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: BRAND.muted }}>0 SLOT</div>
        </div>
        <div
          style={{
            width: 18,
            height: 150,
            background: BRAND.navySoft,
            margin: '0 auto',
            borderRadius: 8,
          }}
        />
      </div>

      {/* Karakter buru-buru */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 660 - charBob,
          transform: `translateX(${interpolate(charSlide, [0, 1], [-180, 0])}px)`,
        }}
      >
        <Character mood="rushed" scale={1.4} />
      </div>

      {/* Palang merah bergaris */}
      <div
        style={{
          position: 'absolute',
          top: 970,
          left: 600,
          right: 76,
          height: 28,
          borderRadius: 14,
          background: `repeating-linear-gradient(45deg, ${BRAND.coral}, ${BRAND.coral} 28px, ${BRAND.white} 28px, ${BRAND.white} 56px)`,
          boxShadow: '0 8px 18px rgba(0,0,0,0.12)',
          transform: `scaleX(${signPop})`,
          transformOrigin: 'right center',
        }}
      />

      <SubtitleBar cues={subtitles} accentColor={BRAND.coral} />
    </AbsoluteFill>
  );
};
