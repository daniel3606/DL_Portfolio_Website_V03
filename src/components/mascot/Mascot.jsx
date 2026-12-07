import { POSES, PAL, CLAUDE } from './poses';
import './Mascot.css';

/* The character's name. */
export const NAME = '3606';

const CLAUDE_FILL = { C: 'var(--claude, #d97757)', E: '#25242b' };

/* Runs of one colour on a row become one rect. Eye pixels (E) go in their own
   group so they can blink; Claude is asleep, so its shut eyes stay put. */
function build(rows, fills, blink) {
  const body = [];
  const eyes = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let j = x;
      while (j < row.length && row[j] === c) j++;
      if (c !== '.') {
        const rect = <rect key={`${x}-${y}`} x={x} y={y} width={j - x} height={1} fill={fills[c] || PAL[c]} />;
        (blink && c === 'E' ? eyes : body).push(rect);
      }
      x = j;
    }
  });
  return { body, eyes };
}

const cache = new Map();
function parts(pose) {
  if (!cache.has(pose)) {
    cache.set(pose, pose === 'claude' ? build(CLAUDE, CLAUDE_FILL, false) : build(POSES[pose] || POSES.default, {}, true));
  }
  return cache.get(pose);
}

/**
 * One moment of the character as crisp square pixels.
 *
 * px       size of one pixel in CSS px
 * animate  blink every few seconds. Only worth it on the bigger sprites.
 * label    pass for a sprite that means something; omit for decoration.
 *          It also shows as the hover tooltip.
 */
export default function Mascot({ pose = 'default', px = 2, animate = false, label, className = '', style }) {
  const rows = pose === 'claude' ? CLAUDE : POSES[pose] || POSES.default;
  const w = rows[0].length;
  const h = rows.length;
  const { body, eyes } = parts(pose);

  return (
    <svg
      className={`mascot ${animate ? 'mascot-anim' : ''} ${className}`}
      width={w * px}
      height={h * px}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={style}
    >
      {label ? <title>{label}</title> : null}
      {body}
      <g className="mascot-eyes">{eyes}</g>
    </svg>
  );
}
