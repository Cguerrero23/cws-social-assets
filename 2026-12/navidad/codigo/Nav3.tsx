import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, spring, interpolate, Easing} from 'remotion';
import '@fontsource/archivo/800.css';
import '@fontsource/space-mono/700.css';
import '@fontsource/poppins/600.css';
import raw from './nav3.json';

const D = raw as any;
const FPS = 30;
const F = (s: number) => Math.round(s * FPS);
const {R0, T2, T3, GL, TG, EC, END} = D;
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const out3 = Easing.bezier(0.16, 1, 0.3, 1);
const NEON = '#E8FF00', BLACK = '#0a0a0a', WHITE = '#f6f6f2', RED = '#ff4242', CYAN = '#3fe0ff', GREEN = '#3bff7a', GOLD = '#ffc94d';
const ARCH = 'Archivo, sans-serif', MONO = '"Space Mono", monospace', POP = 'Poppins, sans-serif';
const PX = 'voz_pixel', A = 'NAV_toma_camara', B = 'NAV_toma_camara02', C = 'NAV_toma_camara03', G = 'NAV_glitch';
const word = (take: string, p: string, k = 0) => D.words.filter((x: any) => x.take === take && x.w.replace(/[¡¿]/g, '').toLowerCase().startsWith(p))[k];
const S = (take: string, p: string, k = 0): number => word(take, p, k).s;

/* ------------------------------------------------ camera helpers */
const camAt = (f: number): number[] => D.cam[Math.max(0, Math.min(D.cam.length - 1, f))];

/* ------------------------------------------------ snow */
const PixelSnow: React.FC<{n?: number; op?: number}> = ({n = 40, op = 0.8}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const sp = 2 + (i % 5) * 0.8, y = ((i * 211 + f * sp * 2) % 2040) - 60, x = ((i * 137) % 1080) + Math.sin((f + i * 9) / 14) * 22, s = 8 + (i % 3) * 6;
        return <div key={i} style={{position: 'absolute', left: Math.round(x / 6) * 6, top: Math.round(y / 6) * 6, width: s, height: s, background: WHITE, opacity: op * (0.35 + (i % 3) * 0.2)}} />;
      })}
    </AbsoluteFill>
  );
};
// big out-of-focus flakes close to the lens: they move more than the room when the camera zooms, and never cross the face
const LensSnow: React.FC = () => {
  const f = useCurrentFrame();
  if (f < F(R0) + 14 || f >= F(GL)) return null;
  const s = Math.pow(camAt(f)[0] / 1.15, 1.5);
  const k = camAt(f)[0] / 1.08, mask = `radial-gradient(ellipse ${430 * k}px ${620 * k}px at 540px 740px, transparent 72%, #000 100%)`;
  return (
    <AbsoluteFill style={{WebkitMaskImage: mask, maskImage: mask, opacity: interpolate(f, [F(R0) + 14, F(R0) + 34], [0, 1], clamp)}}>
      {Array.from({length: 12}, (_, i) => {
        const v = 7 + (i % 4) * 1.7, y0 = ((i * 397 + f * v) % 2200) - 140, x0 = ((i * 283) % 1080) + Math.sin(f / 26 + i * 1.7) * 38, z = 11 + (i % 4) * 5;
        const x = 540 + (x0 - 540) * s, y = 960 + (y0 - 960) * s;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: z * s, height: z * s, borderRadius: '50%', background: '#fff', opacity: 0.55 + (i % 3) * 0.1, filter: `blur(${2.2 + (i % 3) * 0.9}px)`}} />;
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ pixel character */
const pixWords = D.words.filter((x: any) => x.take === PX);
const PixelScene: React.FC<{cam: number[]}> = ({cam}) => {
  const f = useCurrentFrame(), t = f / FPS, [a, tx, ty] = cam;
  const mouth = D.mouth[f] ?? 'closed';
  const arm = t < 0.28 ? 'down' : t < 1.35 ? (Math.floor(f / 4) % 2 ? 'wave' : 'up') : t >= S(PX, 'dejo') - 0.12 ? 'point' : t >= S(PX, 'imagen') - 0.1 && t < word(PX, 'artificial').e ? 'mid' : 'down';
  const wide = (t >= S(PX, 'artificial') && t < word(PX, 'artificial').e + 0.25) || t >= S(PX, 'verdad') - 0.05;
  const eyes = wide ? 'wide' : f % 74 < 4 && f > 10 ? 'blink' : 'open';
  // little hop on every word, so the body speaks too
  const hop = pixWords.reduce((m: number, w: any) => (t >= w.s && w.e - w.s > 0.16 ? Math.max(m, Math.exp(-(t - w.s) / 0.1) * Math.min(1, (t - w.s) / 0.035)) : m), 0);
  return (
    <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${a})`}}>
      <Img src={staticFile('room.png')} style={{position: 'absolute'}} />
      <Img src={staticFile('laptop.png')} style={{position: 'absolute'}} />
      <div style={{position: 'absolute', left: 846, top: 801, width: 198, height: 153, overflow: 'hidden'}}><Img src={staticFile('scr_term.png')} /></div>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${Math.sin(f / 9) * 3 - hop * 9}px)`}}>
        <Img src={staticFile(`body_${mouth}_${eyes}.png`)} style={{position: 'absolute'}} />
        <Img src={staticFile(`arm_${arm}.png`)} style={{position: 'absolute'}} />
      </div>
    </AbsoluteFill>
  );
};
const PixelIntro: React.FC = () => {
  const f = useCurrentFrame();
  const last = F(R0) - 1, c0 = camAt(f), c1 = f < last ? camAt(f + 1) : c0.map((v, i) => 2 * v - camAt(f - 1)[i]);
  const fast = Math.abs(c1[0] / c0[0] - 1) > 0.012;
  const n = fast ? 6 : 1;                                        // accumulate sub-frames = real motion blur on the zooms
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const u = n === 1 ? 0 : (i / n) * 0.7;
        return <AbsoluteFill key={i} style={{opacity: 1 / (i + 1)}}><PixelScene cam={c0.map((v, j) => v + (c1[j] - v) * u)} /></AbsoluteFill>;
      })}
    </>
  );
};

