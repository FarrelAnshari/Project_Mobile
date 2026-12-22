import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { FloatingShapes } from '../components/FloatingShapes';
import { PhoneMockup, PhoneScreenMode } from '../components/PhoneMockup';
import { SubtitleBar } from '../components/SubtitleBar';
import type { SceneTiming } from '../timing';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface Props {
  scene: SceneTiming;
}

const META: Record<
  PhoneScreenMode,
  { step: string; title: string; subtitle: string; accent: string; bg: string; dotIdx: number }
> = {
  map: {
    step: 'FITUR 1 / 3',
    title: 'Peta Parkir Interaktif',
    subtitle: 'UMM Kampus III & Jl. Karyawiguna',
    accent: BRAND.sky,
    bg: BRAND.skyBg,
    dotIdx: 0,
  },
  home_light: {
    step: 'FITUR 2 / 3',
    title: 'Favorit: PARKIRAN 2',
    subtitle: 'Header ringkas + akses cepat',
    accent: BRAND.mint,
    bg: BRAND.mintBg,
    dotIdx: 1,
  },
  notifications: {
    step: 'FITUR 3 / 3',
    title: 'Notifikasi Penting',
    subtitle: 'Info slot & jam padat langsung masuk',
    accent: BRAND.peach,
    bg: BRAND.peachBg,
    dotIdx: 2,
  },
  home_dark: {
    step: 'MODE TERANG & GELAP',
    title: 'Nyaman di Segala Suasana',
    subtitle: 'Cukup satu toggle di sebelah Favorit',
    accent: BRAND.primary,
    bg: BRAND.primarySoft,
    dotIdx: 1,
  },
};

export const Scene4FeatureDemo: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const seg2Start = scene.beats.seg2Start ?? Math.floor(scene.durationInFrames * 0.42);
  const seg3Start = scene.beats.seg3Start ?? Math.floor(scene.durationInFrames * 0.60);
  const seg4Start = scene.beats.seg4Start ?? Math.floor(scene.durationInFrames * 0.76);
  const mapTap = scene.beats.mapTap ?? 42;
  const notifTap = scene.beats.notifTap ?? seg3Start + 18;
  const themeToggle = scene.beats.themeToggle ?? seg4Start + 28;

  let mode: PhoneScreenMode = 'map';
  let localFrame = frame;
  let tapAtLocal = mapTap;
  let tapPos = { x: 112, y: 405 };
  let isDarkUi = false;

  if (frame >= seg4Start) {
    mode = 'home_dark';
    localFrame = frame - seg4Start;
    tapAtLocal = themeToggle - seg4Start;
    tapPos = { x: 355, y: 204 }; // tepat pada tombol toggle Dark/Light di samping Favorit
    isDarkUi = frame >= themeToggle;
  } else if (frame >= seg3Start) {
    mode = 'notifications';
    localFrame = frame - seg3Start;
    tapAtLocal = notifTap - seg3Start;
    tapPos = { x: 250, y: 240 };
  } else if (frame >= seg2Start) {
    mode = 'home_light';
    localFrame = frame - seg2Start;
    tapAtLocal = -100;
    isDarkUi = false;
  }

  const meta = META[mode];
  const headerPop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 200 } });
  const phoneEnter = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });

  // Focus zoom tipis saat tap toggle & fitur penting
  const zoom = interpolate(
    frame,
    [0, mapTap, seg2Start, seg3Start, themeToggle, scene.durationInFrames],
    [1.0, 1.045, 1.015, 1.04, 1.055, 1.02],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${BRAND.canvas} 0%, #EDE9FE 100%)`,
        fontFamily: FONT_FAMILY,
        overflow: 'hidden',
      }}
    >
      <CameraRig zoom={zoom}>
        <FloatingShapes variant="light" />

        {/* Highlight Fitur di Atas */}
        <div
          style={{
            position: 'absolute',
            top: REELS_SAFE.top - 10,
            left: REELS_SAFE.horizontal,
            right: REELS_SAFE.horizontal,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            transform: `translateY(${interpolate(headerPop, [0, 1], [16, 0])}px)`,
            opacity: headerPop,
          }}
        >
          <div
            style={{
              background: meta.bg,
              border: `3px solid ${meta.accent}`,
              color: meta.accent,
              padding: '7px 24px',
              borderRadius: 99,
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: 1,
            }}
          >
            {meta.step}
          </div>
          <h2
            style={{
              margin: 0,
              fontSize: 54,
              fontWeight: 900,
              color: BRAND.navy,
              textAlign: 'center',
              letterSpacing: -1.3,
              lineHeight: 1.08,
            }}
          >
            {meta.title}
          </h2>
          <div style={{ fontSize: 26, fontWeight: 600, color: BRAND.muted, textAlign: 'center' }}>
            {meta.subtitle}
          </div>
        </div>

        {/* Dots 3 Fitur */}
        <div
          style={{
            position: 'absolute',
            top: 400,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 12,
          }}
        >
          {[0, 1, 2].map((idx) => {
            const active = meta.dotIdx === idx;
            return (
              <div
                key={idx}
                style={{
                  width: active ? 48 : 14,
                  height: 14,
                  borderRadius: 99,
                  background: active ? meta.accent : '#D4D0EA',
                }}
              />
            );
          })}
        </div>

        {/* Mockup Smartphone Terbaru */}
        <div
          style={{
            position: 'absolute',
            top: 438,
            left: '50%',
            transform: `translateX(-50%) scale(${interpolate(phoneEnter, [0, 1], [0.88, 1])})`,
            opacity: phoneEnter,
          }}
        >
          <PhoneMockup
            mode={mode}
            modeLocalFrame={localFrame}
            isDarkUi={isDarkUi}
            tapAtLocalFrame={tapAtLocal}
            tapPos={tapPos}
          />
        </div>
      </CameraRig>

      <SubtitleBar cues={scene.subtitles} accentColor={meta.accent} />
    </AbsoluteFill>
  );
};
