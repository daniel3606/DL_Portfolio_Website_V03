import { useEffect, useState } from 'react';
import { POSES, PAL, CLAUDE } from './poses';
import './Mascot.css';

/* The character's own colours are tokens (see base.css) so they can be tuned
   in one place; prop colours (keyboard, ink) come from the kit. */
const SELF = { B: 'var(--mascot-hood)', S: 'var(--mascot-body)', E: 'var(--mascot-eye)', I: 'var(--mascot-ink)' };
const CLAUDE_FILL = { C: 'var(--claude, #d97757)', E: 'var(--mascot-eye)' };

/* Runs of one colour on a row become one rect. Eyes go in their own group
   (blink) and the rows from `still` down in another, so the idle breath moves
   the body down onto its legs, which stay put. An eye is an E pixel touching
   the body. */
function build(rows, fills, still) {
  const body = [];
  const eyes = [];
  const arms = [];
  const at = (x, y) => (rows[y] ? rows[y][x] : undefined);
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let j = x;
      while (j < row.length && row[j] === c) j++;
      if (c !== '.') {
        const rect = <rect key={`${x}-${y}`} x={x} y={y} width={j - x} height={1} fill={fills[c] || PAL[c]} />;
        const eye = c === 'E' && [at(x - 1, y), at(j, y), at(x, y - 1), at(x, y + 1)].includes('S');
        (eye ? eyes : still >= 0 && y >= still ? arms : body).push(rect);
      }
      x = j;
    }
  });
  return { body, eyes, arms };
}

/* A pose is rows, or a motion: { frames: [[ms, rows], ...] }. */
const framesOf = (pose) => {
  if (pose === 'claude') return [[0, CLAUDE]];
  const p = POSES[pose] || POSES.idle;
  return p.frames || [[0, p]];
};

const cache = new Map();
function parts(pose, i) {
  const key = `${pose}:${i}`;
  if (!cache.has(key)) {
    const rows = framesOf(pose)[i][1];
    if (pose === 'claude') {
      // Its legs are the rows with gaps between the feet.
      cache.set(key, build(rows, CLAUDE_FILL, rows.findIndex((r) => r.startsWith('..CC..CC'))));
    } else {
      // The mascot's arms are everything below the last hoodie row.
      const lastHood = rows.reduce((last, r, y) => (r.includes('B') ? y : last), -1);
      cache.set(key, build(rows, SELF, lastHood >= 0 ? lastHood + 1 : -1));
    }
  }
  return cache.get(key);
}

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* Steps through a motion's frames, each for its own time. Stays on the first
   frame when not animating or when the visitor asks for less motion. */
function useFrame(frames, on) {
  const [i, setI] = useState(0);
  useEffect(() => {
    setI(0);
    if (!on || frames.length < 2 || reducedMotion()) return undefined;
    let n = 0;
    let timer;
    const next = () => {
      timer = setTimeout(() => {
        n = (n + 1) % frames.length;
        setI(n);
        next();
      }, frames[n][0]);
    };
    next();
    return () => clearTimeout(timer);
  }, [frames, on]);
  return i;
}

/**
 * One mascot pose as crisp square pixels.
 *
 * px       size of one pixel in CSS px
 * animate  a single pose gets a small idle loop (a one-pixel breath and a
 *          blink); a motion (walk, wave, typing, jump, ink) plays its frames
 *          and keeps the blink. Only worth it on the bigger sprites.
 * label    pass for a sprite that means something; omit for decoration.
 */
export default function Mascot({ pose = 'idle', px = 4, animate = false, label, className = '', style }) {
  const frames = framesOf(pose);
  const motion = frames.length > 1;
  const step = useFrame(frames, animate);
  // A pose change renders once before the effect resets the frame.
  const i = step < frames.length ? step : 0;
  const rows = frames[i][1];
  const w = rows[0].length;
  const h = rows.length;
  const { body, eyes, arms } = parts(pose, i);

  return (
    <svg
      className={`mascot ${animate ? 'mascot-anim' : ''} ${motion ? 'mascot-motion' : ''} ${className}`}
      width={w * px}
      height={h * px}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={style}
    >
      {arms}
      <g className="mascot-body">
        {body}
        <g className="mascot-eyes">{eyes}</g>
      </g>
    </svg>
  );
}
