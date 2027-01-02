import React from 'react';
import { Composition } from 'remotion';
import type { CharacterId } from './assets/characters';
import { DEMO_OFFICE_SHOTS, getDemoDuration } from './episodes/demoOffice';
import { EP01, getEpisodeDuration } from './episodes/ep01';
import { EP02_DURATION, EP02Scene } from './scenes/EP02Scene';
import { EP03_DURATION, EP03Scene } from './scenes/EP03Scene';
import { EP04_DURATION, EP04Scene } from './scenes/EP04Scene';
import { EP05_DURATION, EP05Scene } from './scenes/EP05Scene';
import { Clip01Scene, CLIP01_DURATION } from './scenes/Clip01Scene';
import { Clip01LootScene, CLIP01LOOT_DURATION } from './scenes/Clip01LootScene';
import { Clip02Scene, CLIP02_DURATION } from './scenes/Clip02Scene';
import { ExperimentLabScene, type LabProps } from './scenes/ExperimentLabScene';
import { HeadshotScene, type HeadshotProps } from './scenes/HeadshotScene';
import { FaceLabScene, type FaceLabProps } from './scenes/FaceLabScene';
import { LabActScene, LAB_ACT_DURATION } from './scenes/LabActScene';
import { LabActionScene, LAB_ACTION_DURATION } from './scenes/LabActionScene';
import { LabPS2Scene, LAB_PS2_DURATION } from './scenes/LabPS2Scene';
import { LabReelScene, LAB_REEL_DURATION } from './scenes/LabReelScene';
import { LabUrbanScene, LAB_URBAN_DURATION } from './scenes/LabUrbanScene';
import { LabVibesScene, LAB_VIBES_DURATION } from './scenes/LabVibesScene';
import { BrandAssetScene, type BrandAssetProps } from './scenes/BrandAssets';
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
        id="EP05"
        component={EP05Scene}
        durationInFrames={EP05_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EP04"
        component={EP04Scene}
        durationInFrames={EP04_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EP03"
        component={EP03Scene}
        durationInFrames={EP03_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EP02"
        component={EP02Scene}
        durationInFrames={EP02_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OfficeDemo"
        component={OfficeDemoScene}
        durationInFrames={getDemoDuration(DEMO_OFFICE_SHOTS)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Clip01"
        component={Clip01Scene}
        durationInFrames={CLIP01_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Clip01Loot"
        component={Clip01LootScene}
        durationInFrames={CLIP01LOOT_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Clip02"
        component={Clip02Scene}
        durationInFrames={CLIP02_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EnvLab"
        component={ExperimentLabScene}
        defaultProps={{ kind: 'env', variant: 'cozyRoom', characterId: 'char2', pose: 'shy' } satisfies LabProps}
        durationInFrames={45}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PropLab"
        component={ExperimentLabScene}
        defaultProps={{ kind: 'prop', variant: 'small', characterId: 'char2', pose: 'idle' } satisfies LabProps}
        durationInFrames={45}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="PoseLab"
        component={ExperimentLabScene}
        defaultProps={{ kind: 'pose', variant: '', characterId: 'char4', pose: 'slump' } satisfies LabProps}
        durationInFrames={45}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LabReel"
        component={LabReelScene}
        durationInFrames={LAB_REEL_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LabAct"
        component={LabActScene}
        durationInFrames={LAB_ACT_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LabPS2"
        component={LabPS2Scene}
        durationInFrames={LAB_PS2_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LabUrban"
        component={LabUrbanScene}
        durationInFrames={LAB_URBAN_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LabAction"
        component={LabActionScene}
        durationInFrames={LAB_ACTION_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LabVibes"
        component={LabVibesScene}
        durationInFrames={LAB_VIBES_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Headshot"
        component={HeadshotScene}
        defaultProps={{ characterId: 'char1' as CharacterId } satisfies HeadshotProps}
        durationInFrames={30}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="FaceLab"
        component={FaceLabScene}
        defaultProps={{ characterId: 'char1' as CharacterId } satisfies FaceLabProps}
        durationInFrames={30}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BannerYT"
        component={BrandAssetScene}
        defaultProps={{ variant: 'bannerYT' } satisfies BrandAssetProps}
        durationInFrames={1}
        fps={30}
        width={2560}
        height={1440}
      />
      <Composition
        id="BannerFB"
        component={BrandAssetScene}
        defaultProps={{ variant: 'bannerFB' } satisfies BrandAssetProps}
        durationInFrames={1}
        fps={30}
        width={1640}
        height={624}
      />
      <Composition
        id="Avatar"
        component={BrandAssetScene}
        defaultProps={{ variant: 'avatar' } satisfies BrandAssetProps}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1080}
      />
    </>
  );
};