/* ------------------------------------------------ words that land exactly when they are said */
type KW = {t: string; at: number; c?: string};
type Row = {size: number; words: KW[]; lh?: number; mt?: number};
const Kinetic: React.FC<{rows: Row[]; top: number; out: number; exit?: 'up' | 'zoom'; glitch?: boolean}> = ({rows, top, out, exit = 'up', glitch}) => {
  const f = useCurrentFrame(), first = Math.min(...rows.flatMap((r) => r.words.map((w) => w.at)));
  if (f < F(first) - 2 || f >= F(out) + 5) return null;
  const q = interpolate(f, [F(out), F(out) + 5], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const life = (f - F(first)) / FPS;
  const tf = exit === 'zoom' ? `scale(${1 + life * 0.018 + q * 0.7})` : `translateY(${-q * 90}px) scale(${1 + life * 0.018})`;
  return (
    <div style={{position: 'absolute', top, left: 30, right: 30, textAlign: 'center', transform: tf, transformOrigin: '50% 0%', opacity: 1 - q, filter: q > 0 ? `blur(${q * 10}px)` : undefined}}>
      {rows.map((r, i) => (
        <div key={i} style={{fontFamily: ARCH, fontWeight: 800, fontSize: r.size, lineHeight: r.lh ?? 0.98, marginTop: r.mt ?? 0, textTransform: 'uppercase', letterSpacing: r.size > 140 ? -8 : -2.5, whiteSpace: 'nowrap'}}>
          {r.words.map((w, j) => {
            const d = f - (F(w.at) - 1), p = d < 0 ? 0 : spring({frame: d, fps: FPS, config: {damping: 12.5, stiffness: 260, mass: 0.7}});
            const g = glitch && d >= 0 && (d < 3 || (d > 14 && (f + j * 5) % 19 < 2));
            const sh = r.size > 140 ? '0 10px 34px rgba(0,0,0,.65), 0 3px 0 rgba(0,0,0,.55)' : '0 6px 20px rgba(0,0,0,.8), 0 2px 0 rgba(0,0,0,.6)';
            return (
              <span key={j} style={{display: 'inline-block', marginRight: j < r.words.length - 1 ? '0.24em' : 0, color: w.c ?? WHITE, opacity: d < 0 ? 0 : Math.min(1, 0.35 + d * 0.33),
                transform: `translate(${g ? (f % 2 ? 12 : -12) : 0}px, ${(1 - p) * 46}px) scale(${0.62 + 0.38 * p})`, filter: d >= 0 && d < 4 ? `blur(${(4 - d) * 2.2}px)` : undefined, textShadow: g ? `-8px 0 ${RED}, 8px 0 ${CYAN}` : sh}}>{w.t}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------ captions */
const Caption: React.FC = () => {
  const f = useCurrentFrame(), t = (f + 0.5) / FPS;
  const c = D.caps.find((x: any) => t >= x.s - 0.03 && t < x.e);
  if (!c || t >= EC) return null;
  const p = spring({frame: f - F(c.s - 0.03), fps: FPS, config: {damping: 15, stiffness: 300}});
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1488, textAlign: 'center', transform: `translateY(${(1 - p) * 14}px) scale(${0.94 + 0.06 * p})`, opacity: Math.min(1, 0.4 + p)}}>
      <span style={{fontFamily: POP, fontWeight: 600, fontSize: 52, lineHeight: 1.15, color: WHITE, textShadow: '0 3px 14px rgba(0,0,0,.95), 0 0 3px #000, 0 1px 1px #000'}}>{c.text}</span>
    </div>
  );
};

/* ------------------------------------------------ one status chip that keeps flipping: IA -> real -> log -> 2027 */
const Chip: React.FC<{from: number; to: number; kind: 'neon' | 'line' | 'term' | 'red'; children: React.ReactNode}> = ({from, to, kind, children}) => {
  const f = useCurrentFrame();
  if (f < F(from) || f >= F(to)) return null;
  const p = spring({frame: f - F(from), fps: FPS, config: {damping: 13, stiffness: 230}}), q = interpolate(f, [F(to) - 5, F(to)], [0, 1], clamp);
  const look: React.CSSProperties = kind === 'neon' ? {background: NEON, color: BLACK, boxShadow: '7px 7px 0 #000'} : {background: 'rgba(8,8,10,.86)', color: kind === 'red' ? RED : kind === 'term' ? NEON : WHITE, border: `3px solid ${kind === 'red' ? RED : kind === 'line' ? NEON : 'rgba(232,255,0,.35)'}`};
  return (
    <div style={{position: 'absolute', top: 196, left: 0, right: 0, textAlign: 'center', perspective: 900}}>
      <span style={{display: 'inline-block', fontFamily: MONO, fontWeight: 700, fontSize: kind === 'term' || kind === 'red' ? 32 : 36, padding: '12px 24px', whiteSpace: 'nowrap', transform: `rotateX(${(1 - p) * 90 - q * 90}deg) scale(${0.9 + 0.1 * p})`, opacity: 1 - q * 0.6, ...look}}>{children}</span>
    </div>
  );
};

/* ------------------------------------------------ callouts "imagen / voz = IA" */
const Tag: React.FC<{at: number; out: number; side: -1 | 1; icon: string; label: string}> = ({at, out, side, icon, label}) => {
  const f = useCurrentFrame();
  if (f < F(at) - 1 || f >= F(out) + 6) return null;
  const p = spring({frame: f - F(at) + 1, fps: FPS, config: {damping: 12, stiffness: 220}}), q = interpolate(f, [F(out), F(out) + 6], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const k = spring({frame: f - F(at) - 5, fps: FPS, config: {damping: 9, stiffness: 260}});
  return (
    <div style={{position: 'absolute', top: 1236, left: side < 0 ? 52 : undefined, right: side > 0 ? 52 : undefined, display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(8,8,10,.88)', border: `3px solid ${NEON}`, padding: '14px 18px 14px 22px',
      transform: `translateX(${side * ((1 - p) * 620 + q * 700)}px) rotate(${side * (2 - 2 * p) * 4}deg)`}}>
      <span style={{fontSize: 54, lineHeight: 1}}>{icon}</span>
      <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 50, color: WHITE}}>{label}</span>
      <span style={{fontFamily: ARCH, fontWeight: 800, fontSize: 58, lineHeight: 1, color: BLACK, background: NEON, padding: '6px 12px', transform: `scale(${k})`, display: 'inline-block'}}>IA</span>
    </div>
  );
};

/* ------------------------------------------------ episode cards */
const EPS: [string, string, string, number][] = [['nav_ep02.mp4', 'GOOGLE PHOTOS', 'google', -5], ['nav_ep03.mp4', 'NETFLIX', 'netflix', 0], ['nav_ep04.mp4', 'SPOTIFY', 'spotify', 5]];
const Cards: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, starts = EPS.map(([, , w]) => S(A, w) - 0.14);
  if (t < starts[0] - 0.05 || f >= F(T2)) return null;
  const whip = Math.max(1, camAt(f)[0] / camAt(F(17.86))[0]);      // the cards ride the same whip zoom as the camera
  const push = t > 17.86 ? whip : 1;
  return (
    <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 800px', filter: push > 1.02 ? `blur(${(push - 1) * 26}px)` : undefined}}>
      {EPS.map(([src, name, , rot], i) => {
        const at = F(starts[i]);
        if (f < at) return null;
        const p = spring({frame: f - at, fps: FPS, config: {damping: 13, stiffness: 170, mass: 0.8}});
        const nxt = i < 2 ? interpolate(t, [starts[i + 1], starts[i + 1] + 0.25], [1, 0], {...clamp, easing: out3}) : interpolate(t, [17.25, 17.5], [1, 0], clamp);
        const act = Math.max(nxt, interpolate(t, [17.3, 17.55], [0, 0.55], clamp)), sc = 0.955 + 0.075 * act, fl = Math.sin(f / 17 + i * 2) * 5;
        return (
          <div key={name} style={{position: 'absolute', top: 962, left: 32 + i * 326, width: 304, zIndex: act > 0.6 ? 4 : 2, transformOrigin: '50% 60%',
            transform: `translateY(${(1 - p) * 820 + fl}px) rotate(${rot * (0.45 + 0.55 * (1 - act)) + (1 - p) * 26 * (i - 1 || 0.6)}deg) scale(${sc})`}}>
            <div style={{border: `5px solid ${act > 0.35 ? NEON : 'rgba(246,246,242,.75)'}`, borderRadius: 20, overflow: 'hidden', background: '#000', boxShadow: '0 22px 44px rgba(0,0,0,.65)'}}>
              <div style={{height: 338, overflow: 'hidden', position: 'relative', filter: `brightness(${0.8 + 0.25 * act})`}}>
                <Sequence from={at} durationInFrames={F(5.4)} layout="none"><OffthreadVideo src={staticFile(src)} muted style={{width: 294, height: 523, display: 'block'}} /></Sequence>
              </div>
              <div style={{height: 54, background: act > 0.35 ? NEON : '#141414', color: act > 0.35 ? BLACK : WHITE, fontFamily: MONO, fontWeight: 700, fontSize: name.length > 9 ? 25 : 29, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap'}}>MI {name}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const ProfilePill: React.FC = () => {
  const f = useCurrentFrame(), at = F(S(A, 'hasta') + 0.05), to = F(18.0);
  if (f < at || f >= to) return null;
  const p = spring({frame: f - at, fps: FPS, config: {damping: 12, stiffness: 230}}), q = interpolate(f, [to - 4, to], [0, 1], clamp), nudge = Math.abs(Math.sin((f - at) / 7)) * 8;
  return (
    <div style={{position: 'absolute', top: 1392, left: 0, right: 0, textAlign: 'center', opacity: 1 - q, transform: `scale(${p})`}}>
      <span style={{display: 'inline-block', background: BLACK, border: `3px solid ${NEON}`, color: NEON, fontFamily: MONO, fontWeight: 700, fontSize: 31, padding: '10px 20px'}}><span style={{display: 'inline-block', transform: `translateX(${nudge}px)`, marginRight: 14}}>👉</span>MÍRALOS EN MI PERFIL</span>
    </div>
  );
};

/* ------------------------------------------------ pixel confetti for "feliz Navidad" */
const Confetti: React.FC<{at: number; y: number}> = ({at, y}) => {
  const f = useCurrentFrame(), d = (f - F(at)) / FPS;
  if (d < 0 || d > 1.7 || f >= F(GL)) return null;
  const cols = [NEON, RED, GREEN, WHITE, GOLD];
  return (
    <AbsoluteFill>
      {Array.from({length: 46}, (_, i) => {
        const an = -Math.PI / 2 + ((i / 45) * 2 - 1) * 1.45, v = 900 + ((i * 73) % 7) * 150, x = 540 + Math.cos(an) * v * d * 0.62 * (1 - d * 0.18), yy = y + Math.sin(an) * v * d * 0.72 + 1150 * d * d, z = 12 + (i % 4) * 6;
        return <div key={i} style={{position: 'absolute', left: Math.round(x / 4) * 4, top: Math.round(yy / 4) * 4, width: z, height: z, background: cols[i % 5], transform: `rotate(${(i % 2 ? 1 : -1) * d * 300}deg)`, opacity: interpolate(d, [0, 0.05, 1.1, 1.7], [0, 1, 1, 0], clamp)}} />;
      })}
    </AbsoluteFill>
  );
};

const Flash: React.FC<{at: number; c?: string; op: number; n?: number}> = ({at, c = '#fff', op, n = 5}) => {
  const f = useCurrentFrame(), d = f - F(at);
  return d < 0 || d >= n ? null : <AbsoluteFill style={{background: c, opacity: op * (1 - d / n)}} />;
};

/* ------------------------------------------------ end card */
const EndCard: React.FC = () => {
  const f = useCurrentFrame(), d = f - F(EC);
  if (d < 0) return null;
  const inn = interpolate(d, [0, 13], [0, 1], {...clamp, easing: out3}), sig = F(EC + 1.62), s2 = interpolate(f, [sig, sig + 16], [0, 1], {...clamp, easing: out3});
  const g = d < 16 && d % 4 < 2, cy = spring({frame: d - 9, fps: FPS, config: {damping: 12, stiffness: 220}}), h = spring({frame: f - sig - 3, fps: FPS, config: {damping: 13, stiffness: 200}}), h2 = spring({frame: f - sig - 9, fps: FPS, config: {damping: 13, stiffness: 200}});
  const zoom = (2.1 - 1.1 * inn) * (1 + d * 0.0006) * (1 - 0.13 * s2);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #17171d 0%, #0a0a0c 62%, #050506 100%)'}}>
      <AbsoluteFill style={{WebkitMaskImage: 'radial-gradient(ellipse 640px 620px at 540px 900px, transparent 72%, #000 100%)', maskImage: 'radial-gradient(ellipse 640px 620px at 540px 900px, transparent 72%, #000 100%)'}}><PixelSnow n={60} op={0.6} /></AbsoluteFill>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.028) 0 2px, transparent 2px 7px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 620 - 150 * s2, textAlign: 'center', transform: `scale(${zoom})`, filter: inn < 0.96 ? `blur(${(1 - inn) * 14}px)` : undefined, opacity: Math.min(1, 0.25 + inn)}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 38, color: WHITE, letterSpacing: 4}}>PRÓXIMA TEMPORADA</div>
        <div style={{fontFamily: ARCH, fontWeight: 800, fontSize: 390, lineHeight: 0.9, letterSpacing: -18, marginLeft: -18, color: WHITE, transform: g ? `translateX(${d % 8 < 4 ? 22 : -22}px) skewX(-7deg)` : undefined, textShadow: g ? `-14px 0 ${RED}, 14px 0 ${CYAN}` : '0 16px 50px rgba(0,0,0,.6)'}}>2027</div>
        <div style={{display: 'inline-block', marginTop: 14, background: NEON, color: BLACK, fontFamily: ARCH, fontWeight: 800, fontSize: 92, letterSpacing: -3, lineHeight: 1, padding: '14px 26px 16px', transform: `scale(${cy}) rotate(${(1 - cy) * -7}deg)`}}>CIBERSEGURIDAD</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1130, textAlign: 'center', opacity: Math.min(1, h * 1.4), transform: `translateY(${(1 - h) * 90}px)`}}>
        <div style={{fontFamily: POP, fontWeight: 600, fontSize: 66, color: WHITE}}>¡Feliz Navidad! 🎄</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1262, textAlign: 'center', opacity: Math.min(1, h2 * 1.4), transform: `translateY(${(1 - h2) * 90}px)`}}>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 40, color: NEON}}>SÍGUEME · @j.c_guerrero</div>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, color: 'rgba(246,246,242,.6)', marginTop: 14}}>REAL_TALK.EXE</div>
      </div>
      <Flash at={EC} op={0.55} n={5} />
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [F(END) - 9, F(END) - 1], [0, 1], clamp)}} />
    </AbsoluteFill>
  );
};

