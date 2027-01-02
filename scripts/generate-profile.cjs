/* Public GitHub data only. Secrets are used only in request headers and never saved. */
const fs = require('node:fs');
const path = require('node:path');
const { calendarFromHTML, summarizeCalendar, languageSummary, dateKey } = require('./profile-data.cjs');
const { makeCover, makeLinkButton, makeLanguageBadges, makeDashboard, makeTechMeters, makeSnakeSVG } = require('./design-art.cjs');
const { makeSnakeGIF } = require('./render-arcade.cjs');
const neo = require('./neo-art.cjs');
const PORTFOLIO = 'https://tharindu-portfolio-tau.vercel.app/';
const LINKEDIN = 'https://www.linkedin.com/in/tharindu-abeysinghe-226a912b3/';
// Deployed projects, shown under the badges. Listed by hand: their repos may be private.
const LIVE = [
  { name: 'Forest-Watch SL', url: 'https://forest-watch-two.vercel.app/', blurb: 'Satellite early warnings of forest degradation for four Sri Lankan forests' },
  { name: 'Dakshastra', url: 'https://dakshastra.vercel.app/', blurb: 'AI study helper for university students, built from their own slides, notes and past papers' },
  { name: 'PatientPrep SL', url: 'https://expo.dev/artifacts/eas/2DdABr_RgIgc6Y0rg-3LliEn_0C6rMdICIMaeyfYdtg.apk', blurb: 'Android app that helps patients prepare for doctor visits, with an AI coach in English, Sinhala and Tamil', action: 'Download APK', logo: 'android', linkText: 'Download the Android app (APK)' },
  { name: 'Sanni Yaku', url: 'https://sanni-yaku-web.vercel.app/', blurb: 'Sinhala folk-horror game about the eighteen Sanni demons, free in your browser', action: 'Play live' }
];
// Project cards that should open a different repo than the one GitHub reports (e.g. a project that moved).
// Example: { OldRepoName: 'https://github.com/Tharindu336/New-Repo' }
const REPO_LINKS = {};
// Repo descriptions are shown on the cards; drop stray leading punctuation such as ": ".
const tidy = text => typeof text === 'string' ? text.replace(/^[\s:;,.\-–—|]+/, '').trim() || null : text;
const relink = list => (list || []).map(p => ({ ...p, description: tidy(p.description), ...(REPO_LINKS[p.name] ? { url: REPO_LINKS[p.name] } : {}) }));
// Shown after "now shipping →" on the hero card. Leave empty to show the latest public repo.
const SHIPPING = 'Dakshastra';
const root = path.resolve(__dirname, '..');
const username = process.env.PROFILE_USERNAME || 'Tharindu336';
if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username)) throw new Error('Invalid GitHub username.');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const headers = { 'User-Agent': 'Tharindu-Profile-Dashboard', Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
async function request(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...headers, ...options.headers }, signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error(`GitHub request failed (${response.status}) for ${new URL(url).pathname}. Existing generated assets were preserved.`);
  return response;
}
async function collect() {
  const user = await (await request(`https://api.github.com/users/${username}`)).json();
  const repos = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await (await request(`https://api.github.com/users/${username}/repos?type=owner&per_page=100&page=${page}`)).json();
    repos.push(...batch); if (batch.length < 100) break;
    if (page === 10) throw new Error('Repository pagination limit exceeded; refusing partial totals.');
  }
  const own = repos.filter(r => !r.fork), languages = [];
  // Small concurrency batches respect unauthenticated rate limits.
  for (let i = 0; i < own.length; i += 4) languages.push(...await Promise.all(own.slice(i, i + 4).map(async repo => (await request(repo.languages_url)).json())));
  let days, source;
  if (token) {
    try {
      const query = 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}';
      const payload = await (await request('https://api.github.com/graphql', { method: 'POST', body: JSON.stringify({ query, variables: { login: username } }) })).json();
      if (payload.errors || !payload.data?.user) throw new Error('Contribution query unavailable');
      days = payload.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays).filter(d => d.date <= dateKey(Date.now())).map(d => ({ date: d.date, count: d.contributionCount })).slice(-365);
      source = 'GitHub GraphQL contribution calendar';
    } catch { console.log('GraphQL unavailable; using the public GitHub contribution calendar.'); }
  }
  if (!days) {
    const response = await request(`https://github.com/users/${username}/contributions`, { headers: { Accept: 'text/html', Authorization: '' } });
    days = calendarFromHTML(await response.text()); source = 'Public GitHub contribution calendar';
  }
  if (days.length < 300) throw new Error('Contribution calendar incomplete.');
  const data = {
    username, generatedAt: new Date().toISOString(), calendarSource: source,
    user: { name: user.name || username, url: user.html_url, publicRepos: user.public_repos, followers: user.followers, following: user.following, joined: user.created_at },
    stats: { ...summarizeCalendar(days), stars: own.reduce((n, r) => n + r.stargazers_count, 0), forks: own.reduce((n, r) => n + r.forks_count, 0), ownRepos: own.length },
    days, languages: languageSummary(languages), languageScope: 'Language bytes across owned public repositories; Jupyter Notebook files excluded.',
    projects: [...own].filter(r => r.name.toLowerCase() !== username.toLowerCase() && !r.archived).sort((a, b) => b.pushed_at.localeCompare(a.pushed_at)).slice(0, 6).map(r => ({ name: r.name, url: r.html_url, description: r.description, language: r.language, stars: r.stargazers_count, forks: r.forks_count, pushedAt: r.pushed_at, topics: r.topics || [] })),
    recent: own.sort((a, b) => b.pushed_at.localeCompare(a.pushed_at)).slice(0, 5).map(r => ({ name: r.name, url: r.html_url, pushedAt: r.pushed_at, language: r.language }))
  };
  return data;
}
async function main() {
  const data = process.argv.includes('--cached') ? JSON.parse(fs.readFileSync(path.join(root, 'generated/profile-data.json'), 'utf8')) : await collect();
  data.projects = relink(data.projects); data.recent = relink(data.recent);
  // Render in memory before replacing the last known good snapshot.
  const dashboard = makeDashboard(data), snake = makeSnakeSVG(), gif = makeSnakeGIF();
  fs.mkdirSync(path.join(root, 'generated/neo'), { recursive: true });
  const files = {
    'generated/profile-data.json': JSON.stringify(data, null, 2) + '\n',
    'profile-data.js': 'window.GITHUB_PROFILE = ' + JSON.stringify(data).replaceAll('<', '\\u003c') + ';\n',
    'profile-cover.svg': makeCover(),
    'profile-link-portfolio.svg': makeLinkButton('portfolio'),
    'profile-link-connect.svg': makeLinkButton('connect'),
    'profile-languages.svg': makeLanguageBadges(data),
    'profile-activity.svg': dashboard,
    'profile-tech.svg': makeTechMeters(data),
    'profile-snake-still.svg': snake,
    'profile-snake.gif': gif,
    'generated/neo/hero.svg': neo.makeHero(data, SHIPPING),
    'generated/neo/stats.svg': neo.makeStats(data),
    'generated/neo/activity.svg': neo.makeActivity(data),
    'generated/neo/languages.svg': neo.makeLanguages(data),
    'generated/neo/footer.svg': neo.makeFooter(),
    'README.md': neo.makeReadme(data, PORTFOLIO, LINKEDIN, LIVE)
  };
  neo.projectsOf(data).slice(0, 6).forEach((p, i) => { files[`generated/neo/project-${i + 1}.svg`] = neo.makeProjectCard(p, i, data.generatedAt); });
  for (const [file, contents] of Object.entries(files)) fs.writeFileSync(path.join(root, file), contents);
  console.log(`Generated dashboard: ${data.stats.total} contributions, ${data.stats.ownRepos} owned public repos, ${data.languages.length} languages. Snapshot ${data.generatedAt}`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
