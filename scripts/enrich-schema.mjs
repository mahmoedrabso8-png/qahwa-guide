import fs from 'node:fs';
import path from 'node:path';

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === '.git' || e.name === 'node_modules') return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

const strip = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
let updated = 0;

for (const f of walk('.').filter((x) => x.endsWith('.html'))) {
  let html = fs.readFileSync(f, 'utf8');
  const orig = html;
  const base = path.basename(f);

  if (!html.includes('rel="manifest"')) {
    const target = html.includes('<!--/seo-->') ? '<!--/seo-->' : '</head>';
    html = html.replace(target, `  <link rel="manifest" href="/manifest.json" />\n  <meta name="theme-color" content="#2c1810" />\n${target}`);
  }

  const h1 = strip((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1]);
  const desc = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] || '';
  const canon = (html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [])[1] || '';

  if (base.startsWith('review-') && !html.includes('"@type": "Product"') && !html.includes('"@type":"Product"') && h1) {
    const pros = [...html.matchAll(/<div class="pros">[\s\S]*?<\/div>/gi)].flatMap((b) => [...b[0].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((x) => strip(x[1]))).filter(Boolean).slice(0, 4);
    const cons = [...html.matchAll(/<div class="cons">[\s\S]*?<\/div>/gi)].flatMap((b) => [...b[0].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((x) => strip(x[1]))).filter(Boolean).slice(0, 4);
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: h1.replace(/^مراجعة\s+/i, '').trim(),
      description: desc,
      url: canon || undefined,
      review: {
        '@type': 'Review',
        author: { '@type': 'Organization', name: 'دليل القهوة الخليجي' },
        ...(pros.length ? { positiveNotes: { '@type': 'ItemList', itemListElement: pros.map((name, i) => ({ '@type': 'ListItem', position: i + 1, name })) } } : {}),
        ...(cons.length ? { negativeNotes: { '@type': 'ItemList', itemListElement: cons.map((name, i) => ({ '@type': 'ListItem', position: i + 1, name })) } } : {}),
      },
    };
    const tag = `  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n`;
    const target = html.includes('<!--/seo-->') ? '<!--/seo-->' : '</head>';
    html = html.replace(target, tag + target);
  } else if (base.startsWith('best-') && !html.includes('"@type": "ItemList"') && !html.includes('"@type":"ItemList"')) {
    const items = [...html.matchAll(/<div class="product-box-header"[^>]*>[\s\S]*?<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)]
      .map((m) => strip(m[1]).replace(/^\d+\.\s*/, ''))
      .filter(Boolean)
      .slice(0, 10);
    if (items.length >= 2) {
      const ld = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: h1 || desc,
        numberOfItems: items.length,
        itemListElement: items.map((name, i) => ({ '@type': 'ListItem', position: i + 1, name })),
      };
      const tag = `  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n`;
      const target = html.includes('<!--/seo-->') ? '<!--/seo-->' : '</head>';
      html = html.replace(target, tag + target);
    }
  }

  if (html !== orig) {
    fs.writeFileSync(f, html, 'utf8');
    updated++;
  }
}

console.log(`Updated schema/manifest in ${updated} HTML files.`);
