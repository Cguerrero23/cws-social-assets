import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, spring, interpolate, Easing} from 'remotion';
import '@fontsource/archivo/800.css';
import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';
import tl from './timeline.json';

const FPS = 30;
const NEON = '#E8FF00', BLACK = '#0a0a0a', WHITE = '#f2f2f0', RED = '#ff3b3b', BW = '#175ddc', BWL = '#4f8cff', GREEN = '#3bff7a';
const ARCH = 'Archivo, sans-serif', MONO = '"Space Mono", monospace';
const T: Record<string, {start: number; end: number}> = Object.fromEntries(tl.timeline.map((e: any) => [e.id, e]));
const s = (id: string, off = 0) => Math.round((T[id].start + off) * FPS);
const e = (id: string, off = 0) => Math.round((T[id].end + off) * FPS);
const F = (x: number) => Math.round(x * FPS);
const END = tl.frames;
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const ENDCARD = e('seg20', 0.35);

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
  {at: s('seg1', -0.1), to: PANEL(430)},
  {at: s('seg5', -0.12), to: PANEL(860)},
  {at: s('seg7', -0.12), to: PANEL(1000)},
  {at: s('seg10', -0.12), to: PANEL(900)},
  {at: s('seg12', -0.12), to: PANEL(1000)},
  {at: s('seg14', -0.12), to: PANEL(450)},
  {at: s('seg17', -0.12), to: camTo(760, 840, 1.45)},
  {at: s('seg18', -0.1), to: PANEL(450)},
  {at: s('seg19', -0.12), to: camTo(540, 740, 1.3)},
  {at: s('teleo'), to: camTo(540, 720, 1.42), dur: 40},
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
  [s('seg1', -0.1), 'mid'], [e('seg2', 0.1), 'down'],
  [s('una', -0.1), 'up'], [e('seg4', 0.15), 'down'],
  [s('funciona', -0.05), 'mid'], [e('seg9', 0.1), 'down'],
  [s('mira', -0.1), 'point'], [s('seg11', -0.1), 'down'],
  [s('ojo', -0.08), 'up'], [e('seg15', 0.1), 'down'],
  [s('porahora', -0.05), 'mid'], [s('fuera'), 'down'],
  [s('tu', -0.1), 'point'], [s('teleo', -0.1), 'wave'],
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
  const wide = [[s('ojo'), e('ojo', 0.5)], [s('imposible'), e('adivinar', 0.2)], [s('nadie'), e('leer', 0.3)], [s('misma'), e('todo', 0.3)]];
  if (wide.some(([a, b]) => f >= a && f <= b)) eyes = 'wide';
  const breath = Math.sin((f / FPS) * Math.PI * 0.5) * 4;
  const talk = m > 0 ? -4 : 0;
  const arm = armAt(f);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${breath + talk}px)`}}>
      <Img src={staticFile(`body_${mouth}_${eyes}.png`)} style={{position: 'absolute', left: 0, top: 0}} />
      <Img src={staticFile(`arm_${arm}.png`)} style={{position: 'absolute', left: 0, top: 0}} />
    </div>
  );
};
const SCR = {x: 846, y: 801, w: 198, h: 153};
const LaptopScreen: React.FC = () => {
  const f = useCurrentFrame();
  const src = f >= s('seg17', -0.1) && f < s('seg19') ? 'scr_term.png' : 'scr_vault.png';
  return <div style={{position: 'absolute', left: SCR.x, top: SCR.y, width: SCR.w, height: SCR.h, overflow: 'hidden'}}><Img src={staticFile(src)} /></div>;
};

// ---------- scenes ----------
const Scrambled: React.FC<{text: string; f: number; seed: number; color: string; size: number}> = ({text, f, seed, color, size}) => {
  const chars = 'A9#xQ!k@7%Zr$2&mW*';
  const out = text.split('').map((_, i) => chars[(i * 7 + seed + Math.floor(f / 2) * 5) % chars.length]).join('');
  return <span style={{fontFamily: MONO, fontWeight: 700, fontSize: size, color}}>{out}</span>;
};

const Autofill: React.FC = () => {
  // generic, clearly-labelled test login (motion graphic): the extension fills user + password and logs in
  const f = useCurrentFrame();
  const a0 = s('seg10', 2.35);
  const t = f - a0;
  const popAt = 6, clickAt = 16, fillU = 20, fillP = 26, btnAt = 38, okAt = 44;
  const user = 'tomsmith';
  const uN = Math.floor(interpolate(t, [fillU, fillU + 6], [0, user.length], clamp));
  const pN = Math.floor(interpolate(t, [fillP, fillP + 6], [0, 20], clamp));
  const cur = (x: number, y: number) => ({left: x, top: y});
  const curPos = t < clickAt ? interpolate(t, [0, clickAt], [0, 1], {...clamp, easing: ease}) : 1;
  const curPos2 = interpolate(t, [clickAt + 14, btnAt], [0, 1], {...clamp, easing: ease});
  const cx = t < clickAt + 14 ? 760 - 120 * curPos : 640 - 260 * curPos2;
  const cy = t < clickAt + 14 ? 600 - 330 * curPos : 270 + 330 * curPos2;
  const pp = spring({frame: t - popAt, fps: FPS, config: {damping: 14}});
  const ok = t >= okAt;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#0b1324', fontFamily: MONO}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 58, background: '#111a2e', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 14}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: '#2a3a5c'}} />
        <div style={{flex: 1, height: 36, background: '#0b1324', color: '#8fa3c8', fontSize: 22, display: 'flex', alignItems: 'center', padding: '0 14px'}}>🔒 página de prueba · login</div>
        <div style={{width: 40, height: 36, background: t >= clickAt - 2 && t < clickAt + 4 ? BWL : BW, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Sp n="shield" w={108} h={99} k={0.26} /></div>
      </div>
      {!ok ? (
        <div style={{position: 'absolute', left: 150, right: 150, top: 150, background: '#111a2e', border: '3px solid #2a3a5c', padding: '34px 40px'}}>
          <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 46, color: WHITE, marginBottom: 26}}>INICIAR SESIÓN</div>
          {[['USUARIO', user.slice(0, uN)], ['CONTRASEÑA', '•'.repeat(pN)]].map(([l, v], i) => {
            const filled = i === 0 ? uN > 0 : pN > 0;
            return (
              <div key={l} style={{marginBottom: 22}}>
                <div style={{fontSize: 22, color: '#8fa3c8', marginBottom: 8}}>{l}</div>
                <div style={{height: 64, background: filled ? '#e8f0ff' : '#0b1324', border: `3px solid ${filled ? BWL : '#2a3a5c'}`, color: BLACK, fontSize: 30, fontWeight: 700, display: 'flex', alignItems: 'center', padding: '0 16px', transition: 'none'}}>{v}</div>
              </div>
            );
          })}
          <div style={{height: 70, background: t >= btnAt && t < btnAt + 4 ? WHITE : BWL, color: BLACK, fontFamily: ARCH, fontWeight: 800, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 10}}>ENTRAR</div>
        </div>
      ) : (
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', transform: `scale(${spring({frame: t - okAt, fps: FPS, config: {damping: 10}})})`}}>
          <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 150, color: GREEN}}>✓</div>
          <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 44, color: WHITE}}>ADENTRO</div>
        </div>
      )}
      {t >= popAt && t < clickAt + 10 && (
        <div style={{position: 'absolute', right: 30, top: 66, width: 420, background: '#111a2e', border: `3px solid ${BWL}`, transform: `scale(${pp})`, transformOrigin: 'top right', padding: 18}}>
          <div style={{fontSize: 20, color: '#8fa3c8', marginBottom: 10}}>AUTORRELLENAR</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, background: t >= clickAt ? '#1d2c4d' : 'transparent', padding: 10}}>
            <Sp n="shield" w={108} h={99} k={0.4} />
            <div><div style={{fontSize: 26, fontWeight: 700, color: WHITE}}>Demo</div><div style={{fontSize: 20, color: '#8fa3c8'}}>tomsmith</div></div>
          </div>
        </div>
      )}
      {!ok && <div style={{position: 'absolute', ...cur(cx, cy), width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderBottom: `34px solid ${WHITE}`, transform: 'rotate(-30deg)', filter: 'drop-shadow(3px 3px 0 #000)'}} />}
    </div>
  );
};

// ---------- main ----------
export const Ep05: React.FC = () => {
  const f = useCurrentFrame();
  const [ctx, cty, csc] = camAt(f);
  const hits: [number, number, number][] = [
    [s('donde'), 12, 8], [s('misma'), 10, 8], [s('vw'), 14, 10], [s('ojo'), 20, 12], [s('nohay'), 8, 8], [s('https'), 8, 8], [s('teleo'), 8, 8],
  ];
  const [sx, sy] = shakeAt(f, hits);
  const intro = interpolate(f, [0, 8], [0, 1], clamp);
  const panelMode = cty > 300;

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
      {/* top scrim for text when the room fills the frame */}
      {!panelMode && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, background: `linear-gradient(${BLACK} 0%, ${BLACK}dd 45%, transparent 100%)`, opacity: 0.85}} />}

      {/* ===== 1. HOOK ===== */}
      <Mask lines={['¿DÓNDE GUARDAS', 'TUS CONTRASEÑAS?']} at={s('donde', -0.08)} out={s('seg1', -0.2)} size={92} top={150} colors={[WHITE, NEON]} stagger={F(0.5)} />
      <Mask lines={['¿EN UNA NOTA', 'DEL CELULAR?']} at={s('seg1', -0.05)} out={s('seg2', -0.15)} size={92} top={150} colors={[WHITE, NEON]} stagger={5} />
      <Pop at={s('nota', -0.05)} out={s('seg2', -0.15)} style={{left: 150, top: 430}}>
        <div style={{position: 'relative'}}>
          <Sp n="phone" w={108} h={135} k={1.9} />
          <div style={{position: 'absolute', left: 230, top: 40, background: WHITE, color: BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 30, padding: '10px 16px', border: '4px solid #000', whiteSpace: 'nowrap'}}>contraseñas.txt</div>
          <div style={{position: 'absolute', left: 240, top: 120, fontFamily: MONO, fontSize: 26, color: '#bbb', lineHeight: 1.4, background: '#000c', padding: '8px 14px'}}>correo: lucas2001<br />banco: lucas2001</div>
        </div>
      </Pop>
      <Pop at={s('celular', 0.05)} out={s('seg2', -0.15)} style={{left: 780, top: 440}}><Sp n="lock_broken" w={108} h={108} k={1.3} /></Pop>
      <Mask lines={['¿LA MISMA', 'PARA TODO?']} at={s('seg2', -0.05)} out={s('seg3', -0.2)} size={110} top={150} colors={[WHITE, RED]} stagger={5} />
      {f >= s('seg2', 0.1) && f < s('seg3', -0.1) && (
        <div style={{position: 'absolute', top: 430, left: 90, right: 90}}>
          {['CORREO', 'BANCO', 'REDES', 'TRABAJO'].map((n, i) => {
            const at = s('seg2', 0.1) + i * 3;
            const p = spring({frame: f - at, fps: FPS, config: {damping: 14}});
            return f >= at ? <div key={n} style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 700, fontSize: 36, color: WHITE, background: '#000d', borderLeft: `8px solid ${RED}`, padding: '10px 20px', marginBottom: 10, transform: `translateX(${(1 - p) * -120}px)`, opacity: p}}><span>{n}</span><span style={{color: RED}}>lucas2001</span></div> : null;
          })}
        </div>
      )}
      <Flash at={s('todo')} color={RED} max={0.35} dur={8} />

      {/* ===== 2. GESTOR ===== */}
      <Mask lines={['UN GESTOR DE', 'CONTRASEÑAS']} at={s('seg3', -0.05)} out={s('distinta', -0.15)} size={96} top={170} colors={[WHITE, NEON]} stagger={5} />
      <Mask lines={['UNA DISTINTA', 'Y SEGURA', 'PARA CADA CUENTA']} at={s('distinta', -0.05)} out={s('seg4', -0.15)} size={84} top={150} colors={[WHITE, NEON, WHITE]} stagger={s('segura') - s('distinta')} />
      {f >= s('distinta') && f < s('seg5', -0.15) && (
        <div style={{position: 'absolute', top: 540, left: 70, right: 70, display: 'flex', flexWrap: 'wrap', gap: 22, justifyContent: 'center'}}>
          {['#ff6b6b', '#6bc6ff', '#c06bff', '#ffb36b', '#6bffb0', '#ff6bd5'].map((c, i) => {
            const at = s('distinta') + Math.round(i * (s('cada', 0.4) - s('distinta')) / 6);
            const p = spring({frame: f - at, fps: FPS, config: {damping: 12}});
            const fade = f >= s('una', -0.1) ? interpolate(f, [s('una', -0.1), s('una', 0.2)], [1, 0.25], clamp) : 1;
            return f >= at ? <div key={i} style={{transform: `scale(${p}) rotate(${(i % 2 ? 1 : -1) * 8}deg)`, opacity: fade, filter: `drop-shadow(0 0 0 ${c})`}}><Sp n="key" w={126} h={54} k={1.2} style={{filter: `drop-shadow(0 0 0 ${c}) hue-rotate(${i * 60}deg) saturate(3)`}} /></div> : null;
          })}
        </div>
      )}
      <Mask lines={['Y TÚ SOLO', 'RECUERDAS UNA']} at={s('seg4', -0.05)} out={s('seg5', -0.15)} size={96} top={150} colors={[WHITE, NEON]} stagger={s('una') - s('seg4') - 4} />
      <Pop at={s('una', -0.05)} out={s('seg5', -0.15)} style={{left: 345, top: 420}}>
        <div style={{textAlign: 'center'}}>
          <Sp n="key_master" w={126} h={54} k={3.1} style={{filter: `drop-shadow(0 0 22px ${NEON})`}} />
          <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 34, color: NEON, marginTop: 14}}>CONTRASEÑA MAESTRA</div>
        </div>
      </Pop>

      {/* ===== 3. VAULTWARDEN ===== */}
      <Mask lines={['VAULTWARDEN']} at={s('vw', -0.05)} out={s('seg7', -0.25)} size={116} top={70} color={BWL} ls={-4} />
      <Win at={s('seg6', -0.15)} out={s('seg7', -0.3)} x={60} y={230} w={960} h={52 + 720} title="Vaultwarden · localhost" accent={BW}>
        <Sequence from={s('seg6', -0.15)} layout="none"><OffthreadVideo src={staticFile('clipA_web.mp4')} muted style={{width: 960, marginTop: -110}} /></Sequence>
      </Win>
      <div style={{position: 'absolute', top: 1030, left: 60, right: 60, display: 'flex', flexWrap: 'wrap'}}>
        {f >= s('propio1') - 1 && f < s('seg7') && (
          <>
            <Chip at={s('propio1')} out={s('seg7', -0.3)} text="TU PROPIO GESTOR" size={32} />
            <Chip at={s('servidor1', -0.1)} out={s('seg7', -0.3)} text="EN TU PROPIO SERVIDOR" size={32} bg={WHITE} />
          </>
        )}
      </div>

      {/* ===== 4. APPS BITWARDEN ===== */}
      <Win at={s('seg7', -0.15)} out={s('seg10', -0.25)} x={136} y={60} w={808} h={52 + 820} title="Bitwarden · autoalojado" accent={BW}>
        <Sequence from={s('seg7', -0.15)} layout="none"><OffthreadVideo src={staticFile('clipB_ext.mp4')} muted style={{width: 808, marginTop: -60}} /></Sequence>
      </Win>
      <div style={{position: 'absolute', top: 955, left: 60, right: 60}}>
        {f >= s('oficiales') - 1 && f < s('seg10') && <Chip at={s('oficiales')} out={s('seg10', -0.3)} text="APPS OFICIALES DE BITWARDEN" size={36} bg={BW} fg={WHITE} />}
      </div>
      {f >= s('extension', -0.1) && f < s('seg10', -0.15) && (
        <div style={{position: 'absolute', top: 1050, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 70, alignItems: 'flex-end', opacity: interpolate(f, [s('seg10', -0.35), s('seg10', -0.15)], [1, 0], clamp)}}>
          {[['ext', 117, 90, 'NAVEGADOR', s('extension')], ['phone', 108, 135, 'CELULAR', s('celular2')], ['pc', 144, 99, 'COMPU', s('compu')]].map(([n, w, h, l, at]: any) => {
            const p = spring({frame: f - at, fps: FPS, config: {damping: 11}});
            return <div key={n} style={{textAlign: 'center', transform: `scale(${f >= at ? p : 0})`}}><Sp n={n} w={w} h={h} k={1.15} /><div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, color: WHITE, marginTop: 10}}>{l}</div></div>;
          })}
        </div>
      )}

      {/* ===== 5. GUARDO + AUTOLLENADO ===== */}
      <Win at={s('seg10', -0.15)} out={s('seg10', 2.25)} x={60} y={120} w={960} h={52 + 760} title="Vaultwarden · nuevo login" accent={BW}>
        <Sequence from={s('seg10', -0.15)} layout="none"><OffthreadVideo src={staticFile('clipC_save.mp4')} muted style={{width: 960}} /></Sequence>
      </Win>
      <div style={{position: 'absolute', top: 960, left: 60, right: 60, display: 'flex', flexWrap: 'wrap'}}>
        {f >= s('guardo') - 1 && f < s('seg10', 2.4) && <Chip at={s('guardo')} out={s('seg10', 2.2)} text="GUARDO: «DEMO»" size={38} />}
      </div>
      <Win at={s('seg10', 2.3)} out={s('seg11', -0.25)} x={60} y={120} w={960} h={52 + 760} title="Extensión → autorrellenar" accent={NEON}>
        <Autofill />
      </Win>
      <Mask lines={['SE LLENA SOLA']} at={s('llena', -0.05)} out={s('seg11', -0.3)} size={88} top={960} color={NEON} />

      {/* ===== 6. GENERADOR ===== */}
      <Win at={s('seg11', -0.15)} out={s('seg12', -0.25)} x={60} y={120} w={960} h={52 + 760} title="Generador de contraseñas" accent={BW}>
        <Sequence from={s('seg11', -0.15)} layout="none"><OffthreadVideo src={staticFile('clipD_gen.mp4')} muted style={{width: 960}} /></Sequence>
      </Win>
      <div style={{position: 'absolute', top: 960, left: 60, right: 60, display: 'flex', flexWrap: 'wrap'}}>
        {f >= s('larga') - 1 && f < s('seg12') && (
          <>
            <Chip at={s('larga')} out={s('seg12', -0.3)} text="LARGA" size={34} />
            <Chip at={s('simbolos')} out={s('seg12', -0.3)} text="CON SÍMBOLOS" size={34} bg={WHITE} />
            <Chip at={s('imposible')} out={s('seg12', -0.3)} text="IMPOSIBLE DE ADIVINAR" size={34} bg={RED} fg={WHITE} />
          </>
        )}
      </div>

      {/* ===== 7. CIFRADO ===== */}
      {f >= s('seg12', -0.1) && f < s('seg14', -0.1) && (() => {
        const out = interpolate(f, [s('seg14', -0.35), s('seg14', -0.1)], [0, 1], clamp);
        const pIn = spring({frame: f - s('seg12', -0.1), fps: FPS, config: {damping: 14}});
        const locked = f >= s('cifra', 0.1);
        const travel = interpolate(f, [s('servidor3', -0.6), s('servidor3', 0.05)], [0, 1], {...clamp, easing: ease});
        const readTry = f >= s('nadie', -0.1);
        return (
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 960, opacity: 1 - out}}>
            <div style={{position: 'absolute', left: 50, top: 450, textAlign: 'center', width: 340, transform: `translateX(${(1 - pIn) * -500}px)`}}>
              <Sp n="pc" w={144} h={99} k={2.2} />
              <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 36, color: NEON, marginTop: 12}}>TU EQUIPO</div>
            </div>
            <div style={{position: 'absolute', right: 60, top: 400, textAlign: 'center', width: 320, transform: `translateX(${(1 - pIn) * 500}px)`}}>
              <div style={{width: 230, height: 270, margin: '0 auto', background: '#1a1a22', border: '7px solid #000', boxShadow: 'inset 0 0 0 5px #2c2c34', paddingTop: 8}}>
                {[0, 1, 2, 3].map((i) => <div key={i} style={{margin: '18px 22px 0', height: 36, background: '#0d0d12', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: 8}}><div style={{width: 14, height: 14, background: f % (14 + i * 3) < 7 ? GREEN : '#174d2a'}} /></div>)}
              </div>
              <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 36, color: WHITE, marginTop: 12}}>SERVIDOR</div>
            </div>
            {(() => {
              const x = 70 + travel * 560, y = 330 - Math.sin(travel * Math.PI) * 70;
              return (
                <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, background: '#000', border: `5px solid ${locked ? NEON : WHITE}`, padding: '12px 18px', boxShadow: locked ? `0 0 24px ${NEON}66` : undefined}}>
                  <Sp n={locked ? 'lock' : 'lock_open'} w={locked ? 90 : 108} h={117} k={0.5} />
                  {locked ? <Scrambled text="banco:lucas" f={f} seed={3} color={NEON} size={36} /> : <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 36, color: WHITE}}>banco:lucas</span>}
                </div>
              );
            })()}
            {readTry && <div style={{position: 'absolute', right: 130, top: 760, fontFamily: ARCH, fontWeight: 800, fontSize: 96, color: RED, transform: `rotate(${Math.sin(f / 3) * 6}deg)`}}>???</div>}
            {f >= s('maestra1', -0.05) && (
              <Pop at={s('maestra1', -0.05)} style={{left: 110, top: 760}}>
                <div style={{textAlign: 'center'}}><Sp n="key_master" w={126} h={54} k={1.7} style={{filter: `drop-shadow(0 0 14px ${NEON})`}} /><div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, color: NEON, marginTop: 6}}>SOLO TÚ</div></div>
              </Pop>
            )}
          </div>
        );
      })()}
      <Mask lines={['SE CIFRA EN TU EQUIPO']} at={s('cifra', -0.05)} out={s('maestra1', -0.25)} size={74} top={110} color={NEON} />
      <Mask lines={['NADIE LO PUEDE LEER']} at={s('nadie', -0.05)} out={s('seg14', -0.3)} size={80} top={110} colors={[RED]} />
      <Flash at={s('cifra', 0.1)} color={NEON} max={0.25} dur={6} />

      {/* ===== 8. OJO ===== */}
      {f >= s('ojo', -0.05) && f < s('seg16', -0.1) && (() => {
        const p = spring({frame: f - s('ojo', -0.05), fps: FPS, config: {damping: 9, stiffness: 240}});
        const out = interpolate(f, [s('seg16', -0.35), s('seg16', -0.1)], [0, 1], clamp);
        return (
          <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', opacity: 1 - out}}>
            <div style={{display: 'inline-flex', alignItems: 'center', gap: 26, transform: `scale(${2 - p})`}}>
              <Sp n="warn" w={126} h={108} k={1.15} style={{opacity: f % 10 < 6 ? 1 : 0.55}} />
              <span style={{fontFamily: ARCH, fontWeight: 800, fontSize: 150, color: RED, letterSpacing: -4}}>OJO</span>
            </div>
          </div>
        );
      })()}
      <Flash at={s('ojo')} color={RED} max={0.45} dur={9} />
      <Mask lines={['SI OLVIDAS LA', 'CONTRASEÑA MAESTRA']} at={s('olvida', -0.1)} out={s('nohay', -0.15)} size={68} top={330} colors={[WHITE, NEON]} stagger={s('maestra2') - s('olvida') - 3} />
      {f >= s('nohay', -0.05) && f < s('seg16', -0.1) && (() => {
        const p = spring({frame: f - s('nohay', -0.05), fps: FPS, config: {damping: 13}});
        const cross = interpolate(f, [s('olvide', 0.3), s('olvide', 0.55)], [0, 1], clamp);
        return (
          <div style={{position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', transform: `translateY(${(1 - p) * 60}px)`, opacity: p}}>
            <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 84, color: WHITE}}>NO HAY</div>
            <div style={{position: 'relative', display: 'inline-block', marginTop: 16, background: '#111a2e', border: `4px solid ${BWL}`, padding: '16px 30px', fontFamily: MONO, fontWeight: 700, fontSize: 40, color: BWL}}>
              «OLVIDÉ MI CONTRASEÑA»
              <div style={{position: 'absolute', left: -10, right: -10, top: '50%', height: 12, background: RED, transform: `scaleX(${cross}) rotate(-4deg)`, transformOrigin: 'left'}} />
            </div>
          </div>
        );
      })()}
      <Mask lines={['Y HAZ COPIAS', 'DE SEGURIDAD']} at={s('seg16', -0.05)} out={s('seg17', -0.25)} size={100} top={150} colors={[WHITE, NEON]} stagger={s('seguridad') - s('seg16') - 4} />
      {f >= s('copias') && f < s('seg17', -0.1) && (
        <div style={{position: 'absolute', top: 430, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 30}}>
          {[0, 1, 2].map((i) => {
            const at = s('copias') + i * 5;
            const p = spring({frame: f - at, fps: FPS, config: {damping: 11}});
            return f >= at ? <div key={i} style={{transform: `scale(${p})`, textAlign: 'center'}}><div style={{width: 120, height: 120, background: i === 0 ? NEON : '#2c2c34', border: '6px solid #000', position: 'relative'}}><div style={{position: 'absolute', left: 22, top: 0, width: 64, height: 40, background: i === 0 ? '#9aa800' : '#1a1a22'}} /><div style={{position: 'absolute', left: 16, bottom: 12, right: 16, height: 40, background: WHITE}} /></div><div style={{fontFamily: MONO, fontWeight: 700, fontSize: 24, color: WHITE, marginTop: 8}}>COPIA {i + 1}</div></div> : null;
          })}
        </div>
      )}

      {/* ===== 9. LAPTOP / HTTPS / SERVIDOR ===== */}
      <div style={{position: 'absolute', top: 150, left: 60, right: 60}}>
        {f >= s('seg17', -0.05) && f < s('seg18') && (
          <>
            <Chip at={s('seg17')} out={s('seg18', -0.3)} text="POR AHORA:" size={40} bg={WHITE} />
            <Chip at={s('laptop', -0.05)} out={s('seg18', -0.3)} text="LAPTOP · DOCKER" size={56} />
          </>
        )}
      </div>
      <Mask lines={['FUERA DE CASA', 'NECESITA HTTPS']} at={s('fuera', -0.1)} out={s('viene', -0.2)} size={92} top={150} colors={[WHITE, NEON]} stagger={s('https') - s('fuera') - 4} />
      <Pop at={s('https', 0.0)} out={s('viene', -0.2)} style={{left: 468, top: 400}}><Sp n="lock" w={90} h={117} k={1.6} style={{filter: `drop-shadow(0 0 16px ${NEON})`}} /></Pop>
      <Mask lines={['ESO VIENE CON', 'EL SERVIDOR']} at={s('viene', -0.1)} out={s('seg19', -0.25)} size={92} top={150} colors={[WHITE, NEON]} stagger={s('servidor4') - s('viene') - 4} />
      {f >= s('servidor4', -0.1) && f < s('seg19', -0.1) && (() => {
        const p = spring({frame: f - s('servidor4', -0.1), fps: FPS, config: {damping: 13}});
        const x = 1200 - p * 760;
        return (
          <div style={{position: 'absolute', left: x, top: 440, display: 'flex', alignItems: 'center', gap: 20}}>
            <Sp n="cart" w={126} h={90} k={1.5} style={{transform: `translateY(${Math.abs(Math.sin(f / 3)) * -6}px)`}} />
            <div style={{background: NEON, color: BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 34, padding: '8px 14px', boxShadow: '6px 6px 0 #000'}}>PC 2DA MANO</div>
          </div>
        );
      })()}

      {/* ===== 10. CTA ===== */}
      <Mask lines={['¿TÚ DÓNDE GUARDAS', 'TUS CONTRASEÑAS?']} at={s('tu', -0.05)} out={ENDCARD - 8} size={86} top={160} colors={[WHITE, NEON]} stagger={F(0.55)} />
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

      {/* series badge */}
      {f < ENDCARD && <div style={{position: 'absolute', top: 36, left: 36, background: NEON, color: BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 24, padding: '6px 12px', opacity: interpolate(f, [4, 12], [0, 1], clamp)}}>SELF-HOSTING · EP05</div>}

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
  const keys = (a: number, b: number, step = 3, vol = 0.28) => Array.from({length: Math.max(0, Math.floor((b - a) / step))}, (_, i) => <SFX key={'k' + a + i} at={a + i * step} src={'key' + (i % 3)} vol={vol} />);
  const musicVol = (f: number) => {
    let v = 0.13;
    if (f >= ENDCARD) v = 0.2;
    return v * interpolate(f, [0, 10, END - 25, END - 2], [0, 1, 1, 0], clamp);
  };
  const a0 = s('seg10', 2.35);
  return (
    <>
      <Audio src={staticFile('vo_trim.wav')} volume={1} />
      <Audio src={staticFile('chiptune_loop.wav')} volume={musicVol} loop />
      <SFX at={0} src="glitch" vol={0.4} />
      <SFX at={2} src="bells" vol={0.35} />
      <SFX at={s('donde', -0.08)} src="impact" vol={0.6} />
      <SFX at={s('donde', 0.42)} src="zing" vol={0.3} />
      <SFX at={s('seg1', -0.1)} src="whoosh_fast" vol={0.45} />
      <SFX at={s('nota', -0.05)} src="pop" vol={0.5} />
      <SFX at={s('celular', 0.05)} src="error" vol={0.35} />
      <SFX at={s('seg2', -0.1)} src="whoosh_fast" vol={0.4} />
      {[0, 1, 2, 3].map((i) => <SFX key={'r' + i} at={s('seg2', 0.1) + i * 3} src="blip" vol={0.35} />)}
      <SFX at={s('todo')} src="sub_drop" vol={0.5} />
      <SFX at={s('seg3', -0.1)} src="whoosh" vol={0.45} />
      {Array.from({length: 6}, (_, i) => <SFX key={'kk' + i} at={s('distinta') + Math.round(i * (s('cada', 0.4) - s('distinta')) / 6)} src="mallet" vol={0.3} />)}
      <SFX at={s('una', -0.05)} src="success" vol={0.45} />
      <SFX at={s('seg5', -0.15)} src="whoosh" vol={0.5} />
      <SFX at={s('vw', -0.05)} src="impact" vol={0.75} />
      <SFX at={s('propio1')} src="pop" vol={0.45} />
      <SFX at={s('servidor1', -0.1)} src="pop" vol={0.45} />
      <SFX at={s('seg7', -0.15)} src="whoosh_fast" vol={0.45} />
      <SFX at={s('oficiales')} src="blip" vol={0.45} />
      <SFX at={s('extension')} src="pop" vol={0.45} />
      <SFX at={s('celular2')} src="pop" vol={0.45} />
      <SFX at={s('compu')} src="pop" vol={0.45} />
      <SFX at={s('seg10', -0.15)} src="whoosh_fast" vol={0.45} />
      <SFX at={s('guardo')} src="blip" vol={0.45} />
      {keys(s('seg10', 0.3), s('seg10', 1.9), 3, 0.25)}
      <SFX at={s('seg10', 2.25)} src="whoosh_fast" vol={0.45} />
      <SFX at={a0 + 6} src="notify" vol={0.4} />
      <SFX at={a0 + 16} src="tick" vol={0.6} />
      {keys(a0 + 20, a0 + 32, 2, 0.22)}
      <SFX at={a0 + 38} src="tick" vol={0.6} />
      <SFX at={a0 + 44} src="success" vol={0.5} />
      <SFX at={s('llena', -0.05)} src="zing" vol={0.3} />
      <SFX at={s('seg11', -0.15)} src="whoosh_fast" vol={0.45} />
      <SFX at={s('larga')} src="blip" vol={0.45} />
      <SFX at={s('simbolos')} src="blip" vol={0.45} />
      <SFX at={s('imposible')} src="impact" vol={0.45} />
      <SFX at={s('seg12', -0.12)} src="whoosh" vol={0.45} />
      <SFX at={s('cifra', 0.1)} src="lock" vol={0.7} />
      <SFX at={s('servidor3', -0.6)} src="zing" vol={0.35} />
      <SFX at={s('servidor3', 0.05)} src="pop" vol={0.45} />
      <SFX at={s('maestra1', -0.05)} src="mallet_hi" vol={0.45} />
      <SFX at={s('nadie', -0.05)} src="error" vol={0.4} />
      <SFX at={s('ojo', -0.6)} src="riser" vol={0.35} />
      <SFX at={s('ojo')} src="impact" vol={0.8} />
      <SFX at={s('ojo')} src="error" vol={0.35} />
      <SFX at={s('olvida', -0.1)} src="zing" vol={0.3} />
      <SFX at={s('nohay', -0.05)} src="whoosh_fast" vol={0.4} />
      <SFX at={s('olvide', 0.3)} src="glitch" vol={0.4} />
      <SFX at={s('seg16', -0.05)} src="whoosh_fast" vol={0.4} />
      {[0, 1, 2].map((i) => <SFX key={'c' + i} at={s('copias') + i * 5} src="pop" vol={0.4} />)}
      <SFX at={s('seg17', -0.12)} src="whoosh" vol={0.45} />
      <SFX at={s('seg17')} src="blip" vol={0.45} />
      <SFX at={s('laptop', -0.05)} src="pop" vol={0.5} />
      {keys(s('docker'), s('docker', 0.6), 3, 0.25)}
      <SFX at={s('fuera', -0.1)} src="whoosh_fast" vol={0.4} />
      <SFX at={s('https')} src="lock" vol={0.6} />
      <SFX at={s('viene', -0.1)} src="whoosh_fast" vol={0.4} />
      <SFX at={s('servidor4', -0.1)} src="zing" vol={0.35} />
      <SFX at={s('tu', -0.1)} src="whoosh" vol={0.45} />
      <SFX at={s('tu', -0.05)} src="impact" vol={0.55} />
      <SFX at={s('teleo')} src="blip" vol={0.5} />
      <SFX at={ENDCARD} src="glitch" vol={0.4} />
      <SFX at={ENDCARD + 2} src="bells" vol={0.4} />
      <SFX at={ENDCARD + 4} src="success" vol={0.4} />
    </>
  );
};
