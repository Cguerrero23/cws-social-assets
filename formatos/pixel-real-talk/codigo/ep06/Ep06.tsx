import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, spring, interpolate, Easing} from 'remotion';
import '@fontsource/archivo/800.css';
import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';
import tl from './timeline6.json';
import stats from './stats6.json';

const FPS = 30;
const NEON = '#E8FF00', BLACK = '#0a0a0a', WHITE = '#f2f2f0', RED = '#ff3b3b', BW = '#175ddc', BWL = '#4f8cff', GREEN = '#3bff7a', PH = '#96060c', PHL = '#ff4d57';
const ARCH = 'Archivo, sans-serif', MONO = '"Space Mono", monospace';
const T: Record<string, {start: number; end: number}> = Object.fromEntries(tl.timeline.map((e: any) => [e.id, e]));
const s = (id: string, off = 0) => Math.round((T[id].start + off) * FPS);
const e = (id: string, off = 0) => Math.round((T[id].end + off) * FPS);
const F = (x: number) => Math.round(x * FPS);
const END = tl.frames;
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const ENDCARD = e('seg23', 0.4);
// ---------- camera ----------
type Cam = [number, number, number];
const camTo = (px: number, py: number, sc: number): Cam => {
  let tx = -sc * (px - 540), ty = -sc * (py - 960);
  const mx = 540 * sc - 540, my = 960 * sc - 960;
  tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
  return [tx, ty, sc];
};
const PANEL = (ty = 600): Cam => [0, ty, 1];
const moves: {at: number; to: Cam; dur?: number}[] = [
  {at: 0, to: camTo(540, 720, 1.2)},
  {at: s('seg1', -0.1), to: PANEL(520)},
  {at: s('seg3', -0.12), to: PANEL(980)},
  {at: s('seg6', -0.12), to: PANEL(760)},
  {at: s('seg8', -0.12), to: PANEL(1000)},
  {at: s('seg10', -0.12), to: PANEL(920)},
  {at: s('seg12', -0.12), to: PANEL(1000)},
  {at: s('seg16', -0.12), to: PANEL(560)},
  {at: s('seg18', -0.1), to: camTo(540, 740, 1.3)},
  {at: s('seg19', -0.12), to: PANEL(820)},
  {at: s('teleo', -0.1), to: camTo(540, 720, 1.42), dur: 30},
];
const camAt = (f: number): Cam => {
  let cur: Cam = moves[0].to;
  for (let i = 1; i < moves.length; i++) {
    const m = moves[i];
    if (f < m.at) break;
    const d = m.dur ?? 11;
    const p = interpolate(f, [m.at, m.at + d], [0, 1], {...clamp, easing: ease});
    cur = [0, 1, 2].map((k) => cur[k] + (m.to[k] - cur[k]) * p) as Cam;
  }
  return cur;
};
const shakeAt = (f: number, hits: [number, number, number][]) => {
  let x = 0, y = 0;
  for (const [at, amp, dur] of hits) {
    if (f >= at && f < at + dur) { const k = 1 - (f - at) / dur; x += Math.sin(f * 2.7) * amp * k; y += Math.cos(f * 3.3) * amp * k; }
  }
  return [x, y];
};

// ---------- components ----------
const Mask: React.FC<{lines: React.ReactNode[]; at: number; out?: number; size: number; top: number; color?: string; font?: string; stagger?: number; colors?: string[]; ls?: number}> = ({lines, at, out, size, top, color = WHITE, font = ARCH, stagger = 6, colors, ls = -2}) => {
  const f = useCurrentFrame();
  if (f < at - 1 || (out !== undefined && f > out + 12)) return null;
  return (
    <div style={{position: 'absolute', top, left: 40, right: 40, textAlign: 'center'}}>
      {lines.map((l, i) => {
        const p = spring({frame: f - at - i * stagger, fps: FPS, config: {damping: 18, stiffness: 160, mass: 0.7}});
        const q = out !== undefined ? interpolate(f, [out + i * 2, out + 9 + i * 2], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)}) : 0;
        return (
          <div key={i} style={{overflow: 'hidden', lineHeight: 0.98, paddingBottom: size * 0.06}}>
            <div style={{transform: `translateY(${(1 - p) * 115 - q * 115}%)`, fontFamily: font, fontWeight: font === ARCH ? 800 : 700, fontSize: size, color: colors?.[i] ?? color, letterSpacing: ls, textTransform: 'uppercase', textShadow: '0 6px 0 rgba(0,0,0,.55)'}}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};

const Win: React.FC<{at: number; out: number; x: number; y: number; w: number; h: number; title: string; children: React.ReactNode; accent?: string}> = ({at, out, x, y, w, h, title, children, accent = NEON}) => {
  const f = useCurrentFrame();
  if (f < at - 1 || f > out + 14) return null;
  const p = spring({frame: f - at, fps: FPS, config: {damping: 16, stiffness: 150, mass: 0.8}});
  const q = interpolate(f, [out, out + 12], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const ty = (1 - p) * -(y + h + 80) - q * (y + h + 80);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `translateY(${ty}px)`, background: '#0d0d0f', border: `5px solid ${accent}`, boxShadow: `10px 10px 0 ${accent}55, 0 30px 60px rgba(0,0,0,.6)`, overflow: 'hidden'}}>
      <div style={{height: 52, background: accent, color: accent === BW ? WHITE : BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 26, display: 'flex', alignItems: 'center', padding: '0 18px', justifyContent: 'space-between'}}>
        <span>{title}</span><span style={{letterSpacing: 6}}>_ □ ×</span>
      </div>
      <div style={{position: 'absolute', top: 52, left: 0, right: 0, bottom: 0, overflow: 'hidden'}}>{children}</div>
    </div>
  );
};

const Chip: React.FC<{at: number; out?: number; text: string; bg?: string; fg?: string; size?: number}> = ({at, out, text, bg = NEON, fg = BLACK, size = 34}) => {
  const f = useCurrentFrame();
  const p = spring({frame: f - at, fps: FPS, config: {damping: 14, stiffness: 180}});
  const q = out !== undefined ? interpolate(f, [out, out + 8], [0, 1], clamp) : 0;
  const vis = f >= at ? p * (1 - q) : 0;
  return (
    <div style={{maxWidth: vis * 900, flexShrink: 0, overflow: 'hidden', display: 'inline-block', marginRight: vis > 0.02 ? 14 : 0, marginBottom: 12, verticalAlign: 'top'}}>
      <div style={{whiteSpace: 'nowrap', background: bg, color: fg, fontFamily: MONO, fontWeight: 700, fontSize: size, padding: '10px 18px', transform: `scale(${0.6 + 0.4 * vis})`, transformOrigin: 'left center'}}>{text}</div>
    </div>
  );
};

const Pop: React.FC<{at: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; from?: number}> = ({at, out, children, style, from = 0}) => {
  const f = useCurrentFrame();
  if (f < at || (out !== undefined && f > out + 10)) return null;
  const p = spring({frame: f - at, fps: FPS, config: {damping: 11, stiffness: 200}});
  const q = out !== undefined ? interpolate(f, [out, out + 8], [0, 1], clamp) : 0;
  return <div style={{position: 'absolute', ...style, transform: `scale(${(from + (1 - from) * p) * (1 - q)})`, opacity: Math.min(1, p * 2) * (1 - q)}}>{children}</div>;
};

const Flash: React.FC<{at: number; color?: string; dur?: number; max?: number}> = ({at, color = WHITE, dur = 7, max = 0.8}) => {
  const f = useCurrentFrame();
  if (f < at || f > at + dur) return null;
  return <AbsoluteFill style={{background: color, opacity: interpolate(f, [at, at + dur], [max, 0])}} />;
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width="1080" height="1920" style={{position: 'absolute', opacity: 0.09, mixBlendMode: 'overlay'}}>
        <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 12} /></filter>
        <rect width="100%" height="100%" filter="url(#n)" />
      </svg>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.10) 0 2px, transparent 2px 5px)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)'}} />
    </AbsoluteFill>
  );
};

