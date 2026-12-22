import React from 'react';
import { Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AVAILABLE_AUDIO, BGM_DUCKING_WINDOWS, BGM_FILE } from '../audioCues';

const DUCK_VOL = 0.095;  // volume BGM saat VO berbicara aktif (0.08 - 0.12)
const OPEN_VOL = 0.20;   // volume BGM saat jeda transisi & outro (0.18 - 0.22)
const RAMP_FRAMES = 10;  // transisi ducking halus (~0.33 detik)

/**
 * Background Music dengan:
 * - Safe guard (tidak crash jika bgm.mp3 belum ada)
 * - Fade in di awal & fade out di akhir
 * - Volume ducking otomatis mengikuti BGM_DUCKING_WINDOWS saat VO aktif
 */
export const BgmTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  if (!AVAILABLE_AUDIO.bgm) {
    return null;
  }

  // Hitung faktor ducking (0 = open, 1 = ducked) dengan transisi ramp halus
  let duckFactor = 0;
  for (const w of BGM_DUCKING_WINDOWS) {
    if (frame >= w.startFrame && frame <= w.endFrame) {
      duckFactor = 1;
      break;
    }
    if (frame >= w.startFrame - RAMP_FRAMES && frame < w.startFrame) {
      const f = (frame - (w.startFrame - RAMP_FRAMES)) / RAMP_FRAMES;
      duckFactor = Math.max(duckFactor, f);
    } else if (frame > w.endFrame && frame <= w.endFrame + RAMP_FRAMES) {
      const f = 1 - (frame - w.endFrame) / RAMP_FRAMES;
      duckFactor = Math.max(duckFactor, f);
    }
  }

  const baseVolume = OPEN_VOL - (OPEN_VOL - DUCK_VOL) * duckFactor;
  const fade = interpolate(
    frame,
    [0, 28, Math.max(30, durationInFrames - 48), durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return <Audio src={staticFile(BGM_FILE)} volume={baseVolume * fade} loop />;
};
