// Featured projects: header and highlights for each one, plus the AtlasCorban
// diagram. Descriptions live in README.md so they stay readable on a phone.
import { WIDTH } from './tokens.mjs';
import { Svg, arrow, bracketLabel, hairline, measure, num, paint } from './lib/svg.mjs';

export const projects = [
  {
    slug: 'atlascorban',
    name: 'AtlasCorban',
    kind: 'CREDFLEX · Software Engineer',
    metrics: [
      { value: '300+', lines: ['concurrent users', 'at peak'] },
      { value: '8+', lines: ['banks integrated', 'via API'] },
      { value: '2,000+', lines: ['contracts', 'per day'] },
    ],
  },
  {
    slug: 'smartprice',
    name: 'SmartPrice',
    kind: 'Web app by TwoStack',
    domain: 'smartprice.twostack.com.br',
    features: [['Nearby-store', 'comparison'], ['Split-purchase', 'analysis'], ['Price-drop', 'alerts']],
  },
  {
    slug: 'gr-acessorios',
    name: 'GR Acessórios',
    kind: 'Full e-commerce',
    metrics: [
      { value: '~2,700', lines: ['tests'] },
      { value: '3D', lines: ['jewelry viewer'] },
    ],
  },
];

const position = (i) => `${String(i + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;

export function projectHeader(theme, project, index) {
  const height = 214;
  const label = [position(index), project.name, project.kind, project.domain].filter(Boolean).join(', ');
  const svg = new Svg(WIDTH, height, label);
  const [current, total] = position(index).split(' / ');
  const count = { face: 'mono', size: 26, y: 56, tracking: 0.08 };

  svg.add(
    hairline(theme, 12.5),
    svg.text(current, { ...count, x: 0, fill: theme.accentInk }),
    svg.text(`/ ${total}`, { ...count, x: measure('01 ', 'mono', 26, 0.08) + 4, fill: theme.ink3 }),
    svg.text(project.name, { face: 'serif', size: 88, x: -1, y: 148, fill: theme.ink, tracking: -0.02 }),
    bracketLabel(svg, theme, project.kind, { x: 0, y: 196 }).markup,
  );

  if (project.domain) {
    const right = WIDTH - 24;
    svg.add(
      svg.text(project.domain, { face: 'mono', size: 25, x: right, y: 56, fill: theme.accentInk, anchor: 'end' }),
      arrow(right + 10, 40, 14, theme.accentInk),
    );
  }
  return svg.toString();
}

const GAP = 24;
// Thin rule on top of each column, with a short accent tick.
const columnRule = (theme, x, width) =>
  hairline(theme, 1.5, x, x + width) + `<rect x="${num(x)}" y="0" width="34" height="3" fill="${theme.accentInk}"/>`;

export function highlights(theme, project) {
  const metric = Boolean(project.metrics);
  const height = metric ? 178 : 128;
  const items = project.metrics ?? project.features;
  const label = items.map((it) => (metric ? `${it.value} ${it.lines.join(' ')}` : it.join(' '))).join(', ');
  const svg = new Svg(WIDTH, height, label);
  const column = (WIDTH - GAP * (items.length - 1)) / items.length;

  items.forEach((item, i) => {
    const x = i * (column + GAP);
    svg.add(columnRule(theme, x, column));
    if (metric) {
      svg.add(svg.text(item.value, { face: 'serif', size: 80, x, y: 86, fill: theme.ink }));
      item.lines.forEach((line, n) =>
        svg.add(svg.text(line, { face: 'sans', size: 27, x, y: 128 + n * 34, fill: theme.ink2 })),
      );
    } else {
      item.forEach((line, n) =>
        svg.add(svg.text(line, { face: 'serif', size: 46, x, y: 60 + n * 48, fill: theme.ink })),
      );
    }
  });
  return svg.toString();
}

/** BANK 01…08 → INTEGRATION LAYER → SINGLE FORMAT. Generic on purpose: no real bank names. */
export function diagram(theme) {
  const height = 444;
  const svg = new Svg(
    WIDTH,
    height,
    'Diagram: Bank 01 to Bank 08 feed into an integration layer, which outputs a single format.',
  );
  const node = { x: 1, w: 224, h: 42, gap: 12, top: 12 };
  const hub = { x: 400, y: height / 2 - 66, w: 222, h: 132 };
  const out = { x: 696, y: height / 2 - 44, w: 149, h: 88 };
  const mid = height / 2;
  const text = { face: 'monoMedium', size: 22, tracking: 0.06 };
  const box = (x, y, w, h, rx, fill, stroke) =>
    `<rect x="${num(x)}" y="${num(y)}" width="${w}" height="${h}" rx="${rx}" ${paint('fill', fill)} ${paint('stroke', stroke)}/>`;

  // Small dashes travel along the lines, from the banks to the single format. The shift equals
  // the dash pattern (32), so the loop has no jump. Without motion they stay hidden.
  svg.css +=
    `.f{fill:none;stroke:${theme.accentInk};stroke-width:2.8;stroke-linecap:round;stroke-dasharray:2 30;opacity:0;animation:flow 2.4s linear infinite}` +
    Array.from({ length: 9 }, (_, i) => `.f${i}{animation-delay:${num(-i * 0.3, 1)}s}`).join('') +
    '@keyframes flow{from{stroke-dashoffset:0;opacity:.9}to{stroke-dashoffset:-32;opacity:.9}}' +
    '@media (prefers-reduced-motion:reduce){.f{animation:none}}';

  for (let i = 0; i < 8; i++) {
    const y = node.top + i * (node.h + node.gap);
    const cy = y + node.h / 2;
    const start = node.x + node.w;
    const curve = `M${start} ${cy}C${start + 100} ${cy} ${hub.x - 100} ${mid} ${hub.x} ${mid}`;
    svg.add(
      `<path d="${curve}" fill="none" ${paint('stroke', theme.lineStrong)}/>`,
      `<path class="f f${i}" d="${curve}"/>`,
      box(node.x, y, node.w, node.h, 8, theme.bgElev, theme.lineStrong),
      svg.text(`BANK ${String(i + 1).padStart(2, '0')}`, { ...text, x: 18, y: cy + 8, fill: theme.ink2 }),
      `<path d="M${start - 40} ${cy - 7}h24M${start - 40} ${cy}h24M${start - 33} ${cy + 7}h17" fill="none" stroke="${theme.ink3}" stroke-width="1.8" stroke-linecap="round"/>`,
    );
  }

  svg.add(
    `<path d="M${hub.x + hub.w} ${mid}H${out.x}" fill="none" stroke="${theme.accentInk}" stroke-width="2"/>`,
    `<path class="f f8" d="M${hub.x + hub.w} ${mid}H${out.x}"/>`,
    box(hub.x, hub.y, hub.w, hub.h, 8, theme.bgElev, theme.accentInk),
    box(hub.x, hub.y, hub.w, hub.h, 8, theme.accentSoft, theme.accentInk),
    `<rect x="${hub.x + 10}" y="${hub.y + 10}" width="${hub.w - 20}" height="${hub.h - 20}" rx="4" fill="none" stroke="${theme.accentInk}" stroke-opacity="0.6" stroke-dasharray="4 4"/>`,
    box(out.x, out.y, out.w, out.h, 6, theme.bgElev, theme.accentInk),
  );
  for (const [line, y] of [['INTEGRATION', mid - 8], ['LAYER', mid + 24]]) {
    svg.add(svg.text(line, { ...text, x: hub.x + hub.w / 2, y, fill: theme.accentInk, anchor: 'middle' }));
  }
  for (const [line, y] of [['SINGLE', mid - 8], ['FORMAT', mid + 24]]) {
    svg.add(svg.text(line, { ...text, x: out.x + out.w / 2, y, fill: theme.accentInk, anchor: 'middle' }));
  }
  return svg.toString();
}