const Sp: React.FC<{n: string; w: number; h: number; k?: number; style?: React.CSSProperties}> = ({n, w, h, k = 1, style}) => (
  <Img src={staticFile(`sp_${n}.png`)} style={{width: w * k, height: h * k, imageRendering: 'pixelated', ...style}} />
);

// ---------- character ----------
const blinks = Array.from({length: 40}, (_, i) => Math.round(i * 97 + ((i * 37) % 23) + 20));
const ARM_KEYS: [number, string][] = [
  [0, 'down'],
  [s('unavez', -0.1), 'up'], [s('seg1', 0.2), 'mid'], [e('seg2', 0.1), 'down'],
  [s('seg6', -0.05), 'mid'], [e('seg7', 0.1), 'down'],
  [s('panel', -0.1), 'point'], [s('seg10', -0.1), 'down'],
  [s('claros', -0.1), 'up'], [s('youtube'), 'down'],
  [s('acabo', -0.08), 'up'], [e('seg15', 0.2), 'down'],
  [s('servidor', -0.1), 'mid'], [s('seg18', -0.1), 'point'],
  [s('seg19', -0.1), 'down'], [s('ciber', -0.1), 'mid'], [s('teleo', -0.1), 'wave'],
];
const armAt = (f: number) => {
  let pose = 'down', at = 0, prev = 'down';
  for (const [t, p] of ARM_KEYS) { if (f >= t) { prev = pose; pose = p; at = t; } }
  if (f - at < 2 && pose !== prev && at > 0) return 'mid';
  if (pose === 'wave') return Math.floor((f - at) / 4) % 2 === 0 ? 'wave' : 'up';
  return pose;
};
const Character: React.FC = () => {
  const f = useCurrentFrame();
  const m = tl.mouth[f] ?? 0;
  const mouth = m === 2 ? (Math.floor(f / 4) % 3 === 0 ? 'o' : 'open') : m === 1 ? 'mid' : 'closed';
  let eyes = blinks.some((b) => f >= b && f < b + 4) ? 'blink' : 'open';
  const wide = [[s('unavez'), e('unavez', 0.4)], [s('claros'), e('claros', 0.4)], [s('acabo'), e('acabo', 0.5)], [s('ciber'), e('ciber', 0.3)]];
  if (wide.some(([a, b]) => f >= a && f <= b)) eyes = 'wide';
  const breath = Math.sin((f / FPS) * Math.PI * 0.5) * 4;
  const talk = m > 0 ? -4 : 0;
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${breath + talk}px)`}}>
      <Img src={staticFile(`body_${mouth}_${eyes}.png`)} style={{position: 'absolute', left: 0, top: 0}} />
      <Img src={staticFile(`arm_${armAt(f)}.png`)} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
  );
};
const SCR = {x: 846, y: 801, w: 198, h: 153};
const LaptopScreen: React.FC = () => {
  const f = useCurrentFrame();
  const dash = f >= s('seg8', -0.1) && f < s('seg10');
  return (
    <div style={{position: 'absolute', left: SCR.x, top: SCR.y, width: SCR.w, height: SCR.h, overflow: 'hidden', background: '#111'}}>
      {dash ? <Img src={staticFile('pihole_dash.jpg')} style={{width: SCR.w * 1.9, marginLeft: -SCR.w * 0.28, marginTop: -4}} /> : <Img src={staticFile('scr_term.png')} />}
    </div>
  );
};

// ---------- pieces ----------
const ADS = [
  ['¡GANASTE!', 'RECLAMA TU PREMIO'], ['OFERTA -90%', 'SOLO HOY'], ['DESCARGA YA', 'CLIC AQUÍ'], ['¡ALERTA!', 'TU PC TIENE VIRUS'], ['CASINO', 'GIROS GRATIS'], ['HOT DEALS', 'COMPRA AHORA'], ['¡FELICIDADES!', 'ERES EL 1.000.000'],
];
const AdWin: React.FC<{at: number; kill?: number; x: number; y: number; i: number; w?: number}> = ({at, kill, x, y, i, w = 330}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = spring({frame: f - at, fps: FPS, config: {damping: 9, stiffness: 260}});
  const k = kill !== undefined ? interpolate(f, [kill, kill + 7], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)}) : 0;
  if (k >= 1) return null;
  const [a, b] = ADS[i % ADS.length];
  const blink = Math.floor((f - at) / 6) % 2 === 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${p * (1 - k)}) rotate(${((i * 37) % 9) - 4 + k * 25}deg)`, background: blink ? '#ffe600' : '#ff2bd6', border: '5px solid #000', boxShadow: '8px 8px 0 #000', fontFamily: MONO, fontWeight: 700}}>
      <div style={{background: '#000', color: WHITE, fontSize: 20, padding: '4px 10px', display: 'flex', justifyContent: 'space-between'}}><span>ANUNCIO</span><span style={{color: RED}}>✕</span></div>
      <div style={{padding: '12px 12px 14px', textAlign: 'center', color: '#000'}}>
        <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: w * 0.12}}>{a}</div>
        <div style={{fontSize: w * 0.065, marginTop: 4}}>{b}</div>
      </div>
      {k > 0 && <div style={{position: 'absolute', inset: 0, background: RED, opacity: 0.6}} />}
    </div>
  );
};
const PiShield: React.FC<{k?: number; glow?: boolean}> = ({k = 1, glow = true}) => (
  <div style={{textAlign: 'center'}}>
    <Sp n="shield" w={108} h={99} k={k} style={{filter: glow ? `drop-shadow(0 0 ${14 * k}px ${PHL})` : undefined}} />
    <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 18 * k, color: PHL, marginTop: 4 * k}}>PI-HOLE</div>
  </div>
);
const TV: React.FC<{k?: number}> = ({k = 1}) => (
  <div style={{width: 150 * k, height: 112 * k, position: 'relative'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 92 * k, background: '#1a1a22', border: `${6 * k}px solid #000`}}>
      <div style={{position: 'absolute', inset: 6 * k, background: 'linear-gradient(#3a5bd9, #1b2a6b)'}} />
    </div>
    <div style={{position: 'absolute', left: 55 * k, width: 40 * k, bottom: 0, height: 20 * k, background: '#000'}} />
  </div>
);
const Packet: React.FC<{text: string; x: number; y: number; bad?: boolean; state?: 'go' | 'blocked' | 'ok'}> = ({text, x, y, bad, state = 'go'}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: '#000', border: `5px solid ${bad ? (state === 'blocked' ? RED : '#ff9d3b') : GREEN}`, color: WHITE, fontFamily: MONO, fontWeight: 700, fontSize: 28, padding: '8px 14px', whiteSpace: 'nowrap', boxShadow: '6px 6px 0 #000'}}>
    {text}{state === 'blocked' && <span style={{color: RED}}> ✕</span>}{state === 'ok' && <span style={{color: GREEN}}> ✓</span>}
  </div>
);
const Counter: React.FC<{at: number; to: number; dur?: number; dec?: number; suffix?: string; size: number; color: string}> = ({at, to, dur = 26, dec = 0, suffix = '', size, color}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [at, at + dur], [0, to], {...clamp, easing: Easing.out(Easing.cubic)});
  return <span style={{fontFamily: ARCH, fontWeight: 800, fontSize: size, color, letterSpacing: -2}}>{v.toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec})}{suffix}</span>;
};

