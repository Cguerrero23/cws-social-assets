import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import '@fontsource/archivo/800.css';
import '@fontsource/space-mono/700.css';

const NEON = '#E8FF00', BLACK = '#0a0a0a', WHITE = '#f2f2f0';
const ARCH = 'Archivo, sans-serif', MONO = '"Space Mono", monospace';

export const CoverEp06: React.FC = () => (
  <AbsoluteFill style={{background: BLACK, overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: 'translate(0px, 440px) scale(1.12)'}}>
      <Img src={staticFile('room.png')} style={{position: 'absolute'}} />
      <Img src={staticFile('laptop.png')} style={{position: 'absolute'}} />
      <Img src={staticFile('scr_term.png')} style={{position: 'absolute', left: 846, top: 801}} />
      <Img src={staticFile('body_open_wide.png')} style={{position: 'absolute'}} />
      <Img src={staticFile('arm_down.png')} style={{position: 'absolute'}} />
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 900, background: `linear-gradient(${BLACK} 0%, ${BLACK}ee 55%, transparent 100%)`}} />
    <div style={{position: 'absolute', top: 36, left: 36, background: NEON, color: BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 24, padding: '6px 12px'}}>SELF-HOSTING · EP06 · FINAL</div>
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center'}}>
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 34, color: NEON, letterSpacing: 2}}>&gt; pi-hole</div>
      <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 122, lineHeight: 0.95, color: WHITE, letterSpacing: -4, marginTop: 14, textShadow: '0 8px 0 #000'}}>ADIÓS</div>
      <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 122, lineHeight: 0.95, color: WHITE, letterSpacing: -4, textShadow: '0 8px 0 #000'}}>ANUNCIOS</div>
      <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 122, lineHeight: 0.95, color: NEON, letterSpacing: -4, fontSize: 104, textShadow: '0 8px 0 #000'}}>EN TODA LA CASA</div>
    </div>
    <div style={{position: 'absolute', left: 60, top: 1400, filter: 'drop-shadow(0 0 30px #ff4d5788)', textAlign: 'center'}}>
      <Img src={staticFile('sp_shield.png')} style={{width: 108 * 2.4, height: 99 * 2.4, imageRendering: 'pixelated'}} />
    </div>
    {[[640, 1380, '¡GANASTE!', -6], [700, 1560, 'OFERTA -90%', 5]].map(([x, y, txt, r]: any) => (
      <div key={txt} style={{position: 'absolute', left: x, top: y, width: 330, transform: `rotate(${r}deg)`, background: '#ffe600', border: '5px solid #000', boxShadow: '8px 8px 0 #000', fontFamily: MONO, fontWeight: 700}}>
        <div style={{background: '#000', color: WHITE, fontSize: 20, padding: '4px 10px'}}>ANUNCIO</div>
        <div style={{padding: 12, textAlign: 'center', fontFamily: ARCH, fontWeight: 800, fontSize: 40, color: '#000'}}>{txt}</div>
        <div style={{position: 'absolute', left: -20, right: -20, top: '45%', height: 14, background: '#ff3b3b', transform: 'rotate(-12deg)'}} />
      </div>
    ))}
    <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.10) 0 2px, transparent 2px 5px)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.6) 100%)'}} />
  </AbsoluteFill>
);
