import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FloatingShapes } from '../components/FloatingShapes';
import { PhoneMockup, PhoneScreenMode } from '../components/PhoneMockup';
import { SubtitleBar } from '../components/SubtitleBar';
import type { SubtitleCue } from '../audioTimings';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface Props {
  subtitles: SubtitleCue[];
  durationInFrames: number;
}

const FEATURE_META: Record<
  PhoneScreenMode,
  { step: string; title: string; subtitle: string; accent: string; bg: string }
> = {
  dashboard: {
    step: 'FITUR 1 / 3',
    title: '5 Area & Rekomendasi',
    subtitle: 'Pantau ketersediaan slot real-time',
    accent: BRAND.mint,
    bg: BRAND.mintBg,
  },
  map: {
    step: 'FITUR 2 / 3',
    title: 'Peta GPS & Geofencing',
    subtitle: 'Deteksi jarak & area terdekatmu',
    accent: BRAND.sky,
    bg: BRAND.skyBg,
  },
  prediction_qr: {
    step: 'FITUR 3 / 3',
    title: 'Prediksi & Scan QR Tiket',
    subtitle: 'Hindari jam sibuk & check-in instan',
    accent: BRAND.primary,
    bg: BRAND.primarySoft,
  },
};

export const Scene4FeatureDemo: React.FC<Props> = ({ subtitles, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const seg1End = Math.floor(durationInFrames * 0.34);
  const seg2End = Math.floor(durationInFrames * 0.65);

  let mode: PhoneScreenMode = 'dashboard';
  let localFrame = frame;
  let segDuration = seg1End;

  if (frame >= seg2End) {
    mode = 'prediction_qr';
    localFrame = frame - seg2End;
    segDuration = durationInFrames - seg2End;
  } else if (frame >= seg1End) {
    mode = 'map';
    localFrame = frame - seg1End;
    segDuration = seg2End - seg1End;
  }

  const meta = FEATURE_META[mode];
  const headerPop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 200 } });
  const phoneEnter = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${BRAND.canvas} 0%, #EDE9FE 100%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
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
          gap: 12,
          transform: `translateY(${interpolate(headerPop, [0, 1], [18, 0])}px)`,
          opacity: headerPop,
        }}
      >
        <div
          style={{
            background: meta.bg,
            border: `3px solid ${meta.accent}`,
            color: meta.accent,
            padding: '8px 26px',
            borderRadius: 99,
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 1.2,
          }}
        >
          {meta.step}
        </div>
        <h2
          style={{
            margin: 0,
            fontSize: 58,
            fontWeight: 900,
            color: BRAND.navy,
            textAlign: 'center',
            letterSpacing: -1.4,
            lineHeight: 1.08,
          }}
        >
          {meta.title}
        </h2>
        <div style={{ fontSize: 28, fontWeight: 600, color: BRAND.muted, textAlign: 'center' }}>
          {meta.subtitle}
        </div>
      </div>

      {/* Progress dots 3 fitur */}
      <div
        style={{
          position: 'absolute',
          top: 412,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 12,
        }}
      >
        {(['dashboard', 'map', 'prediction_qr'] as PhoneScreenMode[]).map((k) => {
          const active = k === mode;
          return (
            <div
              key={k}
              style={{
                width: active ? 52 : 16,
                height: 16,
                borderRadius: 99,
                background: active ? meta.accent : '#D4D0EA',
              }}
            />
          );
        })}
      </div>

      {/* Mockup Smartphone */}
      <div
        style={{
          position: 'absolute',
          top: 454,
          left: '50%',
          transform: `translateX(-50%) scale(${interpolate(phoneEnter, [0, 1], [0.85, 1])})`,
          opacity: phoneEnter,
        }}
      >
        <PhoneMockup
          mode={mode}
          modeLocalFrame={localFrame}
          modeDurationFrames={segDuration}
        />
      </div>

      <SubtitleBar cues={subtitles} accentColor={meta.accent} />
    </AbsoluteFill>
  );
};
