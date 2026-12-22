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

export const Scene3IntroParkin: React.FC<Props> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const burst = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const logoPop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 10, stiffness: 180 } });
  const tagPop = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 12, stiffness: 170 } });
  const charPop = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 12, stiffness: 160 } });

  const mood = frame < 36 ? 'confused' : frame < 85 ? 'relieved' : 'happy';

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, ${BRAND.primaryDark} 0%, ${BRAND.primary} 52%, ${BRAND.primaryLight} 100%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
      <FloatingShapes variant="purple" />

      {/* Lingkaran burst radial tengah */}
      <div
        style={{
          position: 'absolute',
          top: 440,
          left: '50%',
          width: 720,
          height: 720,
          marginLeft: -360,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.09)',
          transform: `scale(${interpolate(burst, [0, 1], [0.2, 1.1])})`,
        }}
      />

      {/* Logo & Nama Brand Parkin */}
      <div
        style={{
          position: 'absolute',
          top: REELS_SAFE.top + 30,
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
            background: BRAND.mint,
            color: BRAND.white,
            padding: '12px 30px',
            borderRadius: 99,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1.4,
            transform: `scale(${logoPop})`,
            boxShadow: '0 14px 30px rgba(16,185,129,0.4)',
          }}
        >
          ✨ SOLUSI PINTAR
        </div>

        {/* Emblem P Clay */}
        <div
          style={{
            width: 196,
            height: 196,
            borderRadius: 56,
            background: BRAND.white,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 28px 60px rgba(26,32,66,0.32), inset 0 -8px 0 rgba(108,92,231,0.16)',
            transform: `scale(${logoPop}) rotate(${interpolate(logoPop, [0, 1], [-18, 0])}deg)`,
          }}
        >
          <span
            style={{
              fontSize: 120,
              fontWeight: 900,
              color: BRAND.primary,
              letterSpacing: -4,
            }}
          >
            P
          </span>
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: 112,
            fontWeight: 900,
            color: BRAND.white,
            letterSpacing: 8,
            textShadow: '0 14px 30px rgba(26,32,66,0.28)',
            transform: `scale(${logoPop})`,
          }}
        >
          PARKIN
        </h1>

        <div
          style={{
            fontSize: 36,
            fontWeight: 700,
            color: 'rgba(255,255,255,0.92)',
            textAlign: 'center',
            transform: `translateY(${interpolate(tagPop, [0, 1], [24, 0])}px)`,
            opacity: tagPop,
          }}
        >
          Smart Campus Parking
        </div>
      </div>

      {/* Karakter lega & senang */}
      <div
        style={{
          position: 'absolute',
          top: 785,
          left: '50%',
          transform: `translateX(-50%) scale(${charPop})`,
        }}
      >
        <Character mood={mood} scale={1.32} />
      </div>

      <SubtitleBar cues={subtitles} accentColor={BRAND.mint} />
    </AbsoluteFill>
  );
};
