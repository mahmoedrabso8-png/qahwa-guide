// scripts/build-auto.mjs — Generates & refreshes saudi-coffee-deals.html, uae-coffee-deals.html,
// egypt-coffee-deals.html, sitemap.xml entries, and feed.xml from data/machines.json.
import fs from 'node:fs';
import crypto from 'node:crypto';

// The consent banner and the analytics bootstrap are maintained as one block in
// the hand-written pages. These three pages are generated, so they take the same
// block from index.html instead of carrying a copy that drifts from it.
// CONSENT_SHA pins the block: if it changes upstream, this build fails until
// someone has looked at the change.
const CONSENT_SHA = '89f903ba54e278f89e300eea266d38086205681887a65536c6b61bc3736f4e13';
function readConsentBlock() {
  const src = fs.readFileSync('index.html', 'utf8');
  const start = src.indexOf('window.dataLayer');
  const end = src.indexOf('</script>', src.indexOf('document.body.appendChild(d)', start));
  if (start < 0 || end < 0) throw new Error('consent block not found in index.html');
  const block = src.slice(start, end);
  const sha = crypto.createHash('sha256').update(block).digest('hex');
  if (sha !== CONSENT_SHA) throw new Error(`consent block in index.html changed (sha ${sha}); review it, then update CONSENT_SHA`);
  return block;
}
const consentBlock = readConsentBlock();

const machines = JSON.parse(fs.readFileSync('data/machines.json', 'utf8'));
const todayIso = new Date().toISOString().slice(0, 10);
const todayAr = new Intl.DateTimeFormat('ar-SA-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Riyadh' }).format(new Date());

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MARKETS = [
  {
    cc: 'sa',
    slug: 'saudi-coffee-deals',
    file: 'saudi-coffee-deals.html',
    countryAr: 'السعودية',
    curWord: 'بالريال السعودي',
    sym: 'ر.س',
    amzHost: 'www.amazon.sa',
    amzTag: 'zezo0b8-21',
    amzLabel: 'تحقق من السعر في أمازون السعودية',
    amzShort: 'أمازون السعودية',
    noonPath: 'saudi-ar',
    noonLabel: 'تحقق من السعر في نون',
    noonShort: 'نون السعودية',
    mult: 1,
    roundTo: 10,
    faqQ: 'ما أفضل مكينة إسبريسو بحدود 1000 ريال في السعودية؟',
    faqA: 'تتصدر HiBREW H10A (بورتافلتر 58 ملم وتحكم PID) وديلونجي ديديكا EC685 (حجم نحيف واعتمادية عالية) فئة المكائن الاقتصادية في أمازون السعودية ونون.',
  },
  {
    cc: 'ae',
    slug: 'uae-coffee-deals',
    file: 'uae-coffee-deals.html',
    countryAr: 'الإمارات',
    curWord: 'بالدرهم الإماراتي',
    sym: 'د.إ',
    amzHost: 'www.amazon.ae',
    amzTag: 'zezo090-21',
    amzLabel: 'تحقق من السعر في أمازون الإمارات',
    amzShort: 'أمازون الإمارات',
    noonPath: 'uae-ar',
    noonLabel: 'تحقق من السعر في نون الإمارات',
    noonShort: 'نون الإمارات',
    mult: 0.98,
    roundTo: 10,
    faqQ: 'ما أفضل مكينة إسبريسو بحدود 1000 درهم في الإمارات؟',
    faqA: 'تتصدر HiBREW H10A (بورتافلتر 58 ملم وتحكم PID) وديلونجي ديديكا EC685 فئة المكائن الاقتصادية في أمازون الإمارات ونون الإمارات.',
  },
  {
    cc: 'eg',
    slug: 'egypt-coffee-deals',
    file: 'egypt-coffee-deals.html',
    countryAr: 'مصر',
    curWord: 'بالجنيه المصري',
    sym: 'ج.م',
    amzHost: 'www.amazon.eg',
    amzTag: 'zezo008-21',
    amzLabel: 'تحقق من السعر في أمازون مصر',
    amzShort: 'أمازون مصر',
    noonPath: 'egypt-ar',
    noonLabel: 'تحقق من السعر في نون مصر',
    noonShort: 'نون مصر',
    mult: 13.2,
    roundTo: 100,
    faqQ: 'ما أفضل مكينة إسبريسو منزلية اقتصادية في مصر؟',
    faqA: 'تعد HiBREW H10B وديلونجي ديديكا EC685 ونسبريسو إينيسيا من أكثر المكائن طلباً وتوفراً على أمازون مصر ونون مصر بأسعار تنافسية.',
  },
];

