// The faint field of ASCII characters behind the hero. Deterministic, so a
// rebuild with no changes produces identical files.
import { font, num } from './svg.mjs';

const CHARS = 'ABCDEFHJKLMNPRSTUVWXYZabcdefhijkmnoprstuvxz0123456789{}[]()<>/\\|$&%#@*+=-:;?^_';
const SIZE = 22;
const STEP_X = 33;
const STEP_Y = 34;
const BAND = 56; // width of one band of the wave, in units
const STAGGER = 0.34; // seconds between neighbouring bands
const WINDOW = 1.4; // seconds each band stays lit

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

  const lit = []; // characters that light up as the wave passes, keyed by band
  const base = new Map(); // the static field, keyed by color and opacity
  for (let row = 0; row * STEP_Y + 24 < height; row++) {
    for (let col = 0; col * STEP_X + 14 < width; col++) {
      const x = 8 + col * STEP_X;
      const y = 24 + row * STEP_Y;
      const ch = CHARS[Math.floor(rand() * CHARS.length)];
      rand(); // unused, but keeps every character where earlier builds put it
      const skip = rand() < 0.1;
      const edge = fade(Math.min(x, width - x - 13), 130) * fade(Math.min(y, height - y + 10), 64);
      if (skip || edge < 0.08) continue;
      const n = cluster(col * 0.27, row * 0.33);
      let level = n < 0.48 ? 0 : n < 0.62 ? 1 : n < 0.72 ? 2 : 3;
      if (y > quietBelow) level = 0;
      const [color, opacity] = theme.glyphs[level];
      const edgeStep = Math.ceil(edge * 4) / 4;
      const id = svg.glyph('mono', f.charToGlyph(ch));
      const use = `<use href="#${id}" x="${Math.round(x / scale)}" y="${Math.round(y / scale)}"/>`;

      const key = `${color}|${num(edgeStep * opacity, 3)}`;
      if (!base.has(key)) base.set(key, []);
      base.get(key).push(use);

      // Diagonal bands, so the wave sweeps from the top left to the bottom right.
      // It lights up less where small text sits.
      const band = Math.floor((x + y * 0.8) / BAND);
      const peak = num(edgeStep * (y > quietBelow ? 0.26 : 0.8), 2);
      if (!lit[band]) lit[band] = new Map();
      if (!lit[band].has(peak)) lit[band].set(peak, []);
      lit[band].get(peak).push(use);
    }
  }

  const field = [...base]
    .map(([key, uses]) => {
      const [color, opacity] = key.split('|');
      return `<g fill="${color}" fill-opacity="${opacity}">${uses.join('')}</g>`;
    })
    .join('');
  const wave = lit
    .map((peaks, band) =>
      peaks
        ? `<g class="w w${band}">${[...peaks].map(([peak, uses]) => `<g fill-opacity="${peak}">${uses.join('')}</g>`).join('')}</g>`
        : '',
    )
    .join('');

  // The wave is a conveyor: the cycle is exactly the time the front needs to cross every band, so
  // as one pass ends the next one is already starting and there is no pause. Every band runs the
  // same cycle, so the loop has no jump. Negative delays put the wave mid-flight on the first frame.
  const cycle = lit.length * STAGGER;
  const pct = (seconds) => num((seconds / cycle) * 100, 1);
  svg.css +=
    `.w{opacity:0;animation:wave ${num(cycle, 2)}s ease-in-out infinite}` +
    lit.map((peaks, band) => (peaks ? `.w${band}{animation-delay:${num(band * STAGGER - cycle * 1.5, 2)}s}` : '')).join('') +
    `@keyframes wave{0%{opacity:0}${pct(WINDOW * 0.36)}%{opacity:1}${pct(WINDOW)}%,100%{opacity:0}}` +
    '@media (prefers-reduced-motion:reduce){.w{animation:none}}';

  return `<g transform="scale(${num(scale, 5)})">${field}<g fill="${theme.accentInk}">${wave}</g></g>`;
}
