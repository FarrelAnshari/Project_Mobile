import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../theme';

interface SceneTransitionProps {
  children: React.ReactNode;
  durationInFrames: number;
  isFirst?: boolean;
  isLast?: boolean;
  variant?: 'default' | 'solutionBurst';
}

/**
 * Transisi antar scene 60fps buttery smooth dengan Easing.out(cubic):
 * - Masuk: ~0.34s fade + scale (1.035 -> 1.0)
 * - Keluar: ~0.26s fade-out halus
 * - Khusus pivot Masalah -> Solusi (Scene 3): burst radial ungu-putih (~0.45s)
 */
export const SceneTransition: React.FC<SceneTransitionProps> = ({
  children,
  durationInFrames,
  isFirst = false,
  isLast = false,
  variant = 'default',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterFrames = Math.max(6, Math.round(fps * 0.34));
  const exitFrames = Math.max(6, Math.round(fps * 0.26));
  const burstFrames = Math.max(10, Math.round(fps * 0.45));

  const enterOpacity = isFirst
    ? 1
    : interpolate(frame, [0, enterFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });

  const enterScale = isFirst
    ? 1
    : interpolate(frame, [0, enterFrames + 2], [1.035, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });

  const exitOpacity = isLast
    ? 1
    : interpolate(frame, [Math.max(0, durationInFrames - exitFrames), durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.in(Easing.quad),
      });

  const opacity = Math.min(enterOpacity, exitOpacity);

  const burstProgress =
    variant === 'solutionBurst'
      ? spring({
          frame,
          fps,
          config: { damping: 16, stiffness: 120 },
        })
      : 0;
  const burstOpacity =
    variant === 'solutionBurst'
      ? interpolate(frame, [0, Math.round(burstFrames * 0.28), burstFrames], [0.82, 0.48, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `scale(${enterScale})`,
        transformOrigin: 'center center',
      }}
    >
      {children}

      {variant === 'solutionBurst' && frame <= burstFrames + 4 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 45,
          }}
        >
          <div
            style={{
              width: 1400,
              height: 1400,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(142,123,255,0.62) 35%, ${BRAND.primary}00 72%)`,
              transform: `scale(${interpolate(burstProgress, [0, 1], [0.15, 2.2])})`,
              opacity: burstOpacity,
            }}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
