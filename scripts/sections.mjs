// Section titles, the "About me" facts and the footer headline.
import { WIDTH } from './tokens.mjs';
import { Svg, bracketLabel, hairline, measure } from './lib/svg.mjs';

const TRACKING = -0.025;

/** Serif title; the `outlined` part is italic and drawn as a contour only. */
function heading(svg, theme, { plain, outlined, x, y, size }) {
  const parts = [svg.text(plain, { face: 'serif', size, x, y, fill: theme.ink, tracking: TRACKING })];
  if (outlined) {
    const space = measure(' ', 'serif', size);
    parts.push(
      svg.text(outlined, {
        face: 'italic',
        size,
        x: x + measure(plain, 'serif', size, TRACKING) + space,
        y,
        tracking: TRACKING,
        outline: { color: theme.accentInk, width: 1.7 },
      }),
    );
  }
  return parts.join('');
}

export const titles = [
  { slug: 'about', plain: 'About', outlined: 'me' },
  { slug: 'projects', plain: 'Featured', outlined: 'projects' },
  { slug: 'tools', plain: 'Tools of the', outlined: 'trade' },
  { slug: 'activity', plain: 'Activity' },
];

export function title(theme, { plain, outlined }) {
  const height = 156;
  const svg = new Svg(WIDTH, height, [plain, outlined].filter(Boolean).join(' '));
  svg.add(hairline(theme, 12.5), heading(svg, theme, { plain, outlined, x: 0, y: 118, size: 96 }));
  return svg.toString();
}

export const facts = [
  { label: 'Base', value: 'Osvaldo Cruz, SP, Brazil' },
  { label: 'Focus', value: 'Full-stack web and cloud' },
  { label: 'Availability', value: 'Open to freelance projects' },
];

export function about(theme) {
  const row = 70;
  const height = facts.length * row + 2;
  const svg = new Svg(WIDTH, height, facts.map((f) => `${f.label}: ${f.value}`).join('. '));
  facts.forEach(({ label, value }, i) => {
    const top = i * row;
    svg.add(
      hairline(theme, top + 0.5),
      bracketLabel(svg, theme, label, { x: 0, y: top + 45 }).markup,
      svg.text(value, { face: 'sans', size: 29, x: 316, y: top + 46, fill: theme.ink }),
    );
  });
  svg.add(hairline(theme, height - 0.5));
  return svg.toString();
}

export function footer(theme) {
  const height = 286;
  const size = 108;
  const svg = new Svg(WIDTH, height, "Let's build something together.");
  svg.add(
    hairline(theme, 12.5),
    svg.text("Let's build", { face: 'serif', size, x: 0, y: 140, fill: theme.ink, tracking: TRACKING }),
    svg.text('something together.', {
      face: 'italic',
      size,
      x: 2,
      y: 242,
      tracking: TRACKING,
      outline: { color: theme.accentInk, width: 1.7 },
    }),
  );
  return svg.toString();
}
