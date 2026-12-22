import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../theme';

interface TapCursorProps {
  x: number;
  y: number;
  tapFrame: number;
  enterOffsetX?: number;
  enterOffsetY?: number;
  color?: string;
}

/**
 * Kursor sentuh HD vektor berbasis waktu (fps-normalized) sehingga meluncur
 * halus seperti sutra di 60fps dengan tekan + ripple ganda.
 */
export const TapCursor: React.FC<TapCursorProps> = ({
  x,
  y,
  tapFrame,
  enterOffsetX = 95,
  enterOffsetY = 120,
  color = BRAND.primary,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const glideFrames = Math.round(fps * 0.48);
  const pressHalf = Math.max(2, Math.round(fps * 0.08));
  const rippleFrames = Math.round(fps * 0.65);
  const fadeOutFrames = Math.round(fps * 0.75);

  const startFrame = tapFrame - glideFrames;
  const endFrame = tapFrame + fadeOutFrames;
  if (frame < startFrame || frame > endFrame) return null;

  const glide = interpolate(frame, [startFrame, tapFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const fadeIn = interpolate(frame, [startFrame, startFrame + Math.round(fps * 0.16)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [tapFrame + Math.round(fps * 0.36), endFrame], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const opacity = Math.min(fadeIn, fadeOut);

  const pressScale = interpolate(
    frame,
    [tapFrame - pressHalf, tapFrame + pressHalf, tapFrame + pressHalf * 3],
    [1, 0.82, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) }
  );

  const rippleProgress = interpolate(frame, [tapFrame, tapFrame + rippleFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const showRipple = frame >= tapFrame && frame <= tapFrame + rippleFrames;

  const curX = x + interpolate(glide, [0, 1], [enterOffsetX, 0]);
  const curY = y + interpolate(glide, [0, 1], [enterOffsetY, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 42,
      }}
    >
      {showRipple && (
        <>
          <div
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 88,
              height: 88,
              marginLeft: -44,
              marginTop: -44,
              borderRadius: '50%',
              border: `4.5px solid ${color}`,
              background: `${color}28`,
              transform: `scale(${interpolate(rippleProgress, [0, 1], [0.25, 1.55])})`,
              opacity: interpolate(rippleProgress, [0, 0.55, 1], [0.95, 0.42, 0]),
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 56,
              height: 56,
              marginLeft: -28,
              marginTop: -28,
              borderRadius: '50%',
              border: `2.5px solid ${BRAND.white}`,
              transform: `scale(${interpolate(rippleProgress, [0, 1], [0.2, 1.85])})`,
              opacity: interpolate(rippleProgress, [0, 0.45, 1], [0.85, 0.28, 0]),
            }}
          />
        </>
      )}

      <div
        style={{
          position: 'absolute',
          left: curX,
          top: curY,
          marginLeft: -12,
          marginTop: -6,
          opacity,
          transform: `scale(${pressScale}) rotate(-12deg)`,
          transformOrigin: '12px 6px',
          filter: 'drop-shadow(0 10px 18px rgba(26, 32, 66, 0.34))',
        }}
      >
        <svg width="64" height="72" viewBox="0 0 64 72" fill="none" shapeRendering="geometricPrecision">
          <path
            d="M14 4 L14 46 L25 36 L34 55 L44 50 L35 32 L51 32 Z"
            fill={BRAND.white}
            stroke={BRAND.navy}
            strokeWidth="4.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx="14" cy="4" r="4" fill={color} />
        </svg>
      </div>
    </div>
  );
};
