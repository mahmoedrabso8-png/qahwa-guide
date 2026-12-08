// scripts/sync-counts.mjs — Single source of truth for every article count on the site.
// Counts the article pages on disk (all .html files except the root non-article pages and the
// category index pages), then rewrites every published count so the homepage, the category hubs,
// the footer, meta descriptions, titles and the runtime counter all show the same number.
// Run before deploying: `node scripts/sync-counts.mjs`
import fs from 'node:fs';
import path from 'node:path';

const ROOT = '.';

// Root pages that are not articles.
const NON_ARTICLE_ROOT = new Set([
  'index.html',
  'about.html',
  'contact.html',
  'privacy.html',
  'affiliate-disclosure.html',
  'saudi-coffee-deals.html',
  'uae-coffee-deals.html',
  'egypt-coffee-deals.html',
  'coffee-ratio-calculator.html',
]);

// Category directories and the Arabic labels each one is announced with on the homepage.
const CATEGORIES = [
  { dir: 'espresso-machines', labels: ['مكائن الإسبريسو', 'الإسبريسو'] },
  { dir: 'automatic-machines', labels: ['الأوتوماتيكية والباردة', 'الأوتوماتيكية'] },
  { dir: 'capsule-turkish', labels: ['الكبسولات والتركية والقهوة السعودية', 'الكبسولات والتركية والسعودية', 'الكبسولات والسعودية'] },
  { dir: 'comparisons', labels: ['المقارنات المباشرة VS', 'المقارنات VS'] },
  { dir: 'grinders-accessories', labels: ['المطاحن والأدوات والوصفات', 'المطاحن والأدوات'] },
];

const counts = {};
for (const cat of CATEGORIES) {
  const files = fs.existsSync(cat.dir) ? fs.readdirSync(cat.dir) : [];
  counts[cat.dir] = files.filter((f) => f.endsWith('.html') && f !== 'index.html').length;
}
const total = Object.values(counts).reduce((a, b) => a + b, 0);

if (!total) {
  console.error('sync-counts: no article pages found — refusing to write zeros.');
  process.exit(1);
}

// Sitemap sanity check: article URLs listed there must match the pages on disk.
if (fs.existsSync('sitemap.xml')) {
  const locs = [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const articleUrls = locs.filter((u) => {
    const p = new URL(u).pathname.replace(/^\//, '');
    if (!p || NON_ARTICLE_ROOT.has(p)) return false;
    const dir = p.split('/')[0];
    if (!CATEGORIES.some((c) => c.dir === dir)) return false;
    return !p.endsWith('/') && !p.endsWith('index.html');
  });
  if (articleUrls.length !== total) {
    console.error(
      `sync-counts: sitemap lists ${articleUrls.length} article URLs but ${total} article pages exist on disk. Fix sitemap.xml first.`
    );
    process.exit(1);
  }
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === '.git' || e.name === 'node_modules') return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const htmlFiles = walk(ROOT).filter((f) => f.endsWith('.html'));
let changedFiles = 0;
let changedSpots = 0;

for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const dir = rel.includes('/') ? rel.split('/')[0] : '';
  const isCategoryHub = dir && rel === `${dir}/index.html`;
  const catCount = isCategoryHub ? counts[dir] : null;
  let html = fs.readFileSync(file, 'utf8');
  const before = html;
  let spots = 0;
  const sub = (re, repl) => {
    html = html.replace(re, (...args) => {
      spots++;
      return repl(...args);
    });
  };

  // 1. Site-wide totals: "150 دليلاً ومراجعة ومقارنة", "150 دليلاً ومقارنة"
  sub(/(\d[\d,]*)( دليلاً و(?:مراجعة و)?مقارنة)/g, (_m, _n, rest) => `${total}${rest}`);

  if (catCount !== null) {
    // 2. Category hub: "34 دليلاً ومراجعة لمكائن الإسبريسو", "مكائن الإسبريسو (34 مقالاً)"
    sub(/(\d[\d,]*)( دليلاً ومراجعة ل)/g, (_m, _n, rest) => `${catCount}${rest}`);
    sub(/(\d[\d,]*)( دليلاً ل)/g, (_m, _n, rest) => `${catCount}${rest}`);
    sub(/(\d[\d,]*)( مقالاً)/g, (_m, _n, rest) => `${catCount}${rest}`);
  } else {
    // 3. Everywhere else "N مقالاً" is the site total.
    sub(/(\d[\d,]*)( مقالاً)/g, (_m, _n, rest) => `${total}${rest}`);
  }

  // 4. Homepage runtime counter and the "الكل (N)" filter button.
  sub(/(<span id="visible-count">)\d+(<\/span>)/g, (_m, a, b) => `${a}${total}${b}`);
  sub(/(الكل \()\d+(\))/g, (_m, a, b) => `${a}${total}${b}`);

  // 5. Per-category counts in the homepage cards and filter buttons.
  for (const cat of CATEGORIES) {
    for (const label of cat.labels) {
      sub(new RegExp(`(${esc(label)} \\()\\d+(\\))`, 'g'), (_m, a, b) => `${a}${counts[cat.dir]}${b}`);
    }
  }

  if (html !== before) {
    fs.writeFileSync(file, html, 'utf8');
    changedFiles++;
    changedSpots += spots;
  }
}

const summary = CATEGORIES.map((c) => `${c.dir}=${counts[c.dir]}`).join(' ');
console.log(`sync-counts: ${total} articles (${summary}); updated ${changedSpots} spots in ${changedFiles} files.`);
