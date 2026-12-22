import React from 'react';
import { Composition } from 'remotion';
import { EP01, getEpisodeDuration } from './episodes/ep01';
import { ShortScene } from './scenes/ShortScene';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ShortScene"
      component={ShortScene}
      defaultProps={{ episode: EP01 }}
      durationInFrames={getEpisodeDuration(EP01)}
      fps={EP01.fps}
      width={1080}
      height={1920}
      calculateMetadata={({ props }) => ({
        durationInFrames: getEpisodeDuration(props.episode),
        fps: props.episode.fps,
      })}
    />
  );
};
