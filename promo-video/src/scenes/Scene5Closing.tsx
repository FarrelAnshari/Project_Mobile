import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '../components/Character';
import { FloatingShapes } from '../components/FloatingShapes';
import {
  IconArrowRight,
  IconCheckCircle,
  IconMapPin,
  IconStopwatch,
  IconTicketQR,
} from '../components/Icons';
import { SubtitleBar } from '../components/SubtitleBar';
import { TapCursor } from '../components/TapCursor';
import type { SubtitleCue } from '../audioTimings';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface Props {
  subtitles: SubtitleCue[];
  beatFrames: number[];
}

const IMPACT_METRICS = [
  { key: 'time', value: '10+ Mnt', label: 'Hemat Waktu' },
  { key: 'map', value: '5 Area', label: 'Live & GPS' },
  { key: 'qr', value: 'Instan', label: 'Scan QR' },
] as const;

const CONFETTI = [
  { x: 96, y: 270, size: 16, color: BRAND.mint, speed: 0.9, shape: 'circle' },
  { x: 940, y: 295, size: 18, color: BRAND.gold, speed: 1.1, shape: 'rect' },
  { x: 160, y: 690, size: 15, color: BRAND.sky, speed: 0.75, shape: 'rect' },
  { x: 910, y: 670, size: 16, color: BRAND.white, speed: 1.0, shape: 'circle' },
  { x: 120, y: 990, size: 18, color: BRAND.gold, speed: 0.85, shape: 'rect' },
  { x: 940, y: 980, size: 15, color: BRAND.mint, speed: 1.15, shape: 'circle' },
  { x: 145, y: 1260, size: 14, color: BRAND.white, speed: 0.8, shape: 'rect' },
  { x: 920, y: 1240, size: 16, color: BRAND.sky, speed: 0.95, shape: 'circle' },
] as const;

