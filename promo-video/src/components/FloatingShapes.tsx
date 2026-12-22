import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BRAND } from '../theme';

interface FloatingShapesProps {
  variant?: 'light' | 'purple' | 'warm';
}

/**
 * Elemen latar belakang 2D flat vector pastel bergaya Claymorphism Parkin
 * yang bergerak melayang pelan untuk memberi rasa hidup & modern.
 */
export const FloatingShapes: React.FC<FloatingShapesProps> = ({ variant = 'light' }) => {
  const frame = useCurrentFrame();

  const floatA = Math.sin(frame * 0.045) * 18;
  const floatB = Math.cos(frame * 0.038) * 22;
  const floatC = Math.sin(frame * 0.055 + 1.4) * 14;
  const rotA = Math.sin(frame * 0.03) * 8;

  const palette =
    variant === 'purple'
      ? {
          c1: 'rgba(255,255,255,0.12)',
          c2: 'rgba(16,185,129,0.22)',
          c3: 'rgba(251,146,60,0.24)',
          c4: 'rgba(142,123,255,0.38)',
        }
      : variant === 'warm'
        ? {
            c1: 'rgba(244,63,94,0.12)',
            c2: 'rgba(251,146,60,0.16)',
            c3: 'rgba(251,191,36,0.18)',
            c4: 'rgba(108,92,231,0.1)',
          }
        : {
            c1: 'rgba(108,92,231,0.11)',
            c2: 'rgba(16,185,129,0.14)',
            c3: 'rgba(251,146,60,0.16)',
            c4: 'rgba(56,189,248,0.14)',
          };

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top: -90,
          right: -70,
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
          top: 220,
          left: -80,
          width: 220,
          height: 220,
          borderRadius: '50%',
          background: palette.c2,
          transform: `translateY(${floatB}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 240,
          right: -50,
          width: 260,
          height: 260,
          borderRadius: 72,
          background: palette.c3,
          transform: `translateY(${floatC}px) rotate(${18 + rotA}deg)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -100,
          left: 80,
          width: 320,
          height: 320,
          borderRadius: '50%',
          background: palette.c1,
          transform: `translateY(${-floatA * 0.7}px)`,
        }}
      />
      {/* Kapsul aksen kecil */}
      <div
        style={{
          position: 'absolute',
          top: 410,
          right: 72,
          width: 92,
          height: 36,
          borderRadius: 99,
          background: variant === 'purple' ? 'rgba(255,255,255,0.18)' : BRAND.primarySoft,
          transform: `translateY(${floatC * 0.8}px) rotate(${-12 + rotA}deg)`,
        }}
      />
    </div>
  );
};
