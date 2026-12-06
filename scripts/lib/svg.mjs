// Minimal SVG document builder. Text is converted to paths, and each glyph is
// defined once per file and reused with <use>.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';
import { fonts, MIN_TEXT } from '../tokens.mjs';

const require = createRequire(import.meta.url);
const cache = new Map();

// Short, unique prefixes for glyph ids.
const PREFIX = { serif: 'r', italic: 'i', sans: 's', mono: 'm', monoMedium: 'M' };

export function font(face) {
  if (!cache.has(face)) {
    const buf = readFileSync(require.resolve(fonts[face]));
    cache.set(face, opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  }
  return cache.get(face);
}

export const num = (n, d = 2) => Number(n.toFixed(d)).toString();

export const escapeXml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Splits "#rrggbbaa" into separate color and opacity attributes. */
export function paint(prop, hex) {
  if (hex.length !== 9) return `${prop}="${hex}"`;
  const alpha = parseInt(hex.slice(7), 16) / 255;
  return `${prop}="${hex.slice(0, 7)}" ${prop}-opacity="${num(alpha, 3)}"`;
}

/** Glyph positions (in font units) and total width (in user units) of a string. */
export function layout(str, face, size, tracking = 0) {
  const f = font(face);
  const upm = f.unitsPerEm;
  const glyphs = [...str].map((ch) => {
    const g = f.charToGlyph(ch);
    if (g.index === 0) throw new Error(`Font "${face}" has no glyph for "${ch}" (in "${str}")`);
    return g;
  });
  let x = 0;
  const items = glyphs.map((g, i) => {
    const item = { g, x: Math.round(x) };
    x += g.advanceWidth;
    if (i < glyphs.length - 1) x += f.getKerningValue(g, glyphs[i + 1]) + tracking * upm;
    return item;
  });
  return { items, width: (x * size) / upm, scale: size / upm };
}

export const measure = (str, face, size, tracking) => layout(str, face, size, tracking).width;

export class Svg {
  constructor(width, height, label) {
    this.width = width;
    this.height = height;
    this.label = label;
    this.glyphs = new Map();
    this.defs = [];
    this.css = '';
    this.body = [];
  }

  /** Registers a glyph outline (font units, y down) and returns its id. */
  glyph(face, g) {
    const id = PREFIX[face] + g.index.toString(36);
    if (!this.glyphs.has(id)) {
      const d = g.getPath(0, 0, font(face).unitsPerEm).toPathData(0);
      this.glyphs.set(id, d ? `<path id="${id}" d="${d}"/>` : '');
    }
    return this.glyphs.get(id) ? id : null;
  }

  /**
   * Returns the markup for a line of text; does not append it.
   * `outline` draws only the contour, with a stroke of `outline.width` user units.
   */
  text(str, { face, size, x, y, fill, outline, anchor = 'start', tracking = 0 }) {
    if (size < MIN_TEXT) throw new Error(`Text "${str}" is ${size}px, below the ${MIN_TEXT}px minimum`);
    const { items, width, scale } = layout(str, face, size, tracking);
    const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
    const uses = items
      .map(({ g, x: gx }) => {
        const id = this.glyph(face, g);
        return id ? `<use href="#${id}"${gx ? ` x="${gx}"` : ''}/>` : '';
      })
      .join('');
    const style = outline
      ? ` fill="none" ${paint('stroke', outline.color)} stroke-width="${num(outline.width / scale)}"`
      : ` ${paint('fill', fill)}`;
    return `<g transform="translate(${num(left)} ${num(y)}) scale(${num(scale, 5)})"${style}>${uses}</g>`;
  }

  add(...markup) {
    this.body.push(...markup);
  }

  toString() {
    const defs = [...this.glyphs.values(), ...this.defs].join('');
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" role="img" aria-label="${escapeXml(this.label)}">`,
      this.css ? `<style>${this.css}</style>` : '',
      defs ? `<defs>${defs}</defs>` : '',
      ...this.body,
      '</svg>\n',
    ]
      .filter(Boolean)
      .join('\n');
  }
}

/** Thin arrow pointing up-right, drawn as strokes (the latin subsets lack "↗"). */
export const arrow = (x, y, size, color, width = 2) =>
  `<path d="M${num(x)} ${num(y + size)}L${num(x + size)} ${num(y)}M${num(x + size * 0.2)} ${num(y)}H${num(x + size)}V${num(y + size * 0.8)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const hairline = (theme, y, x1 = 0, x2 = 846) =>
  `<path d="M${num(x1)} ${num(y)}H${num(x2)}" fill="none" ${paint('stroke', theme.line)}/>`;

/** Mono uppercase label between accent brackets, as in "[ BASE ]". Returns { markup, width }. */
export function bracketLabel(svg, theme, str, { x, y, size = 25 }) {
  const style = { face: 'mono', size, y, tracking: 0.08 };
  const label = str.toUpperCase();
  const bracket = measure('[', 'mono', size);
  const gap = size * 0.45;
  const inner = measure(label, 'mono', size, 0.08);
  const markup =
    svg.text('[', { ...style, x, fill: theme.accentInk }) +
    svg.text(label, { ...style, x: x + bracket + gap, fill: theme.ink3 }) +
    svg.text(']', { ...style, x: x + bracket + gap * 2 + inner, fill: theme.accentInk });
  return { markup, width: bracket * 2 + gap * 2 + inner };
}