function marketLinks(m, market) {
  const amzUrlObj = new URL(m.amazon);
  amzUrlObj.hostname = market.amzHost;
  amzUrlObj.searchParams.set('tag', market.amzTag);
  const amazon = amzUrlObj.toString();
  let noon = m.noon;
  if (market.cc !== 'sa') {
    const q = amzUrlObj.searchParams.get('k') || m.name;
    noon = `https://www.noon.com/${market.noonPath}/search/?q=${encodeURIComponent(q)}`;
  }
  return { amazon, noon };
}

for (const mk of MARKETS) {
  const localMachines = machines.map((m) => ({ ...m, ...marketLinks(m, mk) }));
  const cardsHtml = localMachines.map((m) => `
    <div class="product-box" data-cat="${esc(m.cat)}" data-tier="${esc(m.tier)}">
      <div class="product-box-header">
        <img class="product-img-thumb" src="/assets/img/${esc(m.cat)}.svg" alt="${esc(m.name)}" width="78" height="78" loading="lazy" />
        <h3>${esc(m.name)} <small style="font-size:.78rem;color:var(--muted)">(${esc(m.catAr)})</small></h3>
        <span class="price-pill">السعر يتغير، تحقق من المتجر</span>
      </div>
      <p><strong>الميزة الأبرز:</strong> ${esc(m.highlight)} · <strong>النظام/المقاس:</strong> ${esc(m.portafilter)}.</p>
      <div class="cta-row">
        <a target="_blank" rel="nofollow sponsored noopener" href="${esc(m.amazon)}" data-product="${esc(m.id)}" data-store="amazon" class="btn btn-amazon">${esc(mk.amzLabel)}</a>
        <a target="_blank" rel="nofollow sponsored noopener" href="${esc(m.noon)}" data-product="${esc(m.id)}" data-store="noon" class="btn btn-noon">${esc(mk.noonLabel)}</a>
        <a href="${esc(m.guide)}" class="btn btn-outline">اقرأ المراجعة ←</a>
      </div>
    </div>`).join('\n');

  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `دليل عروض وأسعار مكائن القهوة في ${mk.countryAr}`,
    numberOfItems: localMachines.length,
    itemListElement: localMachines.map((m, i) => ({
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
      { '@type': 'ListItem', position: 2, name: `عروض وأسعار مكائن القهوة في ${mk.countryAr}`, item: `https://qahwa.maelumatii.com/${mk.slug}` },
    ],
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: mk.faqQ, acceptedAnswer: { '@type': 'Answer', text: mk.faqA } },
      { '@type': 'Question', name: 'هل الأسعار المعروضة نهائية؟', acceptedAnswer: { '@type': 'Answer', text: `الأسعار المعروضة نطاقات سوقية تقريبية ${mk.curWord}، وتتغير يومياً مع العروض الموسمية؛ اضغط زر ${mk.amzShort} أو ${mk.noonShort} لمعرفة السعر الفعلي والتوفر الآن.` } },
    ],
  };

  const hubBar = `<div class="country-hub-bar" aria-label="اختر الدولة">
        <a href="/saudi-coffee-deals"${mk.cc === 'sa' ? ' class="active"' : ''}>🇸🇦 عروض السعودية (ر.س)</a>
        <a href="/uae-coffee-deals"${mk.cc === 'ae' ? ' class="active"' : ''}>🇦🇪 عروض الإمارات (د.إ)</a>
        <a href="/egypt-coffee-deals"${mk.cc === 'eg' ? ' class="active"' : ''}>🇪🇬 عروض مصر (ج.م)</a>
      </div>`;

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1982414703735990" crossorigin="anonymous"></script>
  <script>${consentBlock}</script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>عروض وأسعار مكائن القهوة في ${esc(mk.countryAr)} 2026 | دليل القهوة الخليجي</title>
  <meta name="description" content="قارن أسعار وعروض أشهر ${localMachines.length} مكينة قهوة ومطحنة في ${esc(mk.countryAr)} عبر ${esc(mk.amzShort)} و${esc(mk.noonShort)}: إسبريسو، أوتوماتيكية، كبسولات، ومطاحن. صفحة محدثة ${esc(todayAr)}." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=optional" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/style.css?v=24" />
  <link rel="canonical" href="https://qahwa.maelumatii.com/${mk.slug}" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="دليل القهوة الخليجي" />
  <meta property="og:locale" content="ar_AR" />
  <meta property="og:title" content="عروض وأسعار مكائن القهوة في ${esc(mk.countryAr)} 2026 | دليل القهوة الخليجي" />
  <meta property="og:description" content="قارن أسعار وعروض أشهر مكائن القهوة والمطاحن في ${esc(mk.countryAr)} عبر أمازون ونون." />
  <meta property="og:url" content="https://qahwa.maelumatii.com/${mk.slug}" />
  <meta property="og:image" content="https://qahwa.maelumatii.com/assets/og-image.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="https://qahwa.maelumatii.com/assets/og-image.png" />
  <link rel="manifest" href="/manifest.json" />
  <meta name="theme-color" content="#2c1810" />
  <script type="application/ld+json">${JSON.stringify(itemListLd)}</script>
  <script type="application/ld+json">${JSON.stringify(breadcrumbLd)}</script>
  <script type="application/ld+json">${JSON.stringify(faqLd)}</script>
