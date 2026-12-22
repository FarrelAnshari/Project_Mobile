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

const BENEFITS = [
  '⚡ Parkir Lebih Cepat',
  '📍 Peta & Geofencing',
  '🔔 Notifikasi & Dark Mode',
];

export const Scene5Closing: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ctaAt = scene.beats.cta ?? 95;
  const holdStart = scene.beats.holdStart ?? scene.durationInFrames - 55;

  const logoPop = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const ctaPop = spring({ frame: Math.max(0, frame - ctaAt), fps, config: { damping: 11, stiffness: 200 } });
  const ctaPulse = frame > holdStart ? 1 + Math.sin(frame * 0.14) * 0.025 : 1;

  const zoom = interpolate(
    frame,
    [0, ctaAt, scene.durationInFrames],
    [1.0, 1.03, 1.015],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const mood = frame >= ctaAt ? 'thumbsup' : 'happy';
  const speechLevel = scene.speechEnvelope[frame] ?? 0;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${BRAND.primaryDark} 0%, ${BRAND.primary} 55%, #8E7BFF 100%)`,
        fontFamily: FONT_FAMILY,
        overflow: 'hidden',
      }}
    >
      <CameraRig zoom={zoom}>
        <FloatingShapes variant="purple" />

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
              gap: 16,
              background: 'rgba(255,255,255,0.16)',
              border: '3px solid rgba(255,255,255,0.34)',
              padding: '15px 32px',
              borderRadius: 34,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 18,
                background: BRAND.white,
                color: BRAND.primary,
                fontSize: 42,
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              P
            </div>
            <div style={{ color: BRAND.white }}>
              <div style={{ fontSize: 46, fontWeight: 900, letterSpacing: 4, lineHeight: 1 }}>
                PARKIN
              </div>
              <div style={{ fontSize: 19, fontWeight: 600, opacity: 0.9, marginTop: 4 }}>
                Smart Campus Parking
              </div>
            </div>
          </div>

          <h1
            style={{
              margin: '14px 0 0',
              fontSize: 66,
              fontWeight: 900,
              lineHeight: 1.08,
              color: BRAND.white,
              textAlign: 'center',
              letterSpacing: -1.5,
            }}
          >
            Parkir lebih cerdas
            <br />
            <span style={{ color: BRAND.gold }}>bareng Parkin!</span>
          </h1>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 12,
              marginTop: 8,
            }}
          >
            {BENEFITS.map((b, idx) => {
              const p = spring({
                frame: Math.max(0, frame - 12 - idx * 7),
                fps,
                config: { damping: 12, stiffness: 200 },
              });
              return (
                <div
                  key={b}
                  style={{
                    background: BRAND.white,
                    color: BRAND.navy,
                    fontSize: 24,
                    fontWeight: 800,
                    padding: '11px 22px',
                    borderRadius: 99,
                    transform: `scale(${p})`,
                    boxShadow: '0 10px 22px rgba(26,32,66,0.18)',
                  }}
                >
                  {b}
                </div>
              );
            })}
          </div>
        </div>

        {/* Karakter melambai / acungkan jempol */}
        <div
          style={{
            position: 'absolute',
            top: 720,
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          <Character mood={mood} speechLevel={speechLevel} scale={1.12} />
        </div>

        {/* Tombol CTA muncul tepat pada ding SFX */}
        <div
          style={{
            position: 'absolute',
            top: 1295,
            left: REELS_SAFE.horizontal,
            right: REELS_SAFE.horizontal,
            display: 'flex',
            justifyContent: 'center',
            transform: `translateY(${interpolate(ctaPop, [0, 1], [28, 0])}px) scale(${ctaPop * ctaPulse})`,
            opacity: ctaPop,
          }}
        >
          <div
            style={{
              background: BRAND.mint,
              color: BRAND.white,
              fontSize: 38,
              fontWeight: 900,
              padding: '22px 52px',
              borderRadius: 99,
              border: '5px solid #FFFFFF',
              boxShadow: '0 20px 44px rgba(16,185,129,0.42)',
            }}
          >
            Coba Parkin Sekarang →
          </div>
        </div>
      </CameraRig>

      <SubtitleBar cues={scene.subtitles} accentColor={BRAND.gold} />
    </AbsoluteFill>
  );
};
