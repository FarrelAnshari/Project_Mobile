/**
 * AUTO-GENERATED oleh scripts/generate_audio.py
 * Berisi daftar cue SFX per frame, window ducking BGM, dan status file audio.
 */

export type SfxKey = 'whoosh' | 'pop' | 'tick' | 'chime' | 'click' | 'ding';

export interface SfxCue {
  sceneId: 'scene1' | 'scene2' | 'scene3' | 'scene4' | 'scene5';
  sfx: SfxKey;
  frame: number; // relatif terhadap awal scene
  volume: number;
}

export interface DuckWindow {
  startFrame: number; // global frame
  endFrame: number;   // global frame
}

export const SFX_FILES: Record<SfxKey, string> = {
  whoosh: 'audio/whoosh.mp3',
  pop: 'audio/pop.mp3',
  tick: 'audio/tick.mp3',
  chime: 'audio/chime.mp3',
  click: 'audio/click.mp3',
  ding: 'audio/ding.mp3',
};

export const BGM_FILE = 'audio/bgm.mp3';

export const BGM_DUCKING_WINDOWS: DuckWindow[] = [
  {
    "startFrame": 8,
    "endFrame": 326
  },
  {
    "startFrame": 346,
    "endFrame": 715
  },
  {
    "startFrame": 738,
    "endFrame": 1039
  },
  {
    "startFrame": 1060,
    "endFrame": 1442
  },
  {
    "startFrame": 1462,
    "endFrame": 1733
  }
];

export const SFX_CUES: SfxCue[] = [
  {
    "sceneId": "scene1",
    "sfx": "whoosh",
    "frame": 0,
    "volume": 0.36
  },
  {
    "sceneId": "scene1",
    "sfx": "pop",
    "frame": 178,
    "volume": 0.32
  },
  {
    "sceneId": "scene2",
    "sfx": "whoosh",
    "frame": 0,
    "volume": 0.34
  },
  {
    "sceneId": "scene2",
    "sfx": "pop",
    "frame": 74,
    "volume": 0.3
  },
  {
    "sceneId": "scene2",
    "sfx": "pop",
    "frame": 189,
    "volume": 0.3
  },
  {
    "sceneId": "scene2",
    "sfx": "pop",
    "frame": 244,
    "volume": 0.3
  },
  {
    "sceneId": "scene2",
    "sfx": "tick",
    "frame": 42,
    "volume": 0.25
  },
  {
    "sceneId": "scene2",
    "sfx": "tick",
    "frame": 76,
    "volume": 0.25
  },
  {
    "sceneId": "scene2",
    "sfx": "tick",
    "frame": 110,
    "volume": 0.25
  },
  {
    "sceneId": "scene2",
    "sfx": "tick",
    "frame": 144,
    "volume": 0.25
  },
  {
    "sceneId": "scene2",
    "sfx": "tick",
    "frame": 178,
    "volume": 0.25
  },
  {
    "sceneId": "scene2",
    "sfx": "tick",
    "frame": 212,
    "volume": 0.25
  },
  {
    "sceneId": "scene2",
    "sfx": "tick",
    "frame": 246,
    "volume": 0.25
  },
  {
    "sceneId": "scene2",
    "sfx": "tick",
    "frame": 280,
    "volume": 0.25
  },
  {
    "sceneId": "scene3",
    "sfx": "whoosh",
    "frame": 78,
    "volume": 0.38
  },
  {
    "sceneId": "scene3",
    "sfx": "chime",
    "frame": 84,
    "volume": 0.4
  },
  {
    "sceneId": "scene4",
    "sfx": "whoosh",
    "frame": 0,
    "volume": 0.34
  },
  {
    "sceneId": "scene4",
    "sfx": "click",
    "frame": 49,
    "volume": 0.36
  },
  {
    "sceneId": "scene4",
    "sfx": "pop",
    "frame": 195,
    "volume": 0.28
  },
  {
    "sceneId": "scene4",
    "sfx": "pop",
    "frame": 269,
    "volume": 0.28
  },
  {
    "sceneId": "scene4",
    "sfx": "click",
    "frame": 287,
    "volume": 0.34
  },
  {
    "sceneId": "scene4",
    "sfx": "pop",
    "frame": 311,
    "volume": 0.28
  },
  {
    "sceneId": "scene4",
    "sfx": "click",
    "frame": 339,
    "volume": 0.4
  },
  {
    "sceneId": "scene5",
    "sfx": "whoosh",
    "frame": 0,
    "volume": 0.34
  },
  {
    "sceneId": "scene5",
    "sfx": "ding",
    "frame": 112,
    "volume": 0.38
  }
];

export const AVAILABLE_AUDIO = {
  "vo": {
    "scene1": true,
    "scene2": true,
    "scene3": true,
    "scene4": true,
    "scene5": true
  },
  "sfx": {
    "whoosh": true,
    "pop": true,
    "tick": true,
    "chime": true,
    "click": true,
    "ding": true
  },
  "bgm": true
} as const;