// ---------- main ----------
export const Ep06: React.FC = () => {
  const f = useCurrentFrame();
  const [ctx, cty, csc] = camAt(f);
  const hits: [number, number, number][] = [
    [s('unavez'), 16, 10], [s('pihole1'), 10, 8], [s('bloquea'), 10, 8], [s('claros'), 12, 8], [s('acabo'), 18, 12], [s('ciber'), 14, 10], [s('teleo'), 8, 8],
  ];
  const [sx, sy] = shakeAt(f, hits);
  const intro = interpolate(f, [0, 8], [0, 1], clamp);
  const panelMode = cty > 300;

  // hook ad layout
  const hookAds: [number, number][] = [[40, 440], [640, 400], [380, 640], [30, 830], [700, 760], [420, 980], [80, 1180]];
  const adKill = s('unavez', 0.05);

  // anime window timings
  const A0 = s('seg12', -0.15), A1 = s('seg15', 0.9);
  const animeAds: [number, number, number][] = [
    [s('anime', 0.1), 90, 170], [s('peliculas', 0.05), 520, 130], [s('llenan', 0.0), 300, 300], [s('tocas', -0.1), 40, 380], [s('tocas', 0.25), 560, 360], [s('tocas', 0.5), 220, 150],
  ];
  const sweep = s('pihole2', 0.05);

  return (
    <AbsoluteFill style={{background: BLACK, overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: `linear-gradient(${NEON}10 2px, transparent 2px), linear-gradient(90deg, ${NEON}10 2px, transparent 2px)`, backgroundSize: '54px 54px'}} />
      <AbsoluteFill style={{transform: `translate(${ctx + sx}px, ${cty + sy}px) scale(${csc})`}}>
        <Img src={staticFile('room.png')} style={{position: 'absolute'}} />
        <Img src={staticFile('laptop.png')} style={{position: 'absolute'}} />
        <LaptopScreen />
        <Character />
      </AbsoluteFill>
      {panelMode && <div style={{position: 'absolute', left: 0, right: 0, top: cty - 40, height: 120, background: `linear-gradient(${BLACK}, transparent)`}} />}
      {!panelMode && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 700, background: `linear-gradient(${BLACK} 0%, ${BLACK}dd 45%, transparent 100%)`, opacity: 0.85}} />}

      {/* ===== 1. HOOK ===== */}
      {hookAds.map(([x, y], i) => <AdWin key={i} i={i} at={s('anuncios0', -0.1) + Math.round(i * (s('casa') - s('anuncios0') + 4) / hookAds.length)} kill={adKill + (i % 3)} x={x} y={y} w={i % 2 ? 320 : 360} />)}
      <Mask lines={['¿Y SI BLOQUEAS', 'LOS ANUNCIOS DE', 'TODA TU CASA?']} at={s('seg0', -0.05)} out={s('seg1', -0.2)} size={84} top={110} colors={[WHITE, WHITE, NEON]} stagger={F(0.45)} />
      <Flash at={adKill} color={WHITE} max={0.55} dur={7} />
      <Pop at={adKill + 1} out={s('seg1', -0.2)} style={{left: 0, right: 0, top: 620, textAlign: 'center'}} from={1.8}>
        <div style={{display: 'inline-block', background: RED, color: WHITE, fontFamily: ARCH, fontWeight: 800, fontSize: 96, padding: '6px 30px', transform: 'rotate(-4deg)', boxShadow: '10px 10px 0 #000'}}>DE UNA VEZ</div>
      </Pop>

      {/* ===== 2. PI-HOLE ===== */}
      <Mask lines={['PI-HOLE']} at={s('pihole1', -0.05)} out={s('seg3', -0.25)} size={150} top={110} color={PHL} ls={-5} />
      <Pop at={s('pihole1', 0.05)} out={s('seg3', -0.25)} style={{left: 440, top: 300}}><PiShield k={1.8} /></Pop>
      <div style={{position: 'absolute', top: 560, left: 60, right: 60, display: 'flex', flexWrap: 'wrap', justifyContent: 'center'}}>
        {f >= s('seg2') - 1 && f < s('seg3') && (
          <>
            <Chip at={s('seg2')} out={s('seg3', -0.3)} text="BLOQUEADOR DE ANUNCIOS" size={36} />
            <Chip at={s('toda', -0.05)} out={s('seg3', -0.3)} text="PARA TODA TU RED" size={36} bg={WHITE} />
          </>
        )}
      </div>

      {/* ===== 3. DNS ===== */}
      <Mask lines={['FUNCIONA COMO', 'TU DNS']} at={s('seg3', -0.05)} out={s('seg6', -0.25)} size={88} top={90} colors={[WHITE, NEON]} stagger={5} />
      {f >= s('seg3', 0.1) && f < s('seg6', -0.1) && (() => {
        const out = interpolate(f, [s('seg6', -0.35), s('seg6', -0.1)], [0, 1], clamp);
        const pIn = spring({frame: f - s('seg3', 0.1), fps: FPS, config: {damping: 14}});
        const Y = 560;
        // bad packet: pc -> shield
        const t1 = interpolate(f, [s('pide', -0.1), s('bloquea', 0.05)], [0, 1], {...clamp, easing: ease});
        const blocked = f >= s('bloquea', 0.05);
        const t2 = interpolate(f, [s('bloquea', 0.3), s('llegue', 0.3)], [0, 1], {...clamp, easing: ease});
        return (
          <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
            <div style={{position: 'absolute', left: 30, top: Y - 90, width: 230, textAlign: 'center', transform: `translateX(${(1 - pIn) * -400}px)`}}>
              <Sp n="pc" w={144} h={99} k={1.3} /><div style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, color: WHITE, marginTop: 6}}>TU EQUIPO</div>
            </div>
            <div style={{position: 'absolute', left: 430, top: Y - 110, transform: `scale(${pIn})`}}><PiShield k={1.5} /></div>
            <div style={{position: 'absolute', right: 30, top: Y - 90, width: 230, textAlign: 'center', transform: `translateX(${(1 - pIn) * 400}px)`}}>
              <div style={{width: 120, height: 120, margin: '0 auto', borderRadius: 60, border: `8px solid ${BWL}`, background: `repeating-linear-gradient(90deg, transparent 0 26px, ${BWL}55 26px 32px), repeating-linear-gradient(0deg, transparent 0 26px, ${BWL}55 26px 32px)`}} />
              <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, color: WHITE, marginTop: 6}}>INTERNET</div>
            </div>
            <div style={{position: 'absolute', left: 260, right: 260, top: Y + 70, height: 6, background: `repeating-linear-gradient(90deg, ${WHITE}55 0 18px, transparent 18px 30px)`}} />
            {f >= s('pide', -0.1) && <Packet text="ads.tracker.net" x={150 + t1 * 330} y={Y + 150 + (blocked ? Math.sin(f) * 3 : 0)} bad state={blocked ? 'blocked' : 'go'} />}
            {blocked && <Pop at={s('bloquea', 0.05)} style={{left: 360, top: Y + 210}}><div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 54, color: RED, transform: 'rotate(-5deg)'}}>BLOQUEADO</div></Pop>}
            {f >= s('bloquea', 0.3) && <Packet text="google.com" x={150 + t2 * 780} y={Y + 330} state={t2 >= 1 ? 'ok' : 'go'} />}
          </div>
        );
      })()}

      {/* ===== 4. DEVICES ===== */}
      <Mask lines={['SIRVE PARA', 'TODA LA CASA']} at={s('seg6', -0.05)} out={s('seg8', -0.25)} size={92} top={110} colors={[WHITE, NEON]} stagger={5} />
      {f >= s('laptop', -0.1) && f < s('seg8', -0.1) && (
        <div style={{position: 'absolute', top: 410, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 60, alignItems: 'flex-end', opacity: interpolate(f, [s('seg8', -0.35), s('seg8', -0.1)], [1, 0], clamp)}}>
          {[['pc', s('laptop'), 'LAPTOP'], ['phone', s('celular'), 'CELULAR'], ['tv', s('tv', -0.05), 'SMART TV']].map(([n, at, l]: any) => {
            const p = spring({frame: f - at, fps: FPS, config: {damping: 11}});
            const shielded = f >= s('nada', 0.1);
            return (
              <div key={n} style={{textAlign: 'center', transform: `scale(${f >= at ? p : 0})`, position: 'relative'}}>
                {n === 'tv' ? <TV k={1.15} /> : <Sp n={n} w={n === 'pc' ? 144 : 108} h={n === 'pc' ? 99 : 135} k={1.15} />}
                <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, color: WHITE, marginTop: 10}}>{l}</div>
                {shielded && <div style={{position: 'absolute', right: -24, top: -30, transform: `scale(${spring({frame: f - s('nada', 0.1), fps: FPS, config: {damping: 10}})})`}}><Sp n="shield" w={108} h={99} k={0.55} /></div>}
              </div>
            );
          })}
        </div>
      )}
      <div style={{position: 'absolute', top: 680, left: 0, right: 0, textAlign: 'center'}}>
        {f >= s('nada', -0.1) && f < s('seg8') && <Chip at={s('nada', -0.1)} out={s('seg8', -0.3)} text="SIN INSTALAR NADA EN CADA UNO" size={36} bg={PHL} fg={WHITE} />}
      </div>

      {/* ===== 5. PANEL ===== */}
      <Win at={s('seg8', -0.15)} out={s('seg10', -0.25)} x={40} y={90} w={1000} h={52 + 470} title="Pi-hole · panel" accent={PHL}>
        <Img src={staticFile('pihole_dash.jpg')} style={{width: 1000 * 1.32, marginLeft: -1000 * 0.27, marginTop: -6}} />
      </Win>
      {f >= s('hoy', -0.2) && f < s('seg10', -0.1) && (() => {
        const p = spring({frame: f - s('hoy', -0.2), fps: FPS, config: {damping: 13}});
        const out = interpolate(f, [s('seg10', -0.3), s('seg10', -0.1)], [0, 1], clamp);
        return (
          <div style={{position: 'absolute', top: 660, left: 40, right: 40, display: 'flex', gap: 24, justifyContent: 'center', transform: `translateY(${(1 - p) * 80}px)`, opacity: p * (1 - out)}}>
            <div style={{background: '#000', border: `5px solid ${PHL}`, padding: '12px 26px', textAlign: 'center', boxShadow: `8px 8px 0 ${PHL}55`}}>
              <Counter at={s('hoy', -0.1)} to={stats.blocked} size={92} color={PHL} />
              <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 24, color: WHITE}}>BLOQUEADAS HOY</div>
            </div>
            <div style={{background: '#000', border: `5px solid ${NEON}`, padding: '12px 26px', textAlign: 'center'}}>
              <Counter at={s('hoy', -0.1)} to={stats.pct} dec={1} suffix="%" size={92} color={NEON} />
              <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 24, color: WHITE}}>DEL TRÁFICO</div>
            </div>
          </div>
        );
      })()}

      {/* ===== 6. YOUTUBE CAVEAT ===== */}
      {f >= s('claros', -0.05) && f < s('youtube', -0.1) && (() => {
        const p = spring({frame: f - s('claros', -0.05), fps: FPS, config: {damping: 9, stiffness: 240}});
        return (
          <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center'}}>
            <div style={{display: 'inline-flex', alignItems: 'center', gap: 22, transform: `scale(${2 - p})`}}>
              <Sp n="warn" w={126} h={108} k={1.0} />
              <span style={{fontFamily: ARCH, fontWeight: 800, fontSize: 104, color: WHITE, letterSpacing: -3}}>SEAMOS CLAROS</span>
            </div>
          </div>
        );
      })()}
      <Mask lines={['YOUTUBE:', 'CASI SIEMPRE PASAN']} at={s('youtube', -0.08)} out={s('seg12', -0.25)} size={84} top={110} colors={[WHITE, RED]} stagger={s('pasan') - s('youtube') - 3} />
      {f >= s('mismo', -0.4) && f < s('seg12', -0.1) && (() => {
        const p = spring({frame: f - s('mismo', -0.4), fps: FPS, config: {damping: 13}});
        const out = interpolate(f, [s('seg12', -0.35), s('seg12', -0.1)], [0, 1], clamp);
        const tv = interpolate(f, [s('mismo', 0.1), s('mismo', 0.9)], [0, 1], {...clamp, easing: ease});
        return (
          <div style={{position: 'absolute', inset: 0, opacity: p * (1 - out)}}>
            <div style={{position: 'absolute', left: 390, top: 360, width: 300, textAlign: 'center'}}>
              <div style={{width: 200, height: 220, margin: '0 auto', background: '#1a1a22', border: '7px solid #000', boxShadow: 'inset 0 0 0 5px #2c2c34', paddingTop: 6}}>
                {[0, 1, 2].map((i) => <div key={i} style={{margin: '18px 20px 0', height: 38, background: '#0d0d12', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: 8}}><div style={{width: 14, height: 14, background: f % (12 + i * 3) < 6 ? GREEN : '#174d2a'}} /></div>)}
              </div>
              <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, color: WHITE, marginTop: 8}}>MISMO SERVIDOR</div>
            </div>
            <Packet text="VIDEO" x={330 - tv * 170} y={720} state="ok" />
            <Packet text="ANUNCIO" x={750 + tv * 140} y={720} bad state="go" />
            <div style={{position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, color: '#bbb'}}>si lo bloqueas, rompes el video</div>
          </div>
        );
      })()}

      {/* ===== 7. ANIME / PELÍCULAS ===== */}
      <Mask lines={['PERO EN MUCHAS', 'PÁGINAS…']} at={s('seg12', -0.05)} out={s('anime', -0.2)} size={92} top={760} colors={[WHITE, NEON]} stagger={5} />
      <Win at={A0} out={A1} x={60} y={90} w={960} h={52 + 600} title="sitio de anime · películas" accent={'#ff2bd6'}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#1b1030, #3a1650 60%, #12091f)'}}>
          {/* invented pixel scene: moon + city skyline */}
          <div style={{position: 'absolute', left: 640, top: 70, width: 110, height: 110, background: '#ffe9a8', boxShadow: '0 0 60px #ffe9a888'}} />
          {Array.from({length: 12}, (_, i) => <div key={i} style={{position: 'absolute', left: i * 82, bottom: 70, width: 70, height: 80 + ((i * 53) % 150), background: '#0d0618'}} />)}
          <div style={{position: 'absolute', left: 380, top: 200, width: 200, height: 140, background: '#0008', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{width: 0, height: 0, borderTop: '36px solid transparent', borderBottom: '36px solid transparent', borderLeft: `60px solid ${WHITE}`}} />
          </div>
          <div style={{position: 'absolute', left: 30, right: 30, bottom: 26, height: 12, background: '#ffffff33'}}><div style={{width: `${interpolate(f, [A0, A1], [8, 46], clamp)}%`, height: '100%', background: '#ff2bd6'}} /></div>
          <div style={{position: 'absolute', left: 30, bottom: 46, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: WHITE}}>EP 12 · 23:41</div>
          {animeAds.map(([at, x, y], i) => <AdWin key={i} i={i + 2} at={at} kill={sweep + i * 2} x={x} y={y} w={340} />)}
          {f >= sweep && (() => {
            const t = interpolate(f, [sweep, sweep + 14], [-200, 1100], {...clamp, easing: ease});
            return <div style={{position: 'absolute', top: 0, bottom: 0, left: t, width: 160, background: `linear-gradient(90deg, transparent, ${PHL}aa, transparent)`}}><div style={{position: 'absolute', top: 240, left: 30}}><Sp n="shield" w={108} h={99} k={1} /></div></div>;
          })()}
          {f >= s('acabo', -0.05) && <Pop at={s('acabo', -0.05)} style={{left: 820, top: 20}}><div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 80, color: GREEN}}>✓</div></Pop>}
        </div>
      </Win>
      {/* cursor clicks */}
      {f >= s('tocas', -0.3) && f < sweep && (() => {
        const cx = interpolate(f, [s('tocas', -0.3), s('tocas', 0.6)], [700, 470], clamp), cy = interpolate(f, [s('tocas', -0.3), s('tocas', 0.6)], [700, 380], clamp);
        return <div style={{position: 'absolute', left: cx, top: cy, width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderBottom: `34px solid ${WHITE}`, transform: 'rotate(-30deg)', filter: 'drop-shadow(3px 3px 0 #000)'}} />;
      })()}
      <Mask lines={['ANIME Y PELÍCULAS', 'LLENOS DE ANUNCIOS']} at={s('anime', -0.1)} out={s('pihole2', -0.2)} size={70} top={790} colors={[WHITE, '#ff2bd6']} stagger={s('llenan') - s('anime') - 6} />
      <Mask lines={['CON PI-HOLE…']} at={s('pihole2', -0.05)} out={s('acabo', -0.15)} size={92} top={800} color={PHL} />
      <Flash at={s('acabo')} color={WHITE} max={0.5} dur={7} />
      <Pop at={s('acabo', -0.02)} out={s('seg16', -0.2)} style={{left: 0, right: 0, top: 790, textAlign: 'center'}} from={2}>
        <div style={{display: 'inline-block', background: GREEN, color: BLACK, fontFamily: ARCH, fontWeight: 800, fontSize: 120, padding: '4px 34px', transform: 'rotate(-3deg)', boxShadow: '10px 10px 0 #000'}}>SE ACABÓ</div>
      </Pop>

      {/* ===== 8. ENCENDIDO 24/7 ===== */}
      <Mask lines={['PARA TODA LA CASA:', 'ENCENDIDO 24/7']} at={s('seg16', -0.05)} out={s('seg18', -0.25)} size={84} top={110} colors={[WHITE, NEON]} stagger={s('encendido') - s('seg16') - 6} />
      {f >= s('servidor', -0.1) && f < s('seg18', -0.1) && (() => {
        const p = spring({frame: f - s('servidor', -0.1), fps: FPS, config: {damping: 13}});
        return (
          <div style={{position: 'absolute', left: 1200 - p * 800, top: 360, display: 'flex', alignItems: 'center', gap: 20}}>
            <Sp n="cart" w={126} h={90} k={1.5} style={{transform: `translateY(${Math.abs(Math.sin(f / 3)) * -6}px)`}} />
            <div style={{background: NEON, color: BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 34, padding: '8px 14px', boxShadow: '6px 6px 0 #000'}}>OTRA RAZÓN PARA EL SERVIDOR</div>
          </div>
        );
      })()}

      {/* ===== 9. CTA ===== */}
      <Mask lines={['¿CUÁNTOS ANUNCIOS', 'CREES QUE TE', 'BLOQUEA EN UN DÍA?']} at={s('cuantos', -0.05)} out={s('seg19', -0.2)} size={80} top={130} colors={[WHITE, WHITE, NEON]} stagger={F(0.4)} />
      {f >= s('dia', 0.1) && f < s('seg19', -0.1) && <div style={{position: 'absolute', top: 1500, left: 0, right: 0, textAlign: 'center'}}><Chip at={s('dia', 0.1)} text="COMENTA TU NÚMERO 👇" size={44} /></div>}

      {/* ===== 10. FIN DE SERIE + LO QUE VIENE ===== */}
      {f >= s('seg19', -0.05) && f < s('seg21', -0.1) && (() => {
        const out = interpolate(f, [s('seg21', -0.3), s('seg21', -0.1)], [0, 1], clamp);
        const stamp = s('selfh', 0.05);
        return (
          <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
            <div style={{position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center', fontFamily: ARCH, fontWeight: 800, fontSize: 88, color: WHITE, letterSpacing: -2}}>SERIE SELF-HOSTING</div>
            <div style={{position: 'absolute', top: 260, left: 90, right: 90, display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'center'}}>
              {[1, 2, 3, 4, 5, 6].map((n, i) => {
                const at = s('seg19', 0.1) + i * 5;
                const p = spring({frame: f - at, fps: FPS, config: {damping: 11}});
                return <div key={n} style={{transform: `scale(${f >= at ? p : 0})`, background: n === 6 ? NEON : '#1d1d22', color: n === 6 ? BLACK : WHITE, border: '5px solid #000', fontFamily: MONO, fontWeight: 700, fontSize: 34, padding: '12px 20px', boxShadow: '6px 6px 0 #000'}}>EP0{n} <span style={{color: n === 6 ? BLACK : GREEN}}>✓</span></div>;
              })}
            </div>
            {f >= stamp && <Pop at={stamp} style={{left: 0, right: 0, top: 520, textAlign: 'center'}} from={2.2}><div style={{display: 'inline-block', border: `10px solid ${GREEN}`, color: GREEN, fontFamily: ARCH, fontWeight: 800, fontSize: 110, padding: '0 30px', transform: 'rotate(-6deg)'}}>COMPLETA</div></Pop>}
          </div>
        );
      })()}
      <Mask lines={['LO QUE VIENE:']} at={s('seg21', -0.05)} out={s('teleo', -0.2)} size={72} top={140} color={WHITE} />
      {f >= s('ciber', -0.05) && f < s('teleo', -0.1) && (() => {
        const p = spring({frame: f - s('ciber', -0.05), fps: FPS, config: {damping: 10, stiffness: 220}});
        const g = (f - s('ciber')) < 14 && f % 3 === 0;
        return (
          <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', transform: `scale(${p})`}}>
            <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 112, color: NEON, letterSpacing: -4, transform: g ? 'translateX(16px) skewX(-10deg)' : undefined, textShadow: g ? `-8px 0 ${RED}, 8px 0 ${BWL}` : '0 6px 0 rgba(0,0,0,.6)'}}>CIBERSEGURIDAD</div>
            <div style={{display: 'flex', justifyContent: 'center', gap: 40, marginTop: 30}}>
              <Sp n="shield" w={108} h={99} k={1.2} /><Sp n="lock" w={90} h={117} k={1.1} /><Sp n="warn" w={126} h={108} k={1.0} />
            </div>
            {f >= s('protegen', -0.4) && <div style={{marginTop: 26, display: 'inline-block', background: WHITE, color: BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 36, padding: '10px 18px'}}>HERRAMIENTAS QUE TE PROTEGEN</div>}
          </div>
        );
      })()}
      <Flash at={s('ciber')} color={NEON} max={0.3} dur={6} />
      {f >= s('teleo') && f < ENDCARD && (() => {
        const p = spring({frame: f - s('teleo'), fps: FPS, config: {damping: 13}});
        return (
          <div style={{position: 'absolute', top: 1360, left: 60, right: 60, transform: `translateY(${(1 - p) * 120}px)`, opacity: p, textAlign: 'center'}}>
            <div style={{display: 'inline-block', background: NEON, color: BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 46, padding: '18px 28px', boxShadow: '8px 8px 0 #000'}}>TE LEO EN LOS COMENTARIOS</div>
            <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 110, color: NEON, transform: `translateY(${Math.abs(Math.sin(f / 6)) * 22}px)`}}>↓</div>
          </div>
        );
      })()}

      {/* ===== END CARD ===== */}
      {f >= ENDCARD && (() => {
        const p = interpolate(f, [ENDCARD, ENDCARD + 10], [0, 1], {...clamp, easing: ease});
        const g = f - ENDCARD < 12 && f % 3 === 0;
        return (
          <AbsoluteFill style={{background: BLACK, clipPath: `inset(${(1 - p) * 50}% 0 ${(1 - p) * 50}% 0)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            {Array.from({length: 40}, (_, i) => {
              const sp = 2 + (i % 5);
              const y = ((i * 211 + (f - ENDCARD) * sp * 2) % 2000) - 40;
              const x = (i * 137) % 1080 + Math.sin((f + i * 9) / 14) * 20;
              return <div key={i} style={{position: 'absolute', left: Math.round(x / 9) * 9, top: Math.round(y / 9) * 9, width: 9 + (i % 2) * 9, height: 9 + (i % 2) * 9, background: WHITE, opacity: 0.35 + (i % 3) * 0.15}} />;
            })}
            <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 120, color: NEON, letterSpacing: -4, transform: g ? 'translateX(14px) skewX(-8deg)' : undefined, textShadow: g ? `-8px 0 ${RED}, 8px 0 ${BWL}` : undefined}}>REAL_TALK.EXE</div>
            <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 40, color: WHITE, marginTop: 20}}>@j.c_guerrero</div>
          </AbsoluteFill>
        );
      })()}

      {f < ENDCARD && <div style={{position: 'absolute', top: 36, left: 36, background: NEON, color: BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 24, padding: '6px 12px', opacity: interpolate(f, [4, 12], [0, 1], clamp)}}>SELF-HOSTING · EP06 · FINAL</div>}

      <Grain />
      {f < 10 && <AbsoluteFill style={{background: '#000', opacity: 1 - intro}}><div style={{position: 'absolute', top: 955, left: 0, right: 0, height: 10, background: WHITE, transform: `scaleX(${interpolate(f, [0, 4], [0, 1], clamp)})`}} /></AbsoluteFill>}
      <Sound />
    </AbsoluteFill>
  );
};

// ---------- audio ----------
const SFX: React.FC<{at: number; src: string; vol?: number}> = ({at, src, vol = 0.6}) =>
  at < 0 ? null : <Sequence from={at} durationInFrames={90} layout="none"><Audio src={staticFile(src + '.wav')} volume={vol} /></Sequence>;

const Sound: React.FC = () => {
  const musicVol = (f: number) => (f >= ENDCARD ? 0.2 : 0.13) * interpolate(f, [0, 10, END - 25, END - 2], [0, 1, 1, 0], clamp);
  const hookN = 7;
  const animeAts = [s('anime', 0.1), s('peliculas', 0.05), s('llenan', 0.0), s('tocas', -0.1), s('tocas', 0.25), s('tocas', 0.5)];
  return (
    <>
      <Audio src={staticFile('vo_ep06.wav')} volume={1} />
      <Audio src={staticFile('chiptune_loop.wav')} volume={musicVol} loop />
      <SFX at={0} src="glitch" vol={0.4} />
      <SFX at={2} src="bells" vol={0.3} />
      <SFX at={s('seg0', -0.05)} src="whoosh_fast" vol={0.4} />
      {Array.from({length: hookN}, (_, i) => <SFX key={'h' + i} at={s('anuncios0', -0.1) + Math.round(i * (s('casa') - s('anuncios0') + 4) / hookN)} src={i % 2 ? 'notify' : 'pop'} vol={0.4} />)}
      <SFX at={s('unavez')} src="impact" vol={0.8} />
      <SFX at={s('unavez', 0.05)} src="glitch" vol={0.35} />
      <SFX at={s('pihole1', -0.05)} src="whoosh" vol={0.45} />
      <SFX at={s('pihole1', 0.05)} src="success" vol={0.45} />
      <SFX at={s('seg2')} src="pop" vol={0.45} />
      <SFX at={s('toda', -0.05)} src="pop" vol={0.45} />
      <SFX at={s('seg3', -0.12)} src="whoosh" vol={0.45} />
      <SFX at={s('pide', -0.1)} src="zing" vol={0.3} />
      <SFX at={s('bloquea', 0.05)} src="error" vol={0.5} />
      <SFX at={s('bloquea', 0.05)} src="mallet" vol={0.4} />
      <SFX at={s('bloquea', 0.3)} src="zing" vol={0.25} />
      <SFX at={s('llegue', 0.3)} src="ding" vol={0.4} />
      <SFX at={s('seg6', -0.1)} src="whoosh_fast" vol={0.4} />
      <SFX at={s('laptop')} src="pop" vol={0.45} />
      <SFX at={s('celular')} src="pop" vol={0.45} />
      <SFX at={s('tv', -0.05)} src="pop" vol={0.45} />
      <SFX at={s('nada', -0.1)} src="blip" vol={0.45} />
      <SFX at={s('nada', 0.1)} src="mallet_hi" vol={0.4} />
      <SFX at={s('seg8', -0.15)} src="whoosh_fast" vol={0.45} />
      <SFX at={s('hoy', -0.2)} src="riser" vol={0.3} />
      <SFX at={s('hoy', 0.8)} src="success" vol={0.45} />
      <SFX at={s('claros', -0.05)} src="impact" vol={0.6} />
      <SFX at={s('youtube', -0.08)} src="whoosh_fast" vol={0.4} />
      <SFX at={s('mismo', -0.4)} src="pop" vol={0.4} />
      <SFX at={s('seg12', -0.15)} src="whoosh" vol={0.45} />
      {animeAts.map((a, i) => <SFX key={'a' + i} at={a} src={i % 2 ? 'notify' : 'error'} vol={0.35} />)}
      {[0, 1, 2].map((i) => <SFX key={'t' + i} at={s('tocas', -0.1) + i * 7} src="tick" vol={0.5} />)}
      <SFX at={s('pihole2', -0.05)} src="riser" vol={0.3} />
      <SFX at={s('pihole2', 0.05)} src="whoosh" vol={0.5} />
      <SFX at={s('acabo')} src="impact" vol={0.75} />
      <SFX at={s('acabo', 0.05)} src="success" vol={0.5} />
      <SFX at={s('seg16', -0.1)} src="whoosh_fast" vol={0.4} />
      <SFX at={s('servidor', -0.1)} src="zing" vol={0.35} />
      <SFX at={s('cuantos', -0.1)} src="whoosh" vol={0.45} />
      <SFX at={s('cuantos', -0.05)} src="impact" vol={0.5} />
      <SFX at={s('dia', 0.1)} src="blip" vol={0.45} />
      <SFX at={s('seg19', -0.1)} src="whoosh_fast" vol={0.4} />
      {[0, 1, 2, 3, 4, 5].map((i) => <SFX key={'e' + i} at={s('seg19', 0.1) + i * 5} src="blip" vol={0.35} />)}
      <SFX at={s('selfh', 0.05)} src="mallet" vol={0.55} />
      <SFX at={s('seg21', -0.1)} src="whoosh_fast" vol={0.4} />
      <SFX at={s('ciber', -0.3)} src="riser" vol={0.3} />
      <SFX at={s('ciber')} src="glitch" vol={0.5} />
      <SFX at={s('ciber')} src="sub_drop" vol={0.5} />
      <SFX at={s('teleo')} src="blip" vol={0.5} />
      <SFX at={ENDCARD} src="glitch" vol={0.4} />
      <SFX at={ENDCARD + 2} src="bells" vol={0.4} />
      <SFX at={ENDCARD + 4} src="success" vol={0.4} />
    </>
  );
};
