import React from 'react';
import { Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BGM_CONFIG } from '../config/audioConfig';

/**
 * Memutar background music (public/bgm.mp3) pada volume rendah (-20 dB)
 * dengan fade-in dan fade-out otomatis. Tidak akan error saat bgm.mp3 belum tersedia.
 */
export const BgmTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  if (!BGM_CONFIG.enabled) {
    return null;
  }

  const volume = interpolate(
    frame,
    [0, BGM_CONFIG.fadeInFrames, Math.max(BGM_CONFIG.fadeInFrames + 1, durationInFrames - BGM_CONFIG.fadeOutFrames), durationInFrames],
    [0, BGM_CONFIG.volume, BGM_CONFIG.volume, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return <Audio src={staticFile(BGM_CONFIG.file)} volume={volume} loop />;
};
