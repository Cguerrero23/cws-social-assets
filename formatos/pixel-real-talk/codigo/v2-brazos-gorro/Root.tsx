import React from 'react';
import {Composition, Still} from 'remotion';
import {Ep05} from './Ep05';
import {CoverEp05} from './CoverEp05';
import tl from './timeline.json';
export const Root: React.FC = () => (
  <>
    <Composition id="Ep05" component={Ep05} durationInFrames={tl.frames} fps={30} width={1080} height={1920} />
    <Still id="CoverEp05" component={CoverEp05} width={1080} height={1920} />
  </>
);
