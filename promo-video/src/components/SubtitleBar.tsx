import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { SubtitleCue } from '../audioTimings';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface SubtitleBarProps {
  cues: SubtitleCue[];
  accentColor?: string;
}

/**
 * Subtitle karaoke progresif HD 60fps dengan glass pill, specular hairline rim,
 * dan sorotan kata aktif yang lembut.
 */
export const SubtitleBar: React.FC<SubtitleBarProps> = ({
  cues,
  accentColor = BRAND.gold,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tailFrames = Math.max(6, Math.round(fps * 0.25));
  const activeCue = cues.find((c) => frame >= c.startFrame && frame <= c.endFrame + tailFrames);
  if (!activeCue) return null;

  const localFrame = Math.max(0, frame - activeCue.startFrame);
  const cueSpan = Math.max(1, activeCue.endFrame - activeCue.startFrame);
  const progress = Math.min(1, Math.max(0, localFrame / cueSpan));

  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 240, mass: 0.65 },
  });

  const fadeOut = interpolate(
    frame,
    [activeCue.endFrame, activeCue.endFrame + tailFrames],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.quad),
    }
  );

  const scale = interpolate(pop, [0, 1], [0.93, 1]);
  const translateY = interpolate(pop, [0, 1], [14, 0]);

  const words = activeCue.text.split(' ').filter(Boolean);
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor(progress * words.length * 1.04)
  );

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
          background: 'linear-gradient(180deg, rgba(28, 34, 70, 0.94) 0%, rgba(16, 20, 46, 0.96) 100%)',
          border: `2.5px solid ${accentColor}`,
          borderRadius: 28,
          padding: '16px 34px',
          maxWidth: 940,
          boxShadow: '0 18px 42px rgba(12, 16, 40, 0.38), inset 0 1.5px 0 rgba(255,255,255,0.18)',
          transform: `translateY(${translateY}px) scale(${scale})`,
          opacity: fadeOut,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 38,
            fontWeight: 800,
            lineHeight: 1.24,
            textAlign: 'center',
            letterSpacing: -0.5,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            columnGap: 13,
            rowGap: 4,
          }}
        >
          {words.map((word, idx) => {
            const isCurrent = idx === activeWordIdx;
            const isPast = idx < activeWordIdx;
            return (
              <span
                key={`${activeCue.startFrame}-${idx}`}
                style={{
                  color: isCurrent
                    ? BRAND.gold
                    : isPast
                      ? BRAND.white
                      : 'rgba(255, 255, 255, 0.72)',
                  transform: isCurrent ? 'scale(1.05)' : 'scale(1)',
                  display: 'inline-block',
                  textShadow: isCurrent ? '0 0 18px rgba(251, 191, 36, 0.42)' : 'none',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
