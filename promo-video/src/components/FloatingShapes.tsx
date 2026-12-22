import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

interface FloatingShapesProps {
  variant?: 'light' | 'purple' | 'warm';
}

/**
 * Elemen latar belakang 2D pastel lembut yang ditempatkan rapi di sudut luar
 * dengan gerak berbasis waktu (t = frame / fps) agar super halus di 60fps.
 */
export const FloatingShapes: React.FC<FloatingShapesProps> = ({ variant = 'light' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const floatA = Math.sin(t * 1.2) * 14;
  const floatB = Math.cos(t * 1.05) * 16;
  const rotA = Math.sin(t * 0.75) * 6;

  const palette =
    variant === 'purple'
      ? {
          c1: 'rgba(255,255,255,0.08)',
          c2: 'rgba(16,185,129,0.14)',
          c3: 'rgba(251,146,60,0.14)',
          c4: 'rgba(142,123,255,0.24)',
        }
      : variant === 'warm'
        ? {
            c1: 'rgba(244,63,94,0.08)',
            c2: 'rgba(251,146,60,0.1)',
            c3: 'rgba(251,191,36,0.11)',
            c4: 'rgba(108,92,231,0.07)',
          }
        : {
            c1: 'rgba(108,92,231,0.08)',
            c2: 'rgba(16,185,129,0.09)',
            c3: 'rgba(251,146,60,0.1)',
            c4: 'rgba(56,189,248,0.1)',
          };

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top: -120,
          right: -110,
          width: 340,
          height: 340,
          borderRadius: '50%',
          background: palette.c4,
          transform: `translateY(${floatA}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 90,
          left: -130,
          width: 240,
          height: 240,
          borderRadius: '50%',
          background: palette.c2,
          transform: `translateY(${floatB}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 120,
          right: -105,
          width: 260,
          height: 260,
          borderRadius: 72,
          background: palette.c3,
          transform: `translateY(${-floatA * 0.7}px) rotate(${18 + rotA}deg)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -130,
          left: -40,
          width: 340,
          height: 340,
          borderRadius: '50%',
          background: palette.c1,
          transform: `translateY(${-floatB * 0.6}px)`,
        }}
      />
    </div>
  );
};
