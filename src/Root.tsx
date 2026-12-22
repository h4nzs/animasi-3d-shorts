import React from 'react';
import { Composition } from 'remotion';
import { DEMO_OFFICE_SHOTS, getDemoDuration } from './episodes/demoOffice';
import { EP01, getEpisodeDuration } from './episodes/ep01';
import { OfficeDemoScene } from './scenes/OfficeDemoScene';
import { ShortScene } from './scenes/ShortScene';

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
      <Composition
        id="OfficeDemo"
        component={OfficeDemoScene}
        durationInFrames={getDemoDuration(DEMO_OFFICE_SHOTS)}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
