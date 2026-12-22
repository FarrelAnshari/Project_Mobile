import React from 'react';
import { Composition } from 'remotion';
import { ParkinPromo } from './ParkinPromo';
import { FPS, TOTAL_DURATION_FRAMES, VIDEO_HEIGHT, VIDEO_WIDTH } from './timing';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ParkinPromo"
      component={ParkinPromo}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};
