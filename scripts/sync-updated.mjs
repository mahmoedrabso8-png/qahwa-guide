// scripts/sync-updated.mjs — Every "last updated" date on the site is generated from git,
// never typed. The visible byline and the schema dateModified both take the date of the
// last commit that touched the page, so a page cannot claim an update it did not have.
// Run before deploying, after sync-counts: `node scripts/sync-updated.mjs`
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const MONTH_RE = MONTHS.join('|');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === '.git' || e.name === 'node_modules') return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

function lastCommitDate(file) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { encoding: 'utf8' }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
  } catch {
    return null;
  }
}

let changedFiles = 0;
let changedSpots = 0;
let stamped = 0;
const missing = [];

for (const file of walk('.').filter((f) => f.endsWith('.html'))) {
  const rel = path.relative('.', file).replace(/\\/g, '/');
  const iso = lastCommitDate(rel);
  if (!iso) {
    missing.push(rel);
    continue;
  }
  const [year, month] = iso.split('-');
  const ar = `${MONTHS[Number(month) - 1]} ${year}`;
  let html = fs.readFileSync(file, 'utf8');
  const before = html;
  let spots = 0;
  const sub = (re, repl) => {
    html = html.replace(re, (...args) => {
      spots++;
      return repl(...args);
    });
  };
  // Visible byline: «آخر تحديث: نوفمبر 2026»
  sub(new RegExp(`(آخر تحديث: )(?:${MONTH_RE}) \\d{4}`, 'g'), (_m, lead) => `${lead}${ar}`);
  // Schema: "dateModified": "2026-11-30"
  sub(/("dateModified"\s*:\s*")[0-9]{4}-[0-9]{2}-[0-9]{2}(")/g, (_m, a, b) => `${a}${iso}${b}`);
  if (spots) stamped++;
  if (html !== before) {
    fs.writeFileSync(file, html, 'utf8');
    changedFiles++;
    changedSpots += spots;
  }
}

console.log(`sync-updated: ${stamped} pages dated from git, ${changedSpots} spots rewritten in ${changedFiles} files.`);
if (missing.length) console.log(`sync-updated: no commit date for ${missing.length} files: ${missing.slice(0, 5).join(', ')}`);
