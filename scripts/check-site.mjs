import fs from 'node:fs';
import path from 'node:path';

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === '.git' || e.name === 'node_modules') return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

const files = walk('.');
const htmls = files.filter((f) => f.endsWith('.html'));
const errors = [];

for (const file of ['ads.txt', '_redirects', '_headers', 'robots.txt', 'sitemap.xml', 'llms.txt', 'manifest.json', 'sw.js', 'e4a9f2c8b1d047e6a3c58f12d9e7b401.txt', 'assets/affiliate-config.js', 'assets/app.js', 'assets/style.css']) {
  if (!fs.existsSync(file)) errors.push(`Missing required file: ${file}`);
}
if (fs.existsSync('llms.txt') && !fs.readFileSync('llms.txt', 'utf8').includes('qahwa.maelumatii.com')) {
  errors.push('llms.txt missing approved domain qahwa.maelumatii.com');
}

let ldCount = 0;
for (const f of htmls) {
  const h = fs.readFileSync(f, 'utf8');
  if (/(?:href|src)="\/[^"]*\/\/[^"]*"/.test(h)) errors.push(`Double-slash URL in ${f}`);
  if (h.includes('coffee.maelumatii.com')) errors.push(`Legacy domain coffee.maelumatii.com in ${f}`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
      ldCount++;
    } catch (e) {
      errors.push(`Invalid JSON-LD in ${f}: ${e.message}`);
    }
  }
  for (const m of h.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    if (m[0].includes('application/ld+json') || !m[1].trim()) continue;
    try {
      new Function(m[1]);
    } catch (e) {
      errors.push(`Invalid inline JS in ${f}: ${e.message}`);
    }
  }
  for (const m of h.matchAll(/(?:href|src)="(\/(?:assets|images|img)[^"#?]*|\/favicon\.[^"#?]*|\/og-[^"#?]*)"/g)) {
    const rel = m[1].slice(1);
    if (!fs.existsSync(rel)) errors.push(`Missing local asset ${rel} referenced in ${f}`);
  }
}

const contact = fs.readFileSync('contact.html', 'utf8');
if (!contact.includes('mailto:') || !contact.includes('contact@maelumatii.com')) {
  errors.push('contact.html missing mailto / contact@maelumatii.com');
}

const aff = fs.readFileSync('assets/affiliate-config.js', 'utf8');
if (!aff.includes('zezo0b8-21') || !aff.includes('s.noon.com')) {
  errors.push('affiliate-config.js missing expected Amazon tag or Noon links');
}

if (errors.length) {
  console.error('CHECK FAILED:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`PASS: ${htmls.length} HTML pages, ${ldCount} JSON-LD blocks, ads.txt, _redirects, _headers, affiliate-config intact.`);
