import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FloatingShapes } from '../components/FloatingShapes';
import {
  IconBolt,
  IconChart,
  IconCheckCircle,
  IconMapPin,
} from '../components/Icons';
import { PhoneMockup, PhoneScreenMode } from '../components/PhoneMockup';
import { SubtitleBar } from '../components/SubtitleBar';
import { TapCursor } from '../components/TapCursor';
import type { SubtitleCue } from '../audioTimings';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface Props {
  subtitles: SubtitleCue[];
  beatFrames: number[];
  durationInFrames: number;
}

type FeatureBeat = 'dashboard' | 'map' | 'prediction' | 'qr';

const FEATURE_META: Record<
  FeatureBeat,
  {
    step: string;
    title: string;
    subtitle: string;
    accent: string;
    bg: string;
    callout: string;
    calloutPos: { top: number; right?: number; left?: number };
    tapPos: { x: number; y: number };
  }
> = {
  dashboard: {
    step: 'FITUR 1 / 4',
    title: '5 Area Real-Time',
    subtitle: 'Rekomendasi otomatis slot paling lega',
    accent: BRAND.mint,
    bg: BRAND.mintBg,
    callout: 'Live Update',
    calloutPos: { top: 530, right: 28 },
    tapPos: { x: 540, y: 800 },
  },
  map: {
    step: 'FITUR 2 / 4',
    title: 'Peta GPS & Geofencing',
    subtitle: 'Rute langsung ke area parkir terdekat',
    accent: BRAND.sky,
    bg: BRAND.skyBg,
    callout: '85m Terdekat',
    calloutPos: { top: 530, left: 28 },
    tapPos: { x: 405, y: 880 },
  },
  prediction: {
    step: 'FITUR 3 / 4',
    title: 'Prediksi Jam Sibuk',
    subtitle: 'Pilih jam berangkat paling aman',
    accent: BRAND.peach,
    bg: BRAND.peachBg,
    callout: 'Hindari 09–11',
    calloutPos: { top: 530, right: 28 },
    tapPos: { x: 470, y: 840 },
  },
  qr: {
    step: 'FITUR 4 / 4',
    title: 'Scan QR Tiket Instan',
    subtitle: 'Langsung masuk gerbang tanpa antre',
    accent: BRAND.primary,
    bg: BRAND.primarySoft,
    callout: 'Slot B-14!',
    calloutPos: { top: 530, left: 28 },
    tapPos: { x: 540, y: 920 },
  },
};

export const Scene4FeatureDemo: React.FC<Props> = ({
  subtitles,
  beatFrames,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const mapStart = beatFrames[2] ?? Math.floor(durationInFrames * 0.3);
  const predStart = beatFrames[4] ?? Math.floor(durationInFrames * 0.58);
  const qrStart = beatFrames[5] ?? Math.floor(durationInFrames * 0.78);

  let beat: FeatureBeat = 'dashboard';
  let localFrame = frame;
  let segDuration = mapStart;

  if (frame >= qrStart) {
    beat = 'qr';
    localFrame = frame - qrStart;
    segDuration = durationInFrames - qrStart;
  } else if (frame >= predStart) {
    beat = 'prediction';
    localFrame = frame - predStart;
    segDuration = qrStart - predStart;
  } else if (frame >= mapStart) {
    beat = 'map';
    localFrame = frame - mapStart;
    segDuration = predStart - mapStart;
  }

  const mode: PhoneScreenMode = beat;
  const meta = FEATURE_META[beat];
  const headerPop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 200 } });
  const calloutPop = spring({ frame: Math.max(0, localFrame - Math.round(fps * 0.42)), fps, config: { damping: 11, stiffness: 210 } });
  const phoneEnter = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const phoneFloat = Math.sin(t * 2.4) * 5;
  const tapOffset = Math.round(fps * 0.8);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${BRAND.canvas} 0%, #EDE9FE 100%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
      <FloatingShapes variant="light" />

      {/* Glow radial lembut */}
      <div
        style={{
          position: 'absolute',
          top: 560,
          left: '50%',
          width: 740,
          height: 740,
          marginLeft: -370,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${meta.accent}34 0%, ${meta.accent}00 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Highlight Fitur di Atas */}
      <div
        style={{
          position: 'absolute',
          top: REELS_SAFE.top - 8,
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
            padding: '8px 26px',
            borderRadius: 99,
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: 1.2,
          }}
        >
          {meta.step}
        </div>
        <h2
          style={{
            margin: 0,
            fontSize: 56,
            fontWeight: 900,
            color: BRAND.navy,
            textAlign: 'center',
            letterSpacing: -1.4,
            lineHeight: 1.08,
          }}
        >
          {meta.title}
        </h2>
        <div style={{ fontSize: 26, fontWeight: 600, color: BRAND.muted, textAlign: 'center' }}>
          {meta.subtitle}
        </div>
      </div>

      {/* 4 Progress indicator pills */}
      <div
        style={{
          position: 'absolute',
          top: 408,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 12,
        }}
      >
        {(['dashboard', 'map', 'prediction', 'qr'] as FeatureBeat[]).map((k) => {
          const active = k === beat;
          return (
            <div
              key={k}
              style={{
                width: active ? 52 : 16,
                height: 15,
                borderRadius: 99,
                background: active ? meta.accent : '#D4D0EA',
              }}
            />
          );
        })}
      </div>

      {/* Mockup Smartphone HD */}
      <div
        style={{
          position: 'absolute',
          top: 452 + phoneFloat,
          left: '50%',
          transform: `translateX(-50%) scale(${interpolate(phoneEnter, [0, 1], [0.9, 1])})`,
          opacity: phoneEnter,
        }}
      >
        <PhoneMockup
          mode={mode}
          modeLocalFrame={localFrame}
          modeDurationFrames={segDuration}
        />
      </div>

      {/* Floating Callout Pill dengan ikon SVG HD (bersih di luar bezel HP) */}
      <div
        style={{
          position: 'absolute',
          top: meta.calloutPos.top,
          ...(meta.calloutPos.right !== undefined ? { right: meta.calloutPos.right } : {}),
          ...(meta.calloutPos.left !== undefined ? { left: meta.calloutPos.left } : {}),
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          background: BRAND.white,
          border: `3px solid ${meta.accent}`,
          color: BRAND.navy,
          fontSize: 20,
          fontWeight: 900,
          padding: '10px 18px',
          borderRadius: 99,
          boxShadow: `0 14px 28px ${meta.accent}32`,
          transform: `scale(${calloutPop}) rotate(${beat === 'map' || beat === 'qr' ? -4 : 4}deg)`,
          opacity: calloutPop,
          zIndex: 35,
          whiteSpace: 'nowrap',
        }}
      >
        {beat === 'dashboard' && <IconBolt size={20} color={BRAND.mint} />}
        {beat === 'map' && <IconMapPin size={20} color={BRAND.sky} />}
        {beat === 'prediction' && <IconChart size={20} color={BRAND.peach} />}
        {beat === 'qr' && <IconCheckCircle size={20} color={BRAND.primary} />}
        <span>{meta.callout}</span>
      </div>

      {/* TapCursor interaktif per fitur */}
      {beat !== 'qr' && (
        <TapCursor
          x={meta.tapPos.x}
          y={meta.tapPos.y}
          tapFrame={
            beat === 'dashboard'
              ? tapOffset
              : beat === 'map'
                ? mapStart + tapOffset
                : predStart + tapOffset
          }
          color={meta.accent}
        />
      )}

      <SubtitleBar cues={subtitles} accentColor={meta.accent} />
    </AbsoluteFill>
  );
};
