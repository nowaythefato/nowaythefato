// Generates activity-dark.svg and activity-light.svg.
//
//   node scripts/activity.mjs --out <dir>   real data (needs GITHUB_TOKEN)
//   node scripts/activity.mjs --sample      made-up data, written to preview/
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { themes } from './tokens.mjs';
import { fetchActivity, summarize } from './lib/activity-data.mjs';
import { activityCard } from './lib/activity-card.mjs';

/** Obviously fictitious numbers and a regular pattern, for local preview only. */
function sampleStats() {
  const start = Date.UTC(2000, 0, 2); // a Sunday
  const weeks = Array.from({ length: 53 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => ({
      date: new Date(start + (w * 7 + d) * 86_400_000).toISOString().slice(0, 10),
      level: (w + d) % 5,
    })),
  );
  return { since: 2000, lastYear: 1234, allTime: 5678, currentStreak: 12, longestStreak: 34, weeks };
}

async function realStats() {
  const token = process.env.GITHUB_TOKEN;
  const login = process.env.GITHUB_LOGIN || 'nowaythefato';
  if (!token) throw new Error('Set GITHUB_TOKEN, or use --sample for a local preview.');
  const stats = summarize(await fetchActivity(login, token));
  // An empty calendar almost certainly means the token cannot see the data:
  // better to fail than to publish a card full of zeros.
  if (stats.allTime === 0) throw new Error(`No contributions returned for "${login}"; nothing was written.`);
  return stats;
}

const args = process.argv.slice(2);
const sample = args.includes('--sample');
const outFlag = args.indexOf('--out');
const out =
  outFlag >= 0 ? resolve(args[outFlag + 1]) : fileURLToPath(new URL(sample ? '../preview' : '../.output', import.meta.url));

const stats = sample ? sampleStats() : await realStats();
mkdirSync(out, { recursive: true });
for (const theme of Object.values(themes)) {
  writeFileSync(resolve(out, `activity-${theme.name}.svg`), activityCard(theme, stats, { sample }));
}

const { weeks, ...summary } = stats;
console.log(sample ? 'Sample data:' : 'Contributions:', summary, `-> ${out}`);
