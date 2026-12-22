import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '../components/Character';
import { FloatingShapes } from '../components/FloatingShapes';
import {
  IconArrowRight,
  IconCheckCircle,
  IconCrossCircle,
  IconSparkle,
} from '../components/Icons';
import { SubtitleBar } from '../components/SubtitleBar';
import type { SubtitleCue } from '../audioTimings';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface Props {
  subtitles: SubtitleCue[];
  beatFrames: number[];
}

const SPARKLES = [
  { x: 130, y: 270, size: 30, color: BRAND.gold, delay: 0 },
  { x: 920, y: 295, size: 28, color: BRAND.mint, delay: 0.4 },
  { x: 110, y: 820, size: 26, color: BRAND.sky, delay: 0.6 },
  { x: 940, y: 800, size: 28, color: BRAND.gold, delay: 0.25 },
];

export const Scene3IntroParkin: React.FC<Props> = ({ subtitles, beatFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const compareStart = beatFrames[1] ?? Math.round(fps * 2.2);

  const logoPop = spring({ frame: Math.max(0, frame - Math.round(fps * 0.16)), fps, config: { damping: 11, stiffness: 185 } });
  const tagPop = spring({ frame: Math.max(0, frame - Math.round(fps * 0.5)), fps, config: { damping: 13, stiffness: 170 } });
  const comparePop = spring({
    frame: Math.max(0, frame - compareStart + Math.round(fps * 0.3)),
    fps,
    config: { damping: 12, stiffness: 175 },
  });
  const charPop = spring({ frame: Math.max(0, frame - Math.round(fps * 0.42)), fps, config: { damping: 13, stiffness: 160 } });

  const mood = t < 1.0 ? 'confused' : t < 2.2 ? 'relieved' : 'happy';

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, ${BRAND.primaryDark} 0%, ${BRAND.primary} 52%, ${BRAND.primaryLight} 100%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
      <FloatingShapes variant="purple" />

      {/* Cincin gelombang konsentris mulus berbasis waktu */}
      {[0, 1, 2].map((i) => {
        const cycle = ((t + i * 0.93) % 2.8) / 2.8;
        const ringScale = interpolate(cycle, [0, 1], [0.4, 1.5]);
        const ringOpacity = interpolate(cycle, [0, 0.2, 1], [0, 0.25, 0]);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: 200,
              left: '50%',
              width: 520,
              height: 520,
              marginLeft: -260,
              borderRadius: '50%',
              border: '5px solid rgba(255,255,255,0.6)',
              transform: `scale(${ringScale})`,
              opacity: ringOpacity,
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* Bintang sparkle HD */}
      {SPARKLES.map((s, idx) => {
        const twinkle = 0.5 + 0.5 * Math.sin((t + s.delay) * 4.8);
        const rot = Math.sin((t + s.delay) * 2.4) * 18;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: s.x,
              top: s.y,
              opacity: 0.4 + twinkle * 0.6,
              transform: `scale(${0.75 + twinkle * 0.35}) rotate(${rot}deg)`,
              pointerEvents: 'none',
            }}
          >
            <IconSparkle size={s.size} color={s.color} />
          </div>
        );
      })}

      {/* Brand Reveal */}
      <div
        style={{
          position: 'absolute',
          top: REELS_SAFE.top + 8,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            background: BRAND.mint,
            color: BRAND.white,
            padding: '10px 26px',
            borderRadius: 99,
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: 1.4,
            transform: `scale(${logoPop})`,
            boxShadow: '0 14px 30px rgba(16,185,129,0.42), inset 0 1.5px 0 rgba(255,255,255,0.35)',
          }}
        >
          <IconSparkle size={22} color="#FEF08A" />
          <span>INI DIA JAWABANNYA</span>
        </div>

        {/* Emblem P Clay HD 3D */}
        <div
          style={{
            width: 158,
            height: 158,
            borderRadius: 46,
            background: 'linear-gradient(160deg, #FFFFFF 0%, #F4F2FF 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 28px 60px rgba(20, 24, 58, 0.34), inset 0 -10px 0 rgba(108,92,231,0.16), inset 0 2px 0 #FFFFFF',
            transform: `scale(${logoPop}) rotate(${interpolate(logoPop, [0, 1], [-16, 0])}deg)`,
          }}
        >
          <span style={{ fontSize: 98, fontWeight: 900, color: BRAND.primary, letterSpacing: -4 }}>
            P
          </span>
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: 94,
            fontWeight: 900,
            color: BRAND.white,
            letterSpacing: 8,
            textShadow: '0 14px 30px rgba(26,32,66,0.28)',
            transform: `scale(${logoPop})`,
            lineHeight: 1,
          }}
        >
          PARKIN
        </h1>

        <div
          style={{
            fontSize: 30,
            fontWeight: 700,
            color: 'rgba(255,255,255,0.94)',
            textAlign: 'center',
            transform: `translateY(${interpolate(tagPop, [0, 1], [18, 0])}px)`,
            opacity: tagPop,
          }}
        >
          Smart Campus Parking
        </div>
      </div>

      {/* Kartu Transformasi Before -> After */}
      <div
        style={{
          position: 'absolute',
          top: 632,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          transform: `translateY(${interpolate(comparePop, [0, 1], [34, 0])}px) scale(${interpolate(comparePop, [0, 1], [0.92, 1])})`,
          opacity: comparePop,
          zIndex: 6,
        }}
      >
        <div
          style={{
            flex: 1,
            background: BRAND.coralBg,
            border: `3.5px solid ${BRAND.coral}`,
            borderRadius: 28,
            padding: '20px 18px',
            textAlign: 'center',
            boxShadow: '0 16px 34px rgba(26, 32, 66, 0.2)',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 21, fontWeight: 900, color: BRAND.coral }}>
            <IconCrossCircle size={22} color={BRAND.coral} />
            <span>DULU</span>
          </div>
          <div
            style={{
              fontSize: 48,
              fontWeight: 900,
              color: BRAND.navy,
              lineHeight: 1.05,
              marginTop: 6,
              textDecoration: 'line-through',
              textDecorationColor: BRAND.coral,
              textDecorationThickness: 5,
            }}
          >
            15 Menit
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: BRAND.muted, marginTop: 4 }}>
            Muter &amp; Menebak
          </div>
        </div>

        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: '50%',
            background: BRAND.gold,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 10px 24px rgba(251, 191, 36, 0.45)',
          }}
        >
          <IconArrowRight size={28} color={BRAND.navy} />
        </div>

        <div
          style={{
            flex: 1,
            background: BRAND.mintBg,
            border: `4px solid ${BRAND.mint}`,
            borderRadius: 28,
            padding: '20px 18px',
            textAlign: 'center',
            boxShadow: '0 20px 42px rgba(16, 185, 129, 0.35)',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 21, fontWeight: 900, color: '#059669' }}>
            <IconCheckCircle size={22} color={BRAND.mint} />
            <span>PAKAI PARKIN</span>
          </div>
          <div style={{ fontSize: 48, fontWeight: 900, color: '#047857', lineHeight: 1.05, marginTop: 6 }}>
            2 Menit
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#065F46', marginTop: 4 }}>
            Langsung Parkir!
          </div>
        </div>
      </div>

      {/* Karakter lega & senang */}
      <div
        style={{
          position: 'absolute',
          top: 860,
          left: '50%',
          transform: `translateX(-50%) scale(${charPop})`,
        }}
      >
        <Character mood={mood} scale={1.06} />
      </div>

      <SubtitleBar cues={subtitles} accentColor={BRAND.mint} />
    </AbsoluteFill>
  );
};