export const Scene5Closing: React.FC<Props> = ({ subtitles, beatFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const ctaTapFrame = Math.max(Math.round(fps * 1.6), (beatFrames[2] ?? Math.round(fps * 6.0)) + Math.round(fps * 0.2));

  const logoPop = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const ctaPop = spring({ frame: Math.max(0, frame - Math.round(fps * 0.85)), fps, config: { damping: 11, stiffness: 200 } });
  const ctaPulse = 1 + Math.sin(t * 4.8) * 0.028;
  const pressHalf = Math.max(2, Math.round(fps * 0.08));
  const ctaPress = interpolate(frame, [ctaTapFrame - pressHalf, ctaTapFrame + pressHalf, ctaTapFrame + pressHalf * 4], [1, 0.93, 1.04], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ctaTapped = frame >= ctaTapFrame;

  const shimmerCycle = (t % 2.3) / 2.3;
  const shimmerX = interpolate(shimmerCycle, [0.1, 0.55], [-260, 760], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shimmerOpacity = interpolate(shimmerCycle, [0.05, 0.15, 0.5, 0.6], [0, 0.58, 0.58, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${BRAND.primaryDark} 0%, ${BRAND.primary} 55%, #8E7BFF 100%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
      <FloatingShapes variant="purple" />

      {CONFETTI.map((c, idx) => {
        const driftY = Math.sin(t * 1.8 * c.speed + idx) * 20;
        const rot = t * (idx % 2 === 0 ? 54 : -48) * c.speed;
        const twinkle = 0.5 + 0.5 * Math.sin(t * 3.0 + idx * 1.4);
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: c.x,
              top: c.y + driftY,
              width: c.size,
              height: c.shape === 'rect' ? c.size * 0.62 : c.size,
              borderRadius: c.shape === 'circle' ? '50%' : 4,
              background: c.color,
              opacity: twinkle * 0.85,
              transform: `rotate(${rot}deg)`,
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* Logo & Headline */}
      <div
        style={{
          position: 'absolute',
          top: REELS_SAFE.top,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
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
            padding: '14px 32px',
            borderRadius: 34,
            boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.28)',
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
            <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: 4, lineHeight: 1 }}>
              PARKIN
            </div>
            <div style={{ fontSize: 19, fontWeight: 600, opacity: 0.9, marginTop: 4 }}>
              Smart Campus Parking
            </div>
          </div>
        </div>

        <h1
          style={{
            margin: '10px 0 0',
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.08,
            color: BRAND.white,
            textAlign: 'center',
            letterSpacing: -1.6,
          }}
        >
          Lebih cepat, lebih pasti,
          <br />
          <span style={{ color: BRAND.gold }}>anti ribet!</span>
        </h1>

        {/* 3-Column Impact Metric Strip dengan HD SVG Icons */}
        <div style={{ display: 'flex', width: '100%', gap: 16, marginTop: 8 }}>
          {IMPACT_METRICS.map((m, idx) => {
            const p = spring({
              frame: Math.max(0, frame - Math.round(fps * (0.4 + idx * 0.2))),
              fps,
              config: { damping: 12, stiffness: 200 },
            });
            return (
              <div
                key={m.key}
                style={{
                  flex: 1,
                  background: BRAND.white,
                  borderRadius: 24,
                  padding: '16px 12px',
                  textAlign: 'center',
                  boxShadow: '0 16px 32px rgba(26, 32, 66, 0.2)',
                  transform: `scale(${p})`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 15,
                    background:
                      m.key === 'time'
                        ? BRAND.peachBg
                        : m.key === 'map'
                          ? BRAND.skyBg
                          : BRAND.primarySoft,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {m.key === 'time' && <IconStopwatch size={28} color={BRAND.peach} />}
                  {m.key === 'map' && <IconMapPin size={28} color={BRAND.sky} />}
                  {m.key === 'qr' && <IconTicketQR size={28} color={BRAND.primary} />}
                </div>
                <div style={{ fontSize: 28, fontWeight: 900, color: BRAND.navy, lineHeight: 1.05 }}>
                  {m.value}
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: BRAND.muted }}>
                  {m.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Karakter melambai senang */}
      <div
        style={{
          position: 'absolute',
          top: 730,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <Character mood="happy" scale={0.96} />
      </div>

      {/* Interactive CTA Button + Shimmer Sweep */}
      <div
        style={{
          position: 'absolute',
          top: 1265,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          transform: `translateY(${interpolate(ctaPop, [0, 1], [28, 0])}px) scale(${ctaPop})`,
          opacity: ctaPop,
        }}
      >
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: ctaTapped
              ? 'linear-gradient(135deg, #059669 0%, #10B981 100%)'
              : `linear-gradient(135deg, ${BRAND.mint} 0%, #34D399 100%)`,
            color: BRAND.white,
            fontSize: 38,
            fontWeight: 900,
            padding: '22px 54px',
            borderRadius: 99,
            border: '5px solid #FFFFFF',
            boxShadow: ctaTapped
              ? '0 22px 54px rgba(16,185,129,0.68)'
              : '0 22px 48px rgba(16,185,129,0.48)',
            letterSpacing: 0.3,
            transform: `scale(${ctaPulse * ctaPress})`,
          }}
        >
          <span
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            {ctaTapped ? (
              <>
                <IconCheckCircle size={34} color="#065F46" />
                <span>Parkin Siap Dipakai!</span>
              </>
            ) : (
              <>
                <span>Cobain Parkin Sekarang</span>
                <IconArrowRight size={32} color="#FFFFFF" />
              </>
            )}
          </span>
          <div
            style={{
              position: 'absolute',
              top: -30,
              bottom: -30,
              left: shimmerX,
              width: 110,
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.65) 50%, rgba(255,255,255,0) 100%)',
              transform: 'skewX(-22deg)',
              opacity: shimmerOpacity,
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
        </div>

        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: 'rgba(255, 255, 255, 0.95)',
            background: 'rgba(26, 32, 66, 0.28)',
            padding: '8px 24px',
            borderRadius: 99,
            border: '1.5px solid rgba(255,255,255,0.28)',
          }}
        >
          GRATIS untuk Mahasiswa &amp; Civitas Kampus
        </div>
      </div>

      <TapCursor x={690} y={1322} tapFrame={ctaTapFrame} color={BRAND.gold} />

      <SubtitleBar cues={subtitles} accentColor={BRAND.gold} />
    </AbsoluteFill>
  );
};
