const { test } = require('node:test'); const assert = require('node:assert/strict');
const neo = require('../scripts/neo-art.cjs');
const data = require('../generated/profile-data.json');

test('every neo card is a well-formed, titled SVG with no script', () => {
  const svgs = [neo.makeHero(data), neo.makeStats(data), neo.makeActivity(data), neo.makeLanguages(data), neo.makeFooter(),
    ...neo.projectsOf(data).slice(0, 6).map((p, i) => neo.makeProjectCard(p, i, data.generatedAt))];
  for (const svg of svgs) {
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/); assert.match(svg, /<title id="title">[^<]+<\/title>/);
    assert.match(svg, /<\/svg>$/); assert.doesNotMatch(svg, /<script|NaN|undefined/);
    assert.match(svg, /prefers-reduced-motion/);
  }
});
test('project cards escape untrusted repo text', () => {
  const svg = neo.makeProjectCard({ name: 'x<y', description: 'a & "b"', language: null, stars: 2, pushedAt: '2026-01-01T00:00:00Z' }, 0, '2026-01-03T00:00:00Z');
  assert.match(svg, /x&lt;y/); assert.match(svg, /a &amp; &quot;b&quot;/); assert.match(svg, /2d ago/);
});
test('description wrapping respects line count and width', () => {
  const lines = neo.wrap('word '.repeat(80), 20, 3); assert.equal(lines.length, 3); assert.ok(lines.every(l => l.length <= 21)); assert.match(lines[2], /…$/);
});
test('greeting follows Sri Lanka time', () => {
  assert.equal(neo.slt('2026-01-01T03:00:00Z').greeting, 'Good morning'); // 08:30 SLT
  assert.equal(neo.slt('2026-01-01T13:00:00Z').greeting, 'Good evening'); // 18:30 SLT
});
test('README links every featured project card and excludes the profile repo', () => {
  const md = neo.makeReadme(data, 'https://p', 'https://l');
  const n = neo.projectsOf(data).slice(0, 6).length;
  assert.equal((md.match(/generated\/neo\/project-\d\.svg/g) || []).length, n); assert.doesNotMatch(md, new RegExp(`github.com/${data.username}/${data.username}"`));
});
