// Draws the activity card: four numbers and a wine-toned heat map.
import { WIDTH } from '../tokens.mjs';
import { Svg, bracketLabel, hairline, measure, num } from './svg.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const format = (n) => n.toLocaleString('en-US');
const plural = (n, word) => (n === 1 ? word : `${word}s`);

function stat(svg, theme, { label, value, unit, x, y }) {
  const number = format(value);
  svg.add(
    bracketLabel(svg, theme, label, { x, y: y + 24 }).markup,
    svg.text(number, { face: 'serif', size: 86, x: x - 2, y: y + 106, fill: theme.ink }),
    svg.text(plural(value, unit), {
      face: 'sans',
      size: 27,
      x: x + measure(number, 'serif', 86) + 14,
      y: y + 106,
      fill: theme.ink2,
    }),
  );
}

function heatmap(svg, theme, weeks, top) {
  const pitch = WIDTH / weeks.length;
  const cell = pitch - 3.2;
  const gridTop = top + 18;

  let lastLabel = -Infinity;
  let month = null;
  weeks.forEach((week, col) => {
    const x = col * pitch;
    const current = Number(week[0].date.slice(5, 7)) - 1;
    // Label the first week of each month, skipping any that would collide.
    if (current !== month && month !== null && x - lastLabel > 60 && x < WIDTH - 40) {
      svg.add(svg.text(MONTHS[current], { face: 'mono', size: 22, x, y: top, fill: theme.ink3 }));
      lastLabel = x;
    }
    month = current;

    for (const day of week) {
      const row = new Date(`${day.date}T00:00:00Z`).getUTCDay();
      svg.add(
        `<rect x="${num(x)}" y="${num(gridTop + row * pitch)}" width="${num(cell)}" height="${num(cell)}" rx="3" fill="${theme.heat[day.level]}"/>`,
      );
    }
  });
  return gridTop + 7 * pitch;
}

function legend(svg, theme, y) {
  const size = 18;
  const gap = 6;
  const moreWidth = measure('More', 'mono', 22);
  let x = WIDTH - moreWidth - 12 - theme.heat.length * (size + gap) + gap;
  svg.add(svg.text('Less', { face: 'mono', size: 22, x: x - 12, y, fill: theme.ink3, anchor: 'end' }));
  for (const color of theme.heat) {
    svg.add(`<rect x="${num(x)}" y="${y - 16}" width="${size}" height="${size}" rx="3" fill="${color}"/>`);
    x += size + gap;
  }
  svg.add(svg.text('More', { face: 'mono', size: 22, x: WIDTH, y, fill: theme.ink3, anchor: 'end' }));
}

export function activityCard(theme, stats, { sample = false } = {}) {
  const height = 520;
  const svg = new Svg(
    WIDTH,
    height,
    `${sample ? 'Sample data. ' : ''}GitHub activity: ${format(stats.lastYear)} contributions in the last 12 months, ${format(stats.allTime)} since ${stats.since}, current streak ${stats.currentStreak} days, longest streak ${stats.longestStreak} days.`,
  );
  const half = WIDTH / 2;

  stat(svg, theme, { label: 'Last 12 months', value: stats.lastYear, unit: 'contribution', x: 0, y: 0 });
  stat(svg, theme, { label: `Since ${stats.since}`, value: stats.allTime, unit: 'contribution', x: half, y: 0 });
  stat(svg, theme, { label: 'Current streak', value: stats.currentStreak, unit: 'day', x: 0, y: 140 });
  stat(svg, theme, { label: 'Longest streak', value: stats.longestStreak, unit: 'day', x: half, y: 140 });

  svg.add(hairline(theme, 278.5));
  const bottom = heatmap(svg, theme, stats.weeks, 320);
  legend(svg, theme, Math.round(bottom) + 36);

  if (sample) {
    svg.add(
      svg.text('SAMPLE DATA', { face: 'monoMedium', size: 23, x: 0, y: Math.round(bottom) + 36, fill: theme.accentInk, tracking: 0.14 }),
    );
  }
  return svg.toString();
}
