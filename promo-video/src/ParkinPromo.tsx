import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { FPS, SCENE_TIMINGS, type SceneTiming } from './audioTimings';
import { BgmTrack } from './components/BgmTrack';
import { SceneTransition } from './components/SceneTransition';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Problems } from './scenes/Scene2Problems';
import { Scene3IntroParkin } from './scenes/Scene3IntroParkin';
import { Scene4FeatureDemo } from './scenes/Scene4FeatureDemo';
import { Scene5Closing } from './scenes/Scene5Closing';

const sec = (s: number) => Math.round(FPS * s);

const Sfx: React.FC<{ file: string; from: number; volume: number }> = ({ file, from, volume }) => (
  <Sequence from={Math.max(0, Math.round(from))}>
    <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

const SceneSfx: React.FC<{ scene: SceneTiming }> = ({ scene }) => {
  const b = scene.beatFrames;
  switch (scene.id) {
    case 'scene1':
      return (
        <>
          <Sfx file="ding.mp3" from={sec(0.2)} volume={0.28} />
          <Sfx file="pop.mp3" from={Math.max(sec(1.4), (b[1] ?? sec(5.2)) - sec(0.4))} volume={0.3} />
        </>
      );
    case 'scene2':
      return (
        <>
          <Sfx file="whoosh.mp3" from={0} volume={0.22} />
          <Sfx file="alert.mp3" from={(b[0] ?? sec(0.26)) + sec(0.4)} volume={0.22} />
          <Sfx file="alert.mp3" from={(b[1] ?? sec(2.1)) + sec(0.25)} volume={0.22} />
          <Sfx file="alert.mp3" from={(b[2] ?? sec(4.2)) + sec(0.25)} volume={0.22} />
          <Sfx file="whoosh.mp3" from={b[3] ?? Math.floor(scene.durationInFrames * 0.54)} volume={0.24} />
        </>
      );
    case 'scene3':
      return (
        <>
          <Sfx file="whoosh.mp3" from={0} volume={0.24} />
          <Sfx file="success.mp3" from={sec(0.32)} volume={0.26} />
          <Sfx file="pop.mp3" from={Math.max(sec(0.7), (b[1] ?? sec(2.2)) - sec(0.26))} volume={0.25} />
        </>
      );
    case 'scene4': {
      const mapStart = b[2] ?? Math.floor(scene.durationInFrames * 0.3);
      const predStart = b[4] ?? Math.floor(scene.durationInFrames * 0.58);
      const qrStart = b[5] ?? Math.floor(scene.durationInFrames * 0.78);
      return (
        <>
          <Sfx file="whoosh.mp3" from={0} volume={0.22} />
          <Sfx file="pop.mp3" from={sec(0.8)} volume={0.24} />
          <Sfx file="whoosh.mp3" from={mapStart} volume={0.18} />
          <Sfx file="pop.mp3" from={mapStart + sec(0.8)} volume={0.24} />
          <Sfx file="whoosh.mp3" from={predStart} volume={0.18} />
          <Sfx file="pop.mp3" from={predStart + sec(0.8)} volume={0.24} />
          <Sfx file="whoosh.mp3" from={qrStart} volume={0.18} />
          <Sfx file="beep.mp3" from={qrStart + sec(0.55)} volume={0.28} />
          <Sfx file="success.mp3" from={qrStart + sec(0.8)} volume={0.28} />
        </>
      );
    }
    case 'scene5': {
      const ctaTap = Math.max(sec(1.6), (b[2] ?? sec(6.0)) + sec(0.2));
      return (
        <>
          <Sfx file="whoosh.mp3" from={0} volume={0.22} />
          <Sfx file="pop.mp3" from={ctaTap} volume={0.28} />
          <Sfx file="success.mp3" from={ctaTap + sec(0.25)} volume={0.25} />
        </>
      );
    }
    default:
      return null;
  }
};

/**
 * Komposisi utama video iklan vertikal Instagram Reels — Parkin (1080×1920, 60 FPS HD).
 */
export const ParkinPromo: React.FC = () => {
  return (
    <AbsoluteFill>
      <BgmTrack />

      {SCENE_TIMINGS.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
          name={scene.id}
        >
          <Sequence from={scene.audioDelayFrames}>
            <Audio src={staticFile(scene.audioFile)} volume={1} />
          </Sequence>

          <SceneSfx scene={scene} />

          <SceneTransition
            durationInFrames={scene.durationInFrames}
            isFirst={scene.id === 'scene1'}
            isLast={scene.id === 'scene5'}
            variant={scene.id === 'scene3' ? 'solutionBurst' : 'default'}
          >
            {scene.id === 'scene1' && (
              <Scene1Hook subtitles={scene.subtitles} beatFrames={scene.beatFrames} />
            )}
            {scene.id === 'scene2' && (
              <Scene2Problems
                subtitles={scene.subtitles}
                beatFrames={scene.beatFrames}
                durationInFrames={scene.durationInFrames}
              />
            )}
            {scene.id === 'scene3' && (
              <Scene3IntroParkin subtitles={scene.subtitles} beatFrames={scene.beatFrames} />
            )}
            {scene.id === 'scene4' && (
              <Scene4FeatureDemo
                subtitles={scene.subtitles}
                beatFrames={scene.beatFrames}
                durationInFrames={scene.durationInFrames}
              />
            )}
            {scene.id === 'scene5' && (
              <Scene5Closing subtitles={scene.subtitles} beatFrames={scene.beatFrames} />
            )}
          </SceneTransition>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
