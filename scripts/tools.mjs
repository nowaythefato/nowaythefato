// "Tools of the trade": monochrome icons on keycaps, each with its name below.
import { WIDTH } from './tokens.mjs';
import { Svg, num, paint } from './lib/svg.mjs';
import { icons } from './icons.mjs';

export const groups = [
  {
    slug: 'development',
    title: 'Development',
    items: [['react', 'React'], ['node', 'Node.js'], ['typescript', 'TypeScript'], ['docker', 'Docker']],
  },
  {
    slug: 'data',
    title: 'Data',
    items: [['postgres', 'PostgreSQL'], ['mongodb', 'MongoDB'], ['redis', 'Redis']],
  },
  {
    slug: 'cloud',
    title: 'Cloud · AWS',
    items: [
      ['sqs', 'SQS'],
      ['ecr', 'ECR'],
      ['ecs', 'ECS'],
      ['ec2', 'EC2'],
      ['cloudfront', 'CloudFront'],
      ['s3', 'S3'],
      ['cloudwatch', 'CloudWatch'],
    ],
  },
];

const COLUMNS = 7; // the widest group; every group shares the same grid
const CELL = WIDTH / COLUMNS;
const KEY = { w: 104, h: 108, rx: 20, y: 70 };

function icon(theme, id, cx, cy) {
  const { viewBox, mode, d, scale = 1 } = icons[id];
  const size = 50 * scale;
  const color = theme.ink;
  const style = {
    solid: `fill="${color}"`,
    glyph: `fill="${color}" stroke="${color}" stroke-width="3" stroke-linejoin="round"`,
    stroke: `fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"`,
  }[mode];
  return `<svg x="${num(cx - size / 2)}" y="${num(cy - size / 2)}" width="${num(size)}" height="${num(size)}" viewBox="${viewBox}" opacity="0.68"><path d="${d}" ${style}/></svg>`;
}

function keycap(theme, x) {
  const { w, h, rx, y } = KEY;
  const rect = (dy, extra) => `<rect x="${num(x)}" y="${y + dy}" width="${w}" height="${h}" rx="${rx}" ${extra}/>`;
  const screw = (cx) => `<circle cx="${num(cx)}" cy="${y + 12}" r="2.8" ${paint('fill', theme.lineStrong)}/>`;
  return [
    rect(6, paint('fill', theme.lineStrong)), // the side of the key
    rect(0, `fill="url(#face)" ${paint('stroke', theme.line)}`),
    screw(x + 14),
    screw(x + w - 14),
  ].join('');
}

export function toolGroup(theme, { title, items }) {
  const height = 238;
  const svg = new Svg(WIDTH, height, `${title}: ${items.map(([, name]) => name).join(', ')}`);
  svg.defs.push(
    `<linearGradient id="face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${theme.bgElev}"/><stop offset="1" stop-color="${theme.bgSunk}"/></linearGradient>`,
  );
  svg.add(svg.text(title, { face: 'serif', size: 44, x: 0, y: 44, fill: theme.ink }));
  items.forEach(([id, name], i) => {
    const cx = i * CELL + CELL / 2;
    svg.add(
      keycap(theme, cx - KEY.w / 2),
      icon(theme, id, cx, KEY.y + KEY.h / 2 + 3),
      svg.text(name, { face: 'sans', size: 22, x: cx, y: KEY.y + KEY.h + 42, fill: theme.ink2, anchor: 'middle', tracking: -0.02 }),
    );
  });
  return svg.toString();
}
