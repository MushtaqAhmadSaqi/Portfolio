import React from 'react';
import { Composition } from 'remotion';
import { ShowreelComposition } from './ShowreelComposition';
import { SHOWREEL_THEME } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="DeveloperShowreel"
      component={ShowreelComposition}
      durationInFrames={SHOWREEL_THEME.durationInFrames}
      fps={SHOWREEL_THEME.fps}
      width={SHOWREEL_THEME.width}
      height={SHOWREEL_THEME.height}
    />
  );
};
