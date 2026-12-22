import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { SubtitleCue } from '../audioTimings';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface SubtitleBarProps {
  cues: SubtitleCue[];
  accentColor?: string;
}

/**
 * Subtitle dinamis gaya Instagram Reels dengan zona aman bawah (>= 350px)
 * agar tidak tertutup caption/audio bar bawaan Instagram.
 */
export const SubtitleBar: React.FC<SubtitleBarProps> = ({
  cues,
  accentColor = BRAND.primary,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCue = cues.find((c) => frame >= c.startFrame && frame <= c.endFrame + 8);
  if (!activeCue) return null;

  const localFrame = Math.max(0, frame - activeCue.startFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.7 },
  });

  const fadeOut = interpolate(
    frame,
    [activeCue.endFrame, activeCue.endFrame + 8],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const scale = interpolate(pop, [0, 1], [0.88, 1]);
  const translateY = interpolate(pop, [0, 1], [16, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left: REELS_SAFE.horizontal,
        right: REELS_SAFE.horizontal,
        bottom: REELS_SAFE.bottom,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          background: 'rgba(26, 32, 66, 0.92)',
          border: `3px solid ${accentColor}`,
          borderRadius: 28,
          padding: '20px 36px',
          maxWidth: 920,
          boxShadow: '0 18px 40px rgba(26, 32, 66, 0.28)',
          transform: `translateY(${translateY}px) scale(${scale})`,
          opacity: fadeOut,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 40,
            fontWeight: 800,
            lineHeight: 1.24,
            color: BRAND.white,
            textAlign: 'center',
            letterSpacing: -0.6,
          }}
        >
          {activeCue.text}
        </div>
      </div>
    </div>
  );
};
