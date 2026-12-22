import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { SCENE_TIMINGS } from './audioTimings';
import { BgmTrack } from './components/BgmTrack';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Problems } from './scenes/Scene2Problems';
import { Scene3IntroParkin } from './scenes/Scene3IntroParkin';
import { Scene4FeatureDemo } from './scenes/Scene4FeatureDemo';
import { Scene5Closing } from './scenes/Scene5Closing';

/**
 * Komposisi utama video iklan vertikal Instagram Reels — Parkin (1080×1920, 30fps).
 * Setiap scene disinkronkan secara presisi mengikuti panjang audio VO dari src/audioTimings.ts.
 */
export const ParkinPromo: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* Background music slot (-20 dB) — aktif otomatis saat public/bgm.mp3 tersedia */}
      <BgmTrack />

      {SCENE_TIMINGS.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
          name={scene.id}
        >
          {/* Audio Voiceover per scene */}
          <Sequence from={scene.audioDelayFrames}>
            <Audio src={staticFile(scene.audioFile)} volume={1} />
          </Sequence>

          {/* Visual scene */}
          {scene.id === 'scene1' && <Scene1Hook subtitles={scene.subtitles} />}
          {scene.id === 'scene2' && <Scene2Problems subtitles={scene.subtitles} />}
          {scene.id === 'scene3' && <Scene3IntroParkin subtitles={scene.subtitles} />}
          {scene.id === 'scene4' && (
            <Scene4FeatureDemo
              subtitles={scene.subtitles}
              durationInFrames={scene.durationInFrames}
            />
          )}
          {scene.id === 'scene5' && <Scene5Closing subtitles={scene.subtitles} />}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
