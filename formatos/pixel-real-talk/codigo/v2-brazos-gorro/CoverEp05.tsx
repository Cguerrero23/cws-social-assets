import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import '@fontsource/archivo/800.css';
import '@fontsource/space-mono/700.css';

const NEON = '#E8FF00', BLACK = '#0a0a0a', WHITE = '#f2f2f0';
const ARCH = 'Archivo, sans-serif', MONO = '"Space Mono", monospace';

export const CoverEp05: React.FC = () => (
  <AbsoluteFill style={{background: BLACK, overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: 'translate(0px, 440px) scale(1.12)'}}>
      <Img src={staticFile('room.png')} style={{position: 'absolute'}} />
      <Img src={staticFile('laptop.png')} style={{position: 'absolute'}} />
      <Img src={staticFile('scr_vault.png')} style={{position: 'absolute', left: 846, top: 801}} />
      <Img src={staticFile('body_open_wide.png')} style={{position: 'absolute'}} />
      <Img src={staticFile('arm_down.png')} style={{position: 'absolute'}} />
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 900, background: `linear-gradient(${BLACK} 0%, ${BLACK}ee 55%, transparent 100%)`}} />
    <div style={{position: 'absolute', top: 36, left: 36, background: NEON, color: BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 24, padding: '6px 12px'}}>SELF-HOSTING · EP05</div>
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center'}}>
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 34, color: NEON, letterSpacing: 2}}>&gt; vaultwarden</div>
      <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 122, lineHeight: 0.95, color: WHITE, letterSpacing: -4, marginTop: 14, textShadow: '0 8px 0 #000'}}>MIS</div>
      <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 122, lineHeight: 0.95, color: WHITE, letterSpacing: -4, textShadow: '0 8px 0 #000'}}>CONTRASEÑAS</div>
      <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 122, lineHeight: 0.95, color: NEON, letterSpacing: -4, textShadow: '0 8px 0 #000'}}>EN MI CASA</div>
    </div>
    <div style={{position: 'absolute', left: 50, top: 1430, filter: 'drop-shadow(0 0 30px #E8FF0088)'}}>
      <Img src={staticFile('sp_chest.png')} style={{width: 144 * 2.1, height: 108 * 2.1, imageRendering: 'pixelated'}} />
    </div>
    <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.10) 0 2px, transparent 2px 5px)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.6) 100%)'}} />
  </AbsoluteFill>
);
