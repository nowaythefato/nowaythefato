// Top of the README: the hero and the three link buttons.
// The hero has no card around it: it sits directly on the page.
import { WIDTH } from './tokens.mjs';
import { Svg, arrow, measure } from './lib/svg.mjs';
import { asciiField } from './lib/ascii-field.mjs';

const HEIGHT = 300;

export function hero(theme) {
  const svg = new Svg(
    WIDTH,
    HEIGHT,
    'Arthur Henrique. Software Engineer. End-to-end web apps: from the interface to the database, deployed to the cloud.',
  );

  svg.defs.push(
    `<radialGradient id="glow"><stop offset="0" stop-color="${theme.accent}" stop-opacity="${theme.glow}"/><stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/></radialGradient>`,
  );
  svg.add(
    `<ellipse cx="668" cy="146" rx="176" ry="140" fill="url(#glow)"/>`,
    asciiField(svg, theme, { width: WIDTH, height: HEIGHT, quietBelow: 200 }),
  );

  // Name, on a single line: upright first name, italic surname, accent period
  const name = { size: 108, y: 94, tracking: -0.025 };
  const surnameX = measure('Arthur', 'serif', name.size, name.tracking) + measure(' ', 'serif', name.size);
  const dotX = surnameX + measure('Henrique', 'italic', name.size, name.tracking) + 2;
  svg.add(
    svg.text('Arthur', { ...name, face: 'serif', x: -1, fill: theme.ink }),
    svg.text('Henrique', { ...name, face: 'italic', x: surnameX, fill: theme.ink }),
    svg.text('.', { ...name, face: 'serif', x: dotX, fill: theme.accentInk }),
  );

  // Role and tagline
  svg.add(
    svg.text('Software Engineer', { face: 'italic', size: 48, x: 0, y: 176, fill: theme.accentInk }),
    svg.text('End-to-end web apps: from the interface', { face: 'sans', size: 31, x: 0, y: 232, fill: theme.ink2 }),
    svg.text('to the database, deployed to the cloud.', { face: 'sans', size: 31, x: 0, y: 274, fill: theme.ink2 }),
  );

  return svg.toString();
}

// Three images side by side, with no whitespace between them in the README.
// Each carries its own share of the 12-unit gap, so the row spans 846 exactly.
export const BUTTON = { width: 282, height: 72, pill: 270 };

export const buttons = [
  { slug: 'portfolio', label: 'Portfolio', primary: true, offset: 0 },
  { slug: 'linkedin', label: 'LinkedIn', offset: 6 },
  { slug: 'email', label: 'Email', offset: 12 },
];

export function button(theme, { label, primary, offset }) {
  const { width, height, pill } = BUTTON;
  const svg = new Svg(width, height, label);
  const color = primary ? theme.onAccent : theme.ink;
  const box = `x="${offset + 1}" y="1" width="${pill - 2}" height="${height - 2}" rx="${(height - 2) / 2}"`;
  svg.add(
    primary
      ? `<rect ${box} fill="${theme.accent}"/>`
      : `<rect ${box} fill="${theme.bg}" stroke="${theme.ink3}" stroke-opacity="0.55" stroke-width="1.5"/>`,
  );

  const size = 36;
  const gap = 14;
  const icon = 14;
  const left = offset + (pill - (measure(label, 'serif', size) + gap + icon)) / 2;
  svg.add(
    svg.text(label, { face: 'serif', size, x: left, y: 47, fill: color }),
    arrow(left + measure(label, 'serif', size) + gap, 29, icon, color),
  );
  return svg.toString();
}