</head>
<body data-cc="${mk.cc}">
  <header class="site-header">
    <div class="container header-inner">
      <a href="/" class="brand">
        <div class="brand-icon">☕</div>
        <span>دليل القهوة<small>مراجعات ومقارنات مكائن القهوة في الخليج ومصر</small></span>
      </a>
      <button class="menu-toggle" aria-label="القائمة">☰</button>
      <ul class="nav-links">
        <li><a href="/">الرئيسية</a></li>
        <li><a href="/${mk.slug}" class="active">العروض</a></li>
        <li><a href="/coffee-ratio-calculator">حاسبة القهوة</a></li>
        <li><a href="/espresso-machines/">مكائن الإسبريسو</a></li>
        <li><a href="/automatic-machines/">الأوتوماتيكية</a></li>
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
      <div class="breadcrumbs"><a href="/">الرئيسية</a> / <span>عروض وأسعار مكائن القهوة في ${esc(mk.countryAr)}</span></div>
      <div class="article-header">
        <span class="tag">دليل شراء ومقارنة</span>
        <h1>عروض وأسعار مكائن القهوة في ${esc(mk.countryAr)} (أمازون ونون)</h1>
        <p>مقارنة سريعة لأشهر ${localMachines.length} مكينة قهوة ومطحنة في ${esc(mk.countryAr)} مصنفة حسب النوع والميزانية ${esc(mk.curWord)}، مع روابط مباشرة للتحقق من السعر الفعلي والتوفر في ${esc(mk.amzShort)} و${esc(mk.noonShort)}.</p>
        ${hubBar}
      </div>
      <section class="product-box" id="machine-compare" style="margin:18px 0 24px">
        <h2 style="margin-top:0">⚔️ قارن بين أي مكينتين جنباً إلى جنب (${esc(mk.countryAr)})</h2>
        <p style="color:var(--muted);font-size:.92rem;margin-bottom:12px">اختر مكينتين من القائمة لمقارنة الفئة السعرية ومقاس البورتافلتر وأبرز المميزات وروابط الشراء المباشرة:</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px">
          <div><label for="cmp-a" style="display:block;font-weight:700;font-size:.86rem;margin-bottom:4px">المكينة الأولى</label><select id="cmp-a" style="width:100%;padding:9px;border-radius:10px;border:1px solid var(--border,#ddd);font:inherit">${localMachines.map((m, i) => `<option value="${esc(m.id)}"${i === 1 ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div>
          <div><label for="cmp-b" style="display:block;font-weight:700;font-size:.86rem;margin-bottom:4px">المكينة الثانية</label><select id="cmp-b" style="width:100%;padding:9px;border-radius:10px;border:1px solid var(--border,#ddd);font:inherit">${localMachines.map((m, i) => `<option value="${esc(m.id)}"${i === 2 ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div>
        </div>
        <div id="cmp-out" style="overflow-x:auto"></div>
      </section>
      <div id="deals-filters" style="display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 22px">
        <button type="button" class="btn btn-primary deal-flt" data-cat="all" style="padding:8px 14px;font-size:.88rem">الكل (${localMachines.length})</button>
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
        <span>© 2026 دليل القهوة الخليجي — الأسعار نطاقات تقديرية مكتوبة يدوياً؛ تحقق من المتجر.</span>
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
    var MS = ${JSON.stringify(localMachines)};
    var selA = document.getElementById("cmp-a"), selB = document.getElementById("cmp-b"), out = document.getElementById("cmp-out");
    function escH(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
    function renderCmp(){
      var a = MS.find(function(x){return x.id===selA.value;}) || MS[0];
      var b = MS.find(function(x){return x.id===selB.value;}) || MS[1];
      if(!a||!b||!out)return;
      out.innerHTML = '<table style="width:100%;border-collapse:collapse;font-size:.93rem"><thead><tr><th style="text-align:right;padding:9px;border-bottom:2px solid var(--border,#ddd)">وجه المقارنة</th><th style="text-align:right;padding:9px;border-bottom:2px solid var(--border,#ddd)">'+escH(a.name)+'</th><th style="text-align:right;padding:9px;border-bottom:2px solid var(--border,#ddd)">'+escH(b.name)+'</th></tr></thead><tbody>'
        +'<tr><td style="padding:8px;border-bottom:1px solid var(--border,#eee)"><strong>النوع</strong></td><td style="padding:8px;border-bottom:1px solid var(--border,#eee)">'+escH(a.catAr)+'</td><td style="padding:8px;border-bottom:1px solid var(--border,#eee)">'+escH(b.catAr)+'</td></tr>'
        +'<tr><td style="padding:8px;border-bottom:1px solid var(--border,#eee)"><strong>الفئة السعرية</strong></td><td style="padding:8px;border-bottom:1px solid var(--border,#eee)"><strong>'+'السعر يتغير، تحقق من المتجر'+'</strong></td><td style="padding:8px;border-bottom:1px solid var(--border,#eee)"><strong>'+'السعر يتغير، تحقق من المتجر'+'</strong></td></tr>'
        +'<tr><td style="padding:8px;border-bottom:1px solid var(--border,#eee)"><strong>البورتافلتر / النظام</strong></td><td style="padding:8px;border-bottom:1px solid var(--border,#eee)">'+escH(a.portafilter)+'</td><td style="padding:8px;border-bottom:1px solid var(--border,#eee)">'+escH(b.portafilter)+'</td></tr>'
        +'<tr><td style="padding:8px;border-bottom:1px solid var(--border,#eee)"><strong>الميزة الأبرز</strong></td><td style="padding:8px;border-bottom:1px solid var(--border,#eee)">'+escH(a.highlight)+'</td><td style="padding:8px;border-bottom:1px solid var(--border,#eee)">'+escH(b.highlight)+'</td></tr>'
        +'<tr><td style="padding:8px"><strong>الشراء والمراجعة</strong></td>'
        +'<td style="padding:8px"><a target="_blank" rel="nofollow sponsored noopener" href="'+escH(a.amazon)+'" class="btn btn-amazon" style="padding:6px 10px;font-size:.82rem;margin:2px">أمازون</a> <a target="_blank" rel="nofollow sponsored noopener" href="'+escH(a.noon)+'" class="btn btn-noon" style="padding:6px 10px;font-size:.82rem;margin:2px">نون</a> <a href="'+escH(a.guide)+'" style="font-size:.84rem">المراجعة</a></td>'
        +'<td style="padding:8px"><a target="_blank" rel="nofollow sponsored noopener" href="'+escH(b.amazon)+'" class="btn btn-amazon" style="padding:6px 10px;font-size:.82rem;margin:2px">أمازون</a> <a target="_blank" rel="nofollow sponsored noopener" href="'+escH(b.noon)+'" class="btn btn-noon" style="padding:6px 10px;font-size:.82rem;margin:2px">نون</a> <a href="'+escH(b.guide)+'" style="font-size:.84rem">المراجعة</a></td></tr>'
        +'</tbody></table>';
    }
    if(selA && selB){ selA.addEventListener("change", renderCmp); selB.addEventListener("change", renderCmp); renderCmp(); }
  });
  </script>
  <script src="/assets/affiliate-config.js?v=26"></script>
  <script src="/assets/app.js?v=26"></script>
</body>
</html>
`;

  fs.writeFileSync(mk.file, html, 'utf8');
}

// Ensure sitemap.xml includes all 3 country deal pages + calculator
let sm = fs.readFileSync('sitemap.xml', 'utf8');
for (const loc of [
  'https://qahwa.maelumatii.com/saudi-coffee-deals',
  'https://qahwa.maelumatii.com/uae-coffee-deals',
  'https://qahwa.maelumatii.com/egypt-coffee-deals',
  'https://qahwa.maelumatii.com/coffee-ratio-calculator',
  'https://qahwa.maelumatii.com/espresso-machines/best-coffee-machines-egypt-2026',
  'https://qahwa.maelumatii.com/espresso-machines/best-espresso-machines-uae-2026',
  'https://qahwa.maelumatii.com/grinders-accessories/specialty-coffee-beans-guide-gulf-egypt',
]) {
  if (!sm.includes(loc)) {
    sm = sm.replace('</urlset>', `  <url><loc>${loc}</loc><lastmod>${todayIso}</lastmod><priority>0.9</priority></url>\n</urlset>`);
  }
}
fs.writeFileSync('sitemap.xml', sm, 'utf8');

// Emit RSS 2.0 feed.xml for qahwa.maelumatii.com
const xEsc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const feedItems = [
  {
    title: 'عروض وأسعار مكائن القهوة في السعودية',
    link: 'https://qahwa.maelumatii.com/saudi-coffee-deals',
    desc: `مقارنة وأسعار أشهر ${machines.length} مكينة قهوة ومطحنة في أمازون السعودية ونون مع أداة مقارنة فورية.`,
  },
  {
    title: 'عروض وأسعار مكائن القهوة في الإمارات',
    link: 'https://qahwa.maelumatii.com/uae-coffee-deals',
    desc: `مقارنة وأسعار أشهر ${machines.length} مكينة قهوة ومطحنة في أمازون الإمارات ونون الإمارات بالدرهم.`,
  },
  {
    title: 'عروض وأسعار مكائن القهوة في مصر',
    link: 'https://qahwa.maelumatii.com/egypt-coffee-deals',
    desc: `مقارنة وأسعار أشهر ${machines.length} مكينة قهوة ومطحنة في أمازون مصر ونون مصر بالجنيه المصري.`,
  },
  {
    title: 'حاسبة توفير القهوة المنزلية ونسب تحضير الإسبريسو وV60',
    link: 'https://qahwa.maelumatii.com/coffee-ratio-calculator',
    desc: 'احسب كم توفر سنوياً مقارنة بالكافيهات في السعودية والإمارات ومصر + معيار البن والماء الدقيق.',
  },
  {
    title: 'أفضل مكائن القهوة والإسبريسو في مصر 2026 حسب الميزانية',
    link: 'https://qahwa.maelumatii.com/espresso-machines/best-coffee-machines-egypt-2026',
    desc: 'مقارنة أفضل مكائن القهوة والإسبريسو المتوفرة على أمازون مصر ونون بالجنيه المصري.',
  },
  {
    title: 'أفضل مكائن الإسبريسو والقهوة المنزلية في الإمارات 2026',
    link: 'https://qahwa.maelumatii.com/espresso-machines/best-espresso-machines-uae-2026',
    desc: 'دليل اختيار مكائن الإسبريسو والأوتوماتيكية في الإمارات بالدرهم عبر أمازون الإمارات ونون.',
  },
  {
    title: 'دليل اختيار حبوب القهوة المختصة والمحامص في السعودية والإمارات ومصر',
    link: 'https://qahwa.maelumatii.com/grinders-accessories/specialty-coffee-beans-guide-gulf-egypt',
    desc: 'كيف تقرأ كيس القهوة المختصة وتختار الحبوب المناسبة للإسبريسو وV60.',
  },
  ...machines.map((m) => ({
    title: `${m.name} — ${m.catAr}`,
    link: 'https://qahwa.maelumatii.com' + m.guide,
    desc: `${m.highlight} · النظام/المقاس: ${m.portafilter}.`,
  })),
];
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n<title>دليل القهوة الخليجي — عروض ومراجعات مكائن القهوة في السعودية والإمارات ومصر</title>\n<link>https://qahwa.maelumatii.com/</link>\n<atom:link href="https://qahwa.maelumatii.com/feed.xml" rel="self" type="application/rss+xml"/>\n<description>أحدث عروض ومراجعات ومقارنات مكائن القهوة والمطاحن وأدوات الباريستا في السعودية والإمارات ومصر.</description>\n<language>ar</language>\n<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n${feedItems.map((it) => `<item><title>${xEsc(it.title)}</title><link>${xEsc(it.link)}</link><guid isPermaLink="true">${xEsc(it.link)}</guid><pubDate>${new Date().toUTCString()}</pubDate><description>${xEsc(it.desc)}</description></item>`).join('\n')}\n</channel>\n</rss>\n`;
fs.writeFileSync('feed.xml', rssXml, 'utf8');
console.log(`Generated SA/AE/EG coffee deals + feed.xml (${machines.length} machines × 3 markets, ${todayIso})`);
