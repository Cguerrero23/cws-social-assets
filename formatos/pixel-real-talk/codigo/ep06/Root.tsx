import React from 'react';
import {Composition, Still} from 'remotion';
import {Ep05} from './Ep05';
import {Ep06} from './Ep06';
import tl6 from './timeline6.json';
import {CoverEp05} from './CoverEp05';
import {CoverEp06} from './CoverEp06';
import {Wg01} from './Wg01';
import {Wg02} from './Wg02';
import wg2 from './wg02.json';
import wg from './wg01.json';
import tl from './timeline.json';
export const Root: React.FC = () => (
  <>
    <Composition id="Ep05" component={Ep05} durationInFrames={tl.frames} fps={30} width={1080} height={1920} />
    <Composition id="Ep06" component={Ep06} durationInFrames={tl6.frames} fps={30} width={1080} height={1920} />
    <Composition id="Wg01" component={Wg01} durationInFrames={Math.round(wg.end*30)} fps={30} width={1080} height={1920} />
    <Composition id="Wg02" component={Wg02} durationInFrames={Math.round(wg2.end*30)} fps={30} width={1080} height={1920} />
    <Still id="CoverEp06" component={CoverEp06} width={1080} height={1920} />
    <Still id="CoverEp05" component={CoverEp05} width={1080} height={1920} />
  </>
);
