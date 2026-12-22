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

export const Scene3IntroParkin: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const revealAt = scene.beats.reveal ?? 45;
  const brightAt = scene.beats.bright ?? 85;

  const burst = spring({ frame: Math.max(0, frame - revealAt + 6), fps, config: { damping: 14, stiffness: 140 } });
  const logoPop = spring({ frame: Math.max(0, frame - revealAt), fps, config: { damping: 10, stiffness: 190 } });
  const tagPop = spring({ frame: Math.max(0, frame - brightAt + 8), fps, config: { damping: 13, stiffness: 170 } });

  // Transisi kecerahan latar tepat saat PARKIN muncul
  const bgProgress = interpolate(frame, [revealAt - 10, revealAt + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const zoom = interpolate(
    frame,
    [0, revealAt, revealAt + 14, scene.durationInFrames],
    [0.98, 1.0, 1.05, 1.02],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const mood = frame < revealAt ? 'confused' : frame < brightAt ? 'relieved' : 'happy';
  const speechLevel = scene.speechEnvelope[frame] ?? 0;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, ${BRAND.primaryDark} 0%, ${BRAND.primary} 52%, ${BRAND.primaryLight} 100%)`,
        fontFamily: FONT_FAMILY,
        overflow: 'hidden',
      }}
    >
      {/* Overlay gelap tipis sebelum reveal agar efek "cerah terbuka" dramatis */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#1E1B4B',
          opacity: (1 - bgProgress) * 0.55,
          pointerEvents: 'none',
        }}
      />

      <CameraRig zoom={zoom}>
        <FloatingShapes variant="purple" />

        <div
          style={{
            position: 'absolute',
            top: 420,
            left: '50%',
            width: 720,
            height: 720,
            marginLeft: -360,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.10)',
            transform: `scale(${interpolate(burst, [0, 1], [0.15, 1.12])})`,
          }}
        />

        {/* Logo & Nama PARKIN muncul tepat pada chime SFX */}
        <div
          style={{
            position: 'absolute',
            top: REELS_SAFE.top + 30,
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
              background: BRAND.mint,
              color: BRAND.white,
              padding: '12px 30px',
              borderRadius: 99,
              fontSize: 27,
              fontWeight: 900,
              letterSpacing: 1.2,
              transform: `scale(${logoPop})`,
              boxShadow: '0 12px 26px rgba(16,185,129,0.34)',
            }}
          >
            ✨ ASISTEN PARKIR KAMPUS
          </div>

          <div
            style={{
              width: 192,
              height: 192,
              borderRadius: 54,
              background: BRAND.white,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 26px 54px rgba(26,32,66,0.30), inset 0 -8px 0 rgba(108,92,231,0.14)',
              transform: `scale(${logoPop}) rotate(${interpolate(logoPop, [0, 1], [-16, 0])}deg)`,
            }}
          >
            <span style={{ fontSize: 118, fontWeight: 900, color: BRAND.primary, letterSpacing: -4 }}>
              P
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 108,
              fontWeight: 900,
              color: BRAND.white,
              letterSpacing: 8,
              transform: `scale(${logoPop})`,
            }}
          >
            PARKIN
          </h1>

          <div
            style={{
              fontSize: 34,
              fontWeight: 700,
              color: 'rgba(255,255,255,0.94)',
              textAlign: 'center',
              transform: `translateY(${interpolate(tagPop, [0, 1], [20, 0])}px)`,
              opacity: tagPop,
            }}
          >
            Cepat, Praktis, Anti Ribet
          </div>
        </div>

        {/* Karakter berubah dari bingung -> lega -> senang */}
        <div
          style={{
            position: 'absolute',
            top: 790,
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          <Character mood={mood} speechLevel={speechLevel} scale={1.28} />
        </div>
      </CameraRig>

      <SubtitleBar cues={scene.subtitles} accentColor="#6EE7B7" />
    </AbsoluteFill>
  );
};
