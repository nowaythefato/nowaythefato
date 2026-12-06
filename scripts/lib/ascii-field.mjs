// The faint field of ASCII characters behind the hero. Deterministic, so a
// rebuild with no changes produces identical files.
import { font, num } from './svg.mjs';

const CHARS = 'ABCDEFHJKLMNPRSTUVWXYZabcdefhijkmnoprstuvxz0123456789{}[]()<>/\\|$&%#@*+=-:;?^_';
const SIZE = 22;
const STEP_X = 33;
const STEP_Y = 34;
const PHASES = 6;

function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth value noise, to gather the brighter characters into soft clusters.
function noise(rand) {
  const grid = Array.from({ length: 64 * 64 }, rand);
  const at = (x, y) => grid[(y & 63) * 64 + (x & 63)];
  const ease = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const tx = ease(x - x0);
    const ty = ease(y - y0);
    const top = at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx;
    const bottom = at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx;
    return top * (1 - ty) + bottom * ty;
  };
}

// 0 at an edge, 1 from `reach` units inwards. Keeps the field free of hard edges.
function fade(distance, reach) {
  const t = Math.min(1, Math.max(0, distance / reach));
  return t * t * (3 - 2 * t);
}

/**
 * @param quietBelow characters under this y stay faint, to protect small text.
 */
export function asciiField(svg, theme, { width, height, quietBelow, seed = 11 }) {
  const rand = random(seed);
  const cluster = noise(random(seed + 1));
  const f = font('mono');
  const scale = SIZE / f.unitsPerEm;

  const phases = Array.from({ length: PHASES }, () => new Map());
  for (let row = 0; row * STEP_Y + 24 < height; row++) {
    for (let col = 0; col * STEP_X + 14 < width; col++) {
      const x = 8 + col * STEP_X;
      const y = 24 + row * STEP_Y;
      const ch = CHARS[Math.floor(rand() * CHARS.length)];
      const phase = Math.floor(rand() * PHASES);
      const skip = rand() < 0.1;
      const edge = fade(Math.min(x, width - x - 13), 130) * fade(Math.min(y, height - y + 10), 64);
      if (skip || edge < 0.08) continue;
      const n = cluster(col * 0.27, row * 0.33);
      let level = n < 0.48 ? 0 : n < 0.62 ? 1 : n < 0.72 ? 2 : 3;
      if (y > quietBelow) level = 0;
      const [color, base] = theme.glyphs[level];
      const key = `${color}|${(Math.ceil(edge * 4) / 4) * base}`;
      const id = svg.glyph('mono', f.charToGlyph(ch));
      if (!phases[phase].has(key)) phases[phase].set(key, []);
      phases[phase].get(key).push(`<use href="#${id}" x="${Math.round(x / scale)}" y="${Math.round(y / scale)}"/>`);
    }
  }

  const groups = phases
    .map((styles, phase) => {
      const inner = [...styles]
        .map(([key, uses]) => {
          const [color, opacity] = key.split('|');
          return `<g fill="${color}" fill-opacity="${num(Number(opacity), 3)}">${uses.join('')}</g>`;
        })
        .join('');
      return `<g class="a a${phase}">${inner}</g>`;
    })
    .join('');

  // Each animation starts and ends on the same value, so the loop has no jump.
  const timing = [[4.5, 0], [5.5, -1.5], [6.5, -3.5], [5, -2.5], [6, -4.5], [7, -1]];
  svg.css +=
    '.a{animation:breathe 6s ease-in-out infinite}' +
    timing.map(([dur, delay], i) => `.a${i}{animation-duration:${dur}s;animation-delay:${delay}s}`).join('') +
    '@keyframes breathe{0%,100%{opacity:1}50%{opacity:.08}}' +
    '@media (prefers-reduced-motion:reduce){.a{animation:none}}';

  return `<g transform="scale(${num(scale, 5)})">${groups}</g>`;
}
