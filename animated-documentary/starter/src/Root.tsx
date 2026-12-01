import React from "react";
import { Composition } from "remotion";
import { Demo, DEMO_TOTAL } from "./demo/Demo";
import { Episode, EPISODE_TOTAL } from "./episode/Episode";
import { BloxDemo, BLOX_TOTAL } from "./blox/BloxDemo";
export const Root: React.FC = () => (
  <>
    <Composition id="Demo" component={Demo} durationInFrames={DEMO_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="Episode" component={Episode} durationInFrames={EPISODE_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="BloxDemo" component={BloxDemo} durationInFrames={BLOX_TOTAL} fps={30} width={1920} height={1080} />
  </>
);
