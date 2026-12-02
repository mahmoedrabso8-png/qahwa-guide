// scripts/build-auto.mjs — Generates & refreshes saudi-coffee-deals.html from data/machines.json
// and ensures sitemap.xml includes it. Runs automatically on CI schedule & push.
import fs from 'node:fs';

const machines = JSON.parse(fs.readFileSync('data/machines.json', 'utf8'));
const todayIso = new Date().toISOString().slice(0, 10);
const todayAr = new Intl.DateTimeFormat('ar-SA-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Riyadh' }).format(new Date());

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const cardsHtml = machines.map((m) => `
    <div class="product-box" data-cat="${esc(m.cat)}" data-tier="${esc(m.tier)}">
      <div class="product-box-header">
        <img class="product-img-thumb" src="/assets/img/${esc(m.cat)}.svg" alt="${esc(m.name)}" width="78" height="78" loading="lazy" />
        <h3>${esc(m.name)} <small style="font-size:.78rem;color:var(--muted)">(${esc(m.catAr)})</small></h3>
        <span class="price-pill">${esc(m.priceRange)}</span>
      </div>
      <p><strong>الميزة الأبرز:</strong> ${esc(m.highlight)} · <strong>النظام/المقاس:</strong> ${esc(m.portafilter)}.</p>
      <div class="cta-row">
        <a target="_blank" rel="nofollow sponsored noopener" href="${esc(m.amazon)}" data-product="${esc(m.id)}" data-store="amazon" class="btn btn-amazon">السعر اليوم في أمازون السعودية</a>
        <a target="_blank" rel="nofollow sponsored noopener" href="${esc(m.noon)}" data-product="${esc(m.id)}" data-store="noon" class="btn btn-noon">السعر اليوم في نون</a>
        <a href="${esc(m.guide)}" class="btn btn-outline">اقرأ المراجعة ←</a>
      </div>
    </div>`).join('\n');

const itemListLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'دليل عروض وأسعار مكائن القهوة اليوم في السعودية',
  numberOfItems: machines.length,
  itemListElement: machines.map((m, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: m.name,
    url: 'https://qahwa.maelumatii.com' + m.guide,
  })),
};

const breadcrumbLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: 'https://qahwa.maelumatii.com/' },
    { '@type': 'ListItem', position: 2, name: 'عروض وأسعار مكائن القهوة اليوم في السعودية', item: 'https://qahwa.maelumatii.com/saudi-coffee-deals' },
  ],
};

