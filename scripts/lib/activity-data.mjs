// Reads the contribution calendar from the GitHub GraphQL API and turns it
// into the numbers shown on the activity card.

const ENDPOINT = 'https://api.github.com/graphql';
const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

const CALENDAR = `
  contributionCalendar {
    totalContributions
    weeks { contributionDays { date contributionCount contributionLevel } }
  }`;

async function query(token, text, variables) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'User-Agent': 'profile-activity-card' },
    body: JSON.stringify({ query: text, variables }),
  });
  if (!response.ok) throw new Error(`GitHub API answered ${response.status}: ${await response.text()}`);
  const { data, errors } = await response.json();
  if (errors?.length) throw new Error(`GitHub API error: ${errors.map((e) => e.message).join('; ')}`);
  if (!data?.user) throw new Error(`User "${variables.login}" not found`);
  return data.user;
}

const days = (calendar) =>
  calendar.weeks.map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVELS.indexOf(day.contributionLevel),
    })),
  );

export async function fetchActivity(login, token, now = new Date()) {
  // Without a date range the API returns the same "last year" shown on the profile.
  const user = await query(
    token,
    `query($login: String!) { user(login: $login) { createdAt contributionsCollection { ${CALENDAR} } } }`,
    { login },
  );
  const recent = user.contributionsCollection.contributionCalendar;
  const since = new Date(user.createdAt).getUTCFullYear();

  // contributionsCollection takes at most one year per query, so walk year by year.
  const years = [];
  for (let year = since; year <= now.getUTCFullYear(); year++) {
    const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59));
    const { contributionsCollection } = await query(
      token,
      `query($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) { contributionsCollection(from: $from, to: $to) { ${CALENDAR} } }
      }`,
      { login, from: `${year}-01-01T00:00:00Z`, to: (end < now ? end : now).toISOString() },
    );
    const calendar = contributionsCollection.contributionCalendar;
    years.push({
      year,
      total: calendar.totalContributions,
      days: days(calendar).flat().filter((day) => day.date.startsWith(`${year}-`)),
    });
  }

  return { since, lastYear: { total: recent.totalContributions, weeks: days(recent) }, years };
}

const DAY = 86_400_000;

/** Current and longest runs of consecutive days with at least one contribution. */
export function streaks(allDays) {
  const sorted = [...allDays].sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let run = 0;
  let previous = null;
  for (const day of sorted) {
    const time = Date.parse(day.date);
    if (previous !== null && time - previous !== DAY) run = 0;
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
    previous = time;
  }

  // A day that has no contribution yet does not break the current streak.
  let end = sorted.length - 1;
  if (end >= 0 && sorted[end].count === 0) end--;
  let current = 0;
  for (let i = end; i >= 0 && sorted[i].count > 0; i--) {
    if (current > 0 && Date.parse(sorted[i + 1].date) - Date.parse(sorted[i].date) !== DAY) break;
    current++;
  }

  return { current, longest };
}

export function summarize({ since, lastYear, years }) {
  const { current, longest } = streaks(years.flatMap((y) => y.days));
  return {
    since,
    lastYear: lastYear.total,
    allTime: years.reduce((sum, y) => sum + y.total, 0),
    currentStreak: current,
    longestStreak: longest,
    weeks: lastYear.weeks,
  };
}
