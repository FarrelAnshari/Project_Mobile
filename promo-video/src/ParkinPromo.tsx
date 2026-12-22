import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { AVAILABLE_AUDIO, SFX_CUES, SFX_FILES } from './audioCues';
import { BgmTrack } from './components/BgmTrack';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Problems } from './scenes/Scene2Problems';
import { Scene3IntroParkin } from './scenes/Scene3IntroParkin';
import { Scene4FeatureDemo } from './scenes/Scene4FeatureDemo';
import { Scene5Closing } from './scenes/Scene5Closing';
import { SCENE_TIMINGS } from './timing';

/**
 * Komposisi utama video iklan Instagram Reels — PARKIN (1080×1920, 30fps).
 * Menggabungkan VO (1.0), BGM otomatis ducking (0.095 saat VO / 0.20 saat jeda),
 * dan SFX sinkron per frame (0.25–0.40) dengan safe-guard agar tidak pernah crash.
 */
export const ParkinPromo: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* Background Music dengan volume ducking otomatis */}
      <BgmTrack />

      {SCENE_TIMINGS.map((scene) => {
        const sceneSfx = SFX_CUES.filter((c) => c.sceneId === scene.id);
        const voAvailable = AVAILABLE_AUDIO.vo[scene.id];

        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={scene.durationInFrames}
            name={scene.id}
          >
            {/* VO Utama (volume 1.0) */}
            {voAvailable && (
              <Sequence from={scene.voDelayFrames} name={`vo-${scene.id}`}>
                <Audio src={staticFile(scene.voFile)} volume={1.0} />
              </Sequence>
            )}

            {/* SFX sinkron tepat pada beat animasi */}
            {sceneSfx.map((cue, idx) =>
              AVAILABLE_AUDIO.sfx[cue.sfx] ? (
                <Sequence
                  key={`${scene.id}-${cue.sfx}-${cue.frame}-${idx}`}
                  from={cue.frame}
                  durationInFrames={45}
                  name={`sfx-${cue.sfx}-${cue.frame}`}
                >
                  <Audio src={staticFile(SFX_FILES[cue.sfx])} volume={cue.volume} />
                </Sequence>
              ) : null
            )}

            {/* Visual Scene */}
            {scene.id === 'scene1' && <Scene1Hook scene={scene} />}
            {scene.id === 'scene2' && <Scene2Problems scene={scene} />}
            {scene.id === 'scene3' && <Scene3IntroParkin scene={scene} />}
            {scene.id === 'scene4' && <Scene4FeatureDemo scene={scene} />}
            {scene.id === 'scene5' && <Scene5Closing scene={scene} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
