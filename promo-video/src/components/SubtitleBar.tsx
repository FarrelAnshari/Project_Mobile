import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { SubtitleCue } from '../timing';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface SubtitleBarProps {
  cues: SubtitleCue[];
  accentColor?: string;
}

/**
 * Subtitle dinamis gaya Instagram Reels (potongan 2–4 kata per tampil):
 * - Zona aman Reels (bottom 350px, right 130px agar bebas tombol kanan IG)
 * - Pop-in ringan & active keyword highlight bersih (tanpa efek neon berlebih)
 */
export const SubtitleBar: React.FC<SubtitleBarProps> = ({
  cues,
  accentColor = '#A78BFA',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCue = cues.find((c) => frame >= c.startFrame && frame <= c.endFrame + 5);
  if (!activeCue) return null;

  const localFrame = Math.max(0, frame - activeCue.startFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 260, mass: 0.65 },
  });

  const fadeOut = interpolate(
    frame,
    [activeCue.endFrame, activeCue.endFrame + 5],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const scale = interpolate(pop, [0, 1], [0.92, 1]);
  const translateY = interpolate(pop, [0, 1], [12, 0]);
  const words = activeCue.text.split(' ');
  const hl = activeCue.highlight?.toLowerCase() || '';

  return (
    <div
      style={{
        position: 'absolute',
        left: REELS_SAFE.horizontal,
        right: REELS_SAFE.rightActionGutter,
        bottom: REELS_SAFE.bottom,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      <div
        style={{
          background: 'rgba(26, 32, 66, 0.90)',
          border: `2.5px solid rgba(255,255,255,0.16)`,
          borderRadius: 24,
          padding: '16px 28px',
          maxWidth: 860,
          boxShadow: '0 12px 28px rgba(26, 32, 66, 0.24)',
          transform: `translateY(${translateY}px) scale(${scale})`,
          opacity: fadeOut,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 42,
            fontWeight: 900,
            lineHeight: 1.2,
            color: BRAND.white,
            textAlign: 'center',
            letterSpacing: -0.6,
          }}
        >
          {words.map((word, idx) => {
            const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
            const isHighlighted = Boolean(hl) && clean.includes(hl.replace(/[^a-z0-9]/g, ''));
            return (
              <span
                key={`${idx}-${word}`}
                style={{
                  color: isHighlighted ? accentColor : BRAND.white,
                  display: 'inline-block',
                  marginRight: idx < words.length - 1 ? 10 : 0,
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
