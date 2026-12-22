import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { Character } from '../components/Character';
import { FloatingShapes } from '../components/FloatingShapes';
import { SubtitleBar } from '../components/SubtitleBar';
import type { SceneTiming } from '../timing';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface Props {
  scene: SceneTiming;
}

export const Scene1Hook: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoomAt = scene.beats.zoomIn ?? Math.floor(scene.durationInFrames * 0.35);
  const shockAt = scene.beats.shock ?? Math.floor(scene.durationInFrames * 0.55);
  const slumpAt = scene.beats.slump ?? Math.floor(scene.durationInFrames * 0.80);

  const badgePop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 12, stiffness: 220 } });
  const titlePop = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 13, stiffness: 180 } });
  const signPop = spring({ frame: Math.max(0, frame - shockAt + 4), fps, config: { damping: 10, stiffness: 220 } });
  const charSlide = spring({ frame, fps, config: { damping: 13, stiffness: 125 } });

  // Drift zoom halus saat "eh pas nyampe area kampus..." -> "udah penuh?"
  const zoom = interpolate(
    frame,
    [0, zoomAt, shockAt, slumpAt, scene.durationInFrames],
    [1.0, 1.015, 1.055, 1.045, 1.03],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Micro-shake tipis tepat saat "penuh?"
  const shockShake = frame >= shockAt && frame <= shockAt + 10 ? 3.5 : 0;

  // Mood berubah tepat mengikuti alur kalimat
  const mood = frame >= slumpAt ? 'slumped' : frame >= shockAt ? 'shocked' : 'rushed';
  const speechLevel = scene.speechEnvelope[frame] ?? 0;

  const charBob = mood === 'rushed' ? Math.abs(Math.sin(frame * 0.34)) * 12 : 0;
  const clockShake = Math.sin(frame * 0.72) * 5;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #FFF7ED 0%, ${BRAND.canvas} 58%, #EDE9FE 100%)`,
        fontFamily: FONT_FAMILY,
        overflow: 'hidden',
      }}
    >
      <CameraRig zoom={zoom} shake={shockShake}>
        <FloatingShapes variant="warm" />

        {/* Header Warning Pill & Headline */}
        <div
          style={{
            position: 'absolute',
            top: REELS_SAFE.top,
            left: REELS_SAFE.horizontal,
            right: REELS_SAFE.horizontal,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 22,
          }}
        >
          <div
            style={{
              background: BRAND.coral,
              color: BRAND.white,
              padding: '15px 32px',
              borderRadius: 99,
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: 0.8,
              transform: `scale(${badgePop}) rotate(${clockShake * 0.3}deg)`,
              boxShadow: '0 12px 26px rgba(244, 63, 94, 0.30)',
            }}
          >
            ⏰ KELAS MULAI 5 MENIT LAGI!
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 74,
              fontWeight: 900,
              lineHeight: 1.07,
              textAlign: 'center',
              color: BRAND.navy,
              letterSpacing: -1.8,
              transform: `translateY(${interpolate(titlePop, [0, 1], [30, 0])}px)`,
              opacity: titlePop,
            }}
          >
            Buru-buru masuk kelas,
            <br />
            <span style={{ color: BRAND.primary }}>parkiran penuh?</span>
          </h1>
        </div>

        {/* Papan PENUH muncul tepat saat "parkiran ternyata udah penuh?" */}
        <div
          style={{
            position: 'absolute',
            top: 635,
            right: 92,
            transform: `scale(${signPop}) rotate(6deg)`,
            opacity: interpolate(signPop, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div
            style={{
              background: BRAND.white,
              border: `8px solid ${BRAND.coral}`,
              borderRadius: 28,
              padding: '20px 30px',
              boxShadow: '0 16px 34px rgba(244,63,94,0.20)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 52, fontWeight: 900, color: BRAND.coral, letterSpacing: 2 }}>
              PENUH
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: BRAND.muted }}>0 SLOT</div>
          </div>
          <div
            style={{
              width: 18,
              height: 155,
              background: BRAND.navySoft,
              margin: '0 auto',
              borderRadius: 8,
            }}
          />
        </div>

        {/* Palang merah bergaris di kanan (bebas overlap karakter) */}
        <div
          style={{
            position: 'absolute',
            top: 965,
            left: 590,
            right: 76,
            height: 28,
            borderRadius: 14,
            background: `repeating-linear-gradient(45deg, ${BRAND.coral}, ${BRAND.coral} 28px, ${BRAND.white} 28px, ${BRAND.white} 56px)`,
            boxShadow: '0 8px 18px rgba(0,0,0,0.12)',
            transform: `scaleX(${signPop})`,
            transformOrigin: 'right center',
          }}
        />

        {/* Karakter ekspresif + lip-sync nyata */}
        <div
          style={{
            position: 'absolute',
            left: 68,
            top: 660 - charBob,
            transform: `translateX(${interpolate(charSlide, [0, 1], [-160, 0])}px)`,
          }}
        >
          <Character mood={mood} speechLevel={speechLevel} scale={1.38} />
        </div>
      </CameraRig>

      <SubtitleBar cues={scene.subtitles} accentColor="#FB7185" />
    </AbsoluteFill>
  );
};