const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: 'ما أفضل مكينة إسبريسو بحدود 1000 ريال في السعودية اليوم؟', acceptedAnswer: { '@type': 'Answer', text: 'تتصدر HiBREW H10A (بورتافلتر 58 ملم وتحكم PID) وديلونجي ديديكا EC685 (حجم نحيف واعتمادية عالية) فئة 700–1,000 ريال في أمازون السعودية ونون.' } },
    { '@type': 'Question', name: 'هل الأسعار المعروضة نهائية؟', acceptedAnswer: { '@type': 'Answer', text: 'الأسعار المعروضة نطاقات سوقية تقريبية بالريال السعودي، وتتغير يومياً مع العروض الموسمية؛ اضغط زر أمازون السعودية أو نون لمعرفة السعر الفعلي والتوفر الآن.' } },
  ],
};

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>عروض وأسعار مكائن القهوة اليوم في السعودية 2026 | دليل القهوة الخليجي</title>
  <meta name="description" content="قارن أسعار وعروض أشهر 15 مكينة قهوة ومطحنة في السعودية اليوم عبر أمازون السعودية ونون: إسبريسو، أوتوماتيكية، كبسولات، ودلال سعودية محدثة ${esc(todayAr)}." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/style.css?v=19" />
  <link rel="canonical" href="https://qahwa.maelumatii.com/saudi-coffee-deals" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="دليل القهوة الخليجي" />
  <meta property="og:locale" content="ar_AR" />
  <meta property="og:title" content="عروض وأسعار مكائن القهوة اليوم في السعودية 2026 | دليل القهوة الخليجي" />
  <meta property="og:description" content="قارن أسعار وعروض أشهر مكائن القهوة والمطاحن في السعودية اليوم عبر أمازون ونون." />
  <meta property="og:url" content="https://qahwa.maelumatii.com/saudi-coffee-deals" />
  <meta property="og:image" content="https://qahwa.maelumatii.com/assets/og-image.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="https://qahwa.maelumatii.com/assets/og-image.png" />
  <link rel="manifest" href="/manifest.json" />
  <meta name="theme-color" content="#2c1810" />
  <script type="application/ld+json">${JSON.stringify(itemListLd)}</script>
  <script type="application/ld+json">${JSON.stringify(breadcrumbLd)}</script>
  <script type="application/ld+json">${JSON.stringify(faqLd)}</script>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a href="/" class="brand">
        <div class="brand-icon">☕</div>
        <span>دليل القهوة<small>مراجعات ومقارنات مكائن القهوة في الخليج</small></span>
      </a>
      <button class="menu-toggle" aria-label="القائمة">☰</button>
      <ul class="nav-links">
        <li><a href="/">الرئيسية</a></li>
        <li><a href="/saudi-coffee-deals" class="active">عروض اليوم</a></li>
        <li><a href="/espresso-machines/">مكائن الإسبريسو</a></li>
        <li><a href="/automatic-machines/">الأوتوماتيكية</a></li>
        <li><a href="/capsule-turkish/">الكبسولات والتركية</a></li>
        <li><a href="/comparisons/">المقارنات</a></li>
        <li><a href="/grinders-accessories/">المطاحن والأدوات</a></li>
      </ul>
    </div>
  </header>
  <div class="disclosure-bar">
    <div class="container">بصفتنا شركاء في برنامجي أمازون ونون للعمولة، قد نحصل على عمولة من عمليات الشراء المؤهلة عبر الروابط في هذا الموقع دون أي تكلفة إضافية عليك.</div>
  </div>
  <main>
    <div class="article-wrapper">
      <div class="breadcrumbs"><a href="/">الرئيسية</a> / <span>عروض وأسعار مكائن القهوة في السعودية</span></div>
      <div class="article-header">
        <span class="tag">محدث تلقائياً • ${esc(todayAr)}</span>
        <h1>عروض وأسعار مكائن القهوة اليوم في السعودية (أمازون ونون)</h1>
        <p>مقارنة سريعة لأشهر ${machines.length} مكينة قهوة ومطحنة في السوق السعودي مصنفة حسب النوع والميزانية، مع روابط مباشرة للتحقق من السعر الفعلي والتوفر في أمازون السعودية ونون.</p>
      </div>
      <div id="deals-filters" style="display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 22px">
        <button type="button" class="btn btn-primary deal-flt" data-cat="all" style="padding:8px 14px;font-size:.88rem">الكل (${machines.length})</button>
        <button type="button" class="btn btn-outline deal-flt" data-cat="espresso" style="padding:8px 14px;font-size:.88rem">إسبريسو</button>
        <button type="button" class="btn btn-outline deal-flt" data-cat="auto" style="padding:8px 14px;font-size:.88rem">أوتوماتيكية</button>
        <button type="button" class="btn btn-outline deal-flt" data-cat="capsule" style="padding:8px 14px;font-size:.88rem">كبسولات</button>
        <button type="button" class="btn btn-outline deal-flt" data-cat="turkish" style="padding:8px 14px;font-size:.88rem">تركية وسعودية</button>
        <button type="button" class="btn btn-outline deal-flt" data-cat="grinder" style="padding:8px 14px;font-size:.88rem">مطاحن</button>
      </div>
      <div id="deals-list">${cardsHtml}</div>
    </div>
  </main>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-bottom">
        <span>© 2026 دليل القهوة الخليجي — آخر تحديث تلقائي: ${esc(todayIso)}.</span>
        <span>الأسعار تقريبية بالريال السعودي؛ تحقق من السعر النهائي في المتجر.</span>
      </div>
    </div>
  </footer>
  <script>
  document.addEventListener("DOMContentLoaded", function() {
    var btns = document.querySelectorAll(".deal-flt");
    var boxes = document.querySelectorAll("#deals-list .product-box");
    btns.forEach(function(b) {
      b.addEventListener("click", function() {
        var c = b.getAttribute("data-cat");
        btns.forEach(function(x) { x.classList.toggle("btn-primary", x === b); x.classList.toggle("btn-outline", x !== b); });
        boxes.forEach(function(el) { el.style.display = (c === "all" || el.getAttribute("data-cat") === c) ? "" : "none"; });
      });
    });
  });
  </script>
  <script src="/assets/affiliate-config.js"></script>
  <script src="/assets/app.js"></script>
</body>
</html>
`;

fs.writeFileSync('saudi-coffee-deals.html', html, 'utf8');

// Ensure sitemap.xml includes /saudi-coffee-deals
let sm = fs.readFileSync('sitemap.xml', 'utf8');
const dealsLoc = 'https://qahwa.maelumatii.com/saudi-coffee-deals';
if (!sm.includes(dealsLoc)) {
  sm = sm.replace('</urlset>', `  <url><loc>${dealsLoc}</loc><lastmod>${todayIso}</lastmod><priority>0.9</priority></url>\n</urlset>`);
  fs.writeFileSync('sitemap.xml', sm, 'utf8');
}
console.log(`Generated saudi-coffee-deals.html (${machines.length} machines, updated ${todayIso})`);