/* ================================================ composition */
export const Nav3: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const ap = S(B, 'es'), okG = S(G, 'seguro') + 0.06;
  return (
    <AbsoluteFill style={{background: BLACK, overflow: 'hidden'}}>
      {f < F(R0) && <PixelIntro />}
      {f < F(R0) && (() => { const k = camAt(f)[0], m = `radial-gradient(ellipse ${250 * k}px ${300 * k}px at 540px 830px, transparent 78%, #000 100%)`; return <AbsoluteFill style={{WebkitMaskImage: m, maskImage: m}}><PixelSnow n={40} op={0.75} /></AbsoluteFill>; })()}
      {f < F(R0) && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, transparent 52%, rgba(0,0,0,.5) 100%)'}} />}
      <Sequence from={F(R0)} durationInFrames={F(EC) - F(R0)} layout="none"><OffthreadVideo src={staticFile('nav3_plate.mp4')} muted style={{position: 'absolute', width: 1080, height: 1920}} /></Sequence>
      {f >= F(R0) && f < F(EC) && <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, transparent 54%, rgba(0,0,0,${t >= TG ? 0.62 : 0.42}) 100%), linear-gradient(180deg, transparent 58%, rgba(0,0,0,.38) 82%)`}} />}
      <LensSnow />

      {/* 1. the pixel character introduces himself */}
      <Kinetic rows={[{size: 104, words: [{t: 'Especial', at: 0.12}]}, {size: 196, lh: 0.94, words: [{t: 'Navidad', at: 0.3, c: NEON}]}]} top={1128} out={2.62} />
      <Tag at={S(PX, 'imagen')} out={6.36} side={-1} icon="🖼️" label="IMAGEN" />
      <Tag at={S(PX, 'voz')} out={6.4} side={1} icon="🎙️" label="VOZ" />
      <Chip from={S(PX, 'inteligencia') - 0.05} to={R0} kind="neon">🤖 PERSONAJE Y VOZ GENERADOS CON IA</Chip>
      <Flash at={R0} op={0.9} n={6} />

      {/* 2. the real one */}
      <Chip from={R0 + 0.42} to={13.15} kind="line">🎥 CESAR REAL · SIN IA</Chip>
      <Chip from={13.2} to={17.9} kind="term">&gt; self-hosting_2026.log</Chip>
      <Cards />
      <ProfilePill />
      <Flash at={T2} op={0.28} n={4} />

      {/* 3. what can't be self-hosted */}
      <Kinetic rows={[{size: 108, words: [{t: 'Lo', at: S(B, 'lo')}, {t: 'único', at: S(B, 'único'), c: NEON}, {t: 'que', at: S(B, 'que')}]}, {size: 82, lh: 1.1, words: [{t: 'no', at: S(B, 'no')}, {t: 'se', at: S(B, 'se')}, {t: 'puede', at: S(B, 'puede')}, {t: 'alojar', at: S(B, 'alojar')}]}]} top={1196} out={ap - 0.2} />
      <Kinetic rows={[{size: 72, words: [{t: 'es', at: ap}, {t: 'el', at: S(B, 'el')}]}, {size: 236, lh: 0.88, words: [{t: 'apoyo', at: S(B, 'apoyo'), c: NEON}]}, {size: 92, lh: 1.05, words: [{t: 'de', at: S(B, 'de')}, {t: 'ustedes', at: S(B, 'ustedes')}, {t: '💛', at: S(B, 'ustedes') + 0.2}]}]} top={1148} out={T3 - 0.17} exit="zoom" />
      <Flash at={T3} op={0.28} n={4} />

      {/* 4. thank you + merry christmas */}
      <Kinetic rows={[{size: 196, lh: 0.9, words: [{t: 'Gracias', at: S(C, 'gracias'), c: NEON}]}, {size: 88, lh: 1.08, words: [{t: 'por', at: S(C, 'por')}, {t: 'el', at: S(C, 'el')}, {t: 'apoyo', at: S(C, 'apoyo')}]}]} top={1176} out={S(C, 'por', 1) - 0.17} />
      <Kinetic rows={[{size: 92, words: [{t: 'por', at: S(C, 'por', 1)}, {t: 'estar', at: S(C, 'estar')}]}, {size: 230, lh: 0.88, words: [{t: 'aquí', at: S(C, 'aquí'), c: NEON}]}]} top={1176} out={S(C, 'y') - 0.17} />
      <Confetti at={S(C, 'navidad')} y={1330} />
      <Kinetic rows={[{size: 140, lh: 0.92, words: [{t: '¡Y', at: S(C, 'y')}, {t: 'feliz', at: S(C, 'feliz')}, {t: '🎄', at: S(C, 'navidad') + 0.12}]}, {size: 198, lh: 0.96, words: [{t: 'Navidad!', at: S(C, 'navidad'), c: NEON}]}]} top={1124} out={GL - 0.06} exit="zoom" />
      <Flash at={S(C, 'navidad')} c={NEON} op={0.16} n={6} />

      {/* 5. glitch: a peek at 2027 */}
      <Chip from={TG + 0.12} to={okG} kind="red">&gt; preview_2027.exe {f % 16 < 9 ? '▌' : ' '}</Chip>
      <Kinetic rows={[{size: 74, lh: 1.02, words: [{t: 'el', at: S(G, 'el')}, {t: 'año', at: S(G, 'año')}, {t: 'nuevo', at: S(G, 'nuevo')}, {t: 'será', at: S(G, 'será')}, {t: 'más', at: S(G, 'más')}]}, {size: 212, lh: 0.98, words: [{t: 'seguro', at: S(G, 'seguro'), c: GREEN}]}]} top={1232} out={EC - 0.12} exit="zoom" glitch />
      <Flash at={okG} c={GREEN} op={0.09} n={6} />
      {t >= okG && t < EC && (() => { const p = spring({frame: f - F(okG), fps: FPS, config: {damping: 9, stiffness: 240}}); return <div style={{position: 'absolute', top: 176, left: 0, right: 0, textAlign: 'center', fontSize: 104, lineHeight: 1, transform: `scale(${p})`, filter: 'drop-shadow(0 6px 18px rgba(0,0,0,.7))'}}>🔒</div>; })()}

      <EndCard />
      <Caption />
      {f < F(EC) && <div style={{position: 'absolute', top: 124, left: 44, background: NEON, color: BLACK, fontFamily: MONO, fontWeight: 700, fontSize: 24, padding: '6px 12px', opacity: interpolate(f, [4, 12], [0, 1], clamp)}}>REAL_TALK.EXE</div>}
      <Sound />
    </AbsoluteFill>
  );
};

/* ================================================ sound: every effect starts so its PEAK lands on the picture */
const PEAK: Record<string, number> = {whoosh: 0.25, whoosh_fast: 0.17, glitch: 0.24, riser: 1.59, lock: 0.08, zing: 0.11, success: 0.14, bells: 0.61};
const FX: React.FC<{hit: number; src: string; vol: number}> = ({hit, src, vol}) => {
  const at = Math.round((hit - (PEAK[src] ?? 0.01)) * FPS), skip = Math.max(0, -at);
  return <Sequence from={Math.max(0, at)} durationInFrames={75} layout="none"><Audio src={staticFile(src + '.wav')} volume={vol} startFrom={skip} /></Sequence>;
};
const Sound: React.FC = () => {
  const tick = (t: number, v = 0.16) => <FX key={'k' + t} hit={t} src="key0" vol={v} />;
  return (
    <>
      <Audio src={staticFile('nav3_voice.wav')} />
      <Audio src={staticFile('nav3_music.wav')} />
      {/* pixel */}
      <FX hit={0.17} src="whoosh_fast" vol={0.34} />
      <FX hit={0.3} src="pop" vol={0.3} />
      <FX hit={2.62} src="whoosh_fast" vol={0.14} />
      <FX hit={3.06} src="whoosh" vol={0.24} />
      <FX hit={S(PX, 'imagen')} src="pop" vol={0.32} />
      <FX hit={S(PX, 'voz')} src="pop" vol={0.32} />
      <FX hit={S(PX, 'inteligencia')} src="toggle" vol={0.3} />
      <FX hit={6.6} src="whoosh" vol={0.22} />
      <FX hit={S(PX, 'dejo')} src="blip" vol={0.22} />
      <FX hit={R0} src="riser" vol={0.26} />
      {/* pixel -> real */}
      <FX hit={R0 + 0.02} src="whoosh" vol={0.42} />
      <FX hit={R0} src="impact" vol={0.36} />
      <FX hit={R0 + 0.08} src="glitch" vol={0.3} />
      <FX hit={R0 + 0.45} src="toggle" vol={0.34} />
      <FX hit={R0 + 0.62} src="mallet_hi" vol={0.2} />
      <FX hit={R0 + 0.76} src="mallet_hi" vol={0.16} />
      <FX hit={13.2} src="toggle" vol={0.16} />
      {/* cards */}
      {EPS.map(([, , w], i) => (
        <React.Fragment key={w}>
          <FX hit={S(A, w) - 0.1} src="whoosh_fast" vol={0.28} />
          <FX hit={S(A, w)} src="pop" vol={0.32} />
          <FX hit={S(A, w) + 0.1} src={i === 2 ? 'ding' : 'mallet'} vol={0.2} />
        </React.Fragment>
      ))}
      <FX hit={S(A, 'hasta') + 0.05} src="blip" vol={0.16} />
      <FX hit={T2} src="whoosh" vol={0.4} />
      {/* support */}
      {['lo', 'que', 'no', 'se', 'puede'].map((w) => tick(S(B, w)))}
      <FX hit={S(B, 'único')} src="pop" vol={0.24} />
      <FX hit={S(B, 'alojar')} src="pop" vol={0.2} />
      <FX hit={S(B, 'es')} src="whoosh_fast" vol={0.2} />
      <FX hit={S(B, 'apoyo')} src="impact" vol={0.32} />
      <FX hit={S(B, 'ustedes') + 0.2} src="ding" vol={0.2} />
      <FX hit={T3} src="whoosh" vol={0.4} />
      {/* thanks */}
      <FX hit={S(C, 'gracias')} src="pop" vol={0.3} />
      {[S(C, 'por'), S(C, 'apoyo'), S(C, 'por', 1), S(C, 'estar')].map((x) => tick(x))}
      <FX hit={S(C, 'aquí')} src="pop" vol={0.28} />
      <FX hit={S(C, 'y')} src="whoosh" vol={0.26} />
      <FX hit={S(C, 'feliz')} src="pop" vol={0.22} />
      <FX hit={S(C, 'navidad')} src="impact" vol={0.34} />
      <FX hit={S(C, 'navidad') + 0.3} src="bells" vol={0.42} />
      {/* glitch */}
      <FX hit={GL} src="riser" vol={0.16} />
      <FX hit={GL + 0.06} src="glitch" vol={0.5} />
      <FX hit={GL + 0.05} src="sub_drop" vol={0.42} />
      <FX hit={TG + 0.14} src="toggle" vol={0.22} />
      <FX hit={S(G, 'el')} src="glitch" vol={0.26} />
      <FX hit={S(G, 'el') + 0.08} src="whoosh" vol={0.22} />
      {['año', 'nuevo', 'será', 'más'].map((w) => tick(S(G, w), 0.18))}
      <FX hit={S(G, 'seguro') + 0.03} src="impact" vol={0.34} />
      <FX hit={S(G, 'seguro') + 0.08} src="lock" vol={0.46} />
      <FX hit={S(G, 'seguro') + 0.34} src="success" vol={0.18} />
      {/* end card */}
      <FX hit={EC} src="whoosh" vol={0.42} />
      <FX hit={EC + 0.02} src="impact" vol={0.42} />
      <FX hit={EC + 0.3} src="pop" vol={0.32} />
      <FX hit={EC + 1.72} src="whoosh_fast" vol={0.2} />
      <FX hit={EC + 2.1} src="bells" vol={0.4} />
      <FX hit={EC + 1.95} src="pop" vol={0.2} />
    </>
  );
};
