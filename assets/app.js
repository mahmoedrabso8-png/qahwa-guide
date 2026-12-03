document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const toggleBtn = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // 2. Country Switcher (SA / AE / EG) + Bind Affiliate Links across all pages
  const cfg = window.AFFILIATE_CONFIG;
  const COUNTRIES = (cfg && cfg.COUNTRIES) || {
    sa: { ar: "السعودية", short: "السعودية", amzHost: "www.amazon.sa", amzLabel: "أمازون السعودية", noonPath: "saudi-ar", noonLabel: "نون السعودية", sym: "ر.س", deals: "/saudi-coffee-deals" },
    ae: { ar: "الإمارات", short: "الإمارات", amzHost: "www.amazon.ae", amzLabel: "أمازون الإمارات", noonPath: "uae-ar", noonLabel: "نون الإمارات", sym: "د.إ", deals: "/uae-coffee-deals" },
    eg: { ar: "مصر", short: "مصر", amzHost: "www.amazon.eg", amzLabel: "أمازون مصر", noonPath: "egypt-ar", noonLabel: "نون مصر", sym: "ج.م", deals: "/egypt-coffee-deals" }
  };
  const validCC = (c) => (c && COUNTRIES[c] ? c : null);
  const urlCC = (() => { try { return validCC(new URLSearchParams(location.search).get("c")); } catch (e) { return null; } })();
  const bodyCC = validCC(document.body.getAttribute("data-cc"));
  const savedCC = (() => { try { return validCC(localStorage.getItem("qahwa-cc")); } catch (e) { return null; } })();
  let activeCC = urlCC || bodyCC || savedCC || "sa";
  window.__QAHWA_CC = activeCC;

  function queryFromUrl(u, fallback) {
    try {
      const parsed = new URL(u);
      return parsed.searchParams.get("k") || parsed.searchParams.get("q") || fallback;
    } catch (e) { return fallback; }
  }

  function applyCountryLinks(cc) {
    activeCC = validCC(cc) || "sa";
    window.__QAHWA_CC = activeCC;
    const info = COUNTRIES[activeCC];
    const tag = (cfg && cfg.AMAZON_TAGS && cfg.AMAZON_TAGS[activeCC]) || (cfg && cfg.AMAZON_TAG) || "zezo0b8-21";

    if (cfg) {
      document.querySelectorAll("a[data-product][data-store]").forEach((el) => {
        const pid = el.getAttribute("data-product");
        const store = el.getAttribute("data-store");
        const item = cfg.products[pid];
        if (!item) return;

        let url = item[store];
        if (store === "amazon") {
          if (item.asin && !url) url = `https://${info.amzHost}/dp/${encodeURIComponent(item.asin)}`;
          if (!url) return;
          try {
            const u = new URL(url);
            u.hostname = info.amzHost;
            u.searchParams.set("tag", tag);
            url = u.toString();
          } catch (e) {
            if (!url.includes("tag=")) url += (url.includes("?") ? "&" : "?") + "tag=" + encodeURIComponent(tag);
          }
          if (!el.dataset.origLabel) el.dataset.origLabel = el.textContent.trim();
          el.textContent = el.dataset.origLabel.replace(/أمازون(\s+(السعودية|الإمارات|مصر))?/g, info.amzLabel);
        } else if (store === "noon") {
          if (activeCC === "sa") {
            if (!url) return;
            if (cfg.NOON_UTM && !url.includes("utm_source=")) {
              url += (url.includes("?") ? "&" : "?") + cfg.NOON_UTM;
            }
          } else {
            const q = queryFromUrl(item.amazon || item.noon || "", pid.replace(/-/g, " "));
            url = `https://www.noon.com/${info.noonPath}/search/?q=${encodeURIComponent(q)}`;
          }
          if (!el.dataset.origLabel) el.dataset.origLabel = el.textContent.trim();
          el.textContent = el.dataset.origLabel.replace(/نون(\s+(السعودية|الإمارات|مصر))?/g, info.noonLabel);
        }
        el.href = url;
        el.target = "_blank";
        el.rel = "nofollow sponsored noopener";
      });
    }

    document.querySelectorAll(".country-sw button[data-cc]").forEach((b) => {
      const on = b.getAttribute("data-cc") === activeCC;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
    window.dispatchEvent(new CustomEvent("qahwa:countrychange", { detail: { cc: activeCC, info } }));
  }

  window.__setQahwaCountry = (cc, persist = true) => {
    const c = validCC(cc) || "sa";
    if (persist) { try { localStorage.setItem("qahwa-cc", c); } catch (e) {} }
    applyCountryLinks(c);
  };
  applyCountryLinks(activeCC);

  // 2b. Inline SVG Category Visuals for Product Boxes (0 external requests, 0 CLS)
  const SVG_ICONS = {
    espresso: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="12" y="10" width="40" height="44" rx="6" fill="#2c1810"/><rect x="18" y="16" width="28" height="10" rx="3" fill="#c98847"/><path d="M24 28h16v6a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4v-6Z" fill="#d9ccc0"/><path d="M40 30h8a2 2 0 0 1 0 4h-8" stroke="#c98847" stroke-width="2.5"/><rect x="25" y="42" width="14" height="9" rx="2" fill="#fff"/><path d="M16 52h32" stroke="#c98847" stroke-width="3" stroke-linecap="round"/></svg>`,
    auto: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="12" y="8" width="40" height="48" rx="6" fill="#2c1810"/><rect x="17" y="13" width="30" height="14" rx="3" fill="#4e2e20"/><circle cx="24" cy="20" r="3" fill="#c98847"/><circle cx="32" cy="20" r="2.5" fill="#d9ccc0"/><circle cx="40" cy="20" r="2.5" fill="#d9ccc0"/><path d="M27 31v7m10-7v7" stroke="#d9ccc0" stroke-width="2.5" stroke-linecap="round"/><rect x="23" y="41" width="18" height="10" rx="2" fill="#fff"/><path d="M16 53h32" stroke="#c98847" stroke-width="3" stroke-linecap="round"/></svg>`,
    capsule: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M18 14h28l4 38H14l4-38Z" fill="#2c1810"/><rect x="24" y="20" width="16" height="8" rx="4" fill="#c98847"/><rect x="25" y="38" width="14" height="11" rx="2" fill="#fff"/><path d="M12 52h40" stroke="#c98847" stroke-width="3" stroke-linecap="round"/></svg>`,
    turkish: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M22 16h20l5 32a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4l5-32Z" fill="#c98847"/><path d="M19 16c4-5 22-5 26 0" stroke="#2c1810" stroke-width="3" stroke-linecap="round"/><path d="M44 24h9a3 3 0 0 1 0 6h-7" stroke="#2c1810" stroke-width="3" stroke-linecap="round"/><rect x="15" y="52" width="34" height="4" rx="2" fill="#2c1810"/></svg>`,
    grinder: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M20 10h24l-5 16H25L20 10Z" fill="#c98847"/><rect x="22" y="26" width="20" height="24" rx="4" fill="#2c1810"/><circle cx="32" cy="36" r="5" stroke="#c98847" stroke-width="2.5"/><rect x="18" y="50" width="28" height="4" rx="2" fill="#4e2e20"/></svg>`
  };
  const pickVisualType = (text, pid) => {
    const s = `${text} ${pid}`.toLowerCase();
    if (/grinder|baratza|eureka|fellow|1zpresso|مطحن|طاحون|أدوات|ميزان|تامبر/.test(s)) return "grinder";
    if (/turkish|arabic|dallah|okka|saudi|ترك|دلة|عرب|سعود/.test(s)) return "turkish";
    if (/nespresso|dolce|vertuo|capsule|كبسول|نسبريسو|دولتشي/.test(s)) return "capsule";
    if (/philips|magnifica|dinamica|jura|siemens|bosch|melitta|أوتوماتيك|اوتوماتيك/.test(s)) return "auto";
    return "espresso";
  };
  document.querySelectorAll(".product-box, .product-card, .machine-card").forEach((box) => {
    if (box.querySelector("img, .product-visual")) return;
    const prodEl = box.querySelector("[data-product]");
    const titleEl = box.querySelector("h3, h2");
    if (!prodEl && !titleEl) return;
    const pid = prodEl ? prodEl.getAttribute("data-product") || "" : "";
    const kind = pickVisualType(titleEl ? titleEl.textContent : "", pid);
    const badge = document.createElement("div");
    badge.className = "product-visual";
    badge.innerHTML = SVG_ICONS[kind] || SVG_ICONS.espresso;
    const hdr = box.querySelector(".product-box-header");
    if (hdr) hdr.prepend(badge);
    else box.prepend(badge);
  });

  // 1b. Native Light/Dark Theme Toggle
  try {
    const saved = localStorage.getItem("qahwa-theme");
    if (saved === "dark") document.documentElement.setAttribute("data-theme", "dark");
  } catch (e) {}
  const hdrInner = document.querySelector(".header-inner");
  if (hdrInner) {
    // The .hdr-tools markup is static in the HTML (CLS fix: no post-paint header
    // injection). Bind to it; create it only as a fallback for stale cached HTML.
    let tools = hdrInner.querySelector(".hdr-tools");
    if (!tools) {
      tools = document.createElement("div");
      tools.className = "hdr-tools";
      const cswNew = document.createElement("div");
      cswNew.className = "country-sw";
      cswNew.setAttribute("role", "group");
      cswNew.setAttribute("aria-label", "اختيار الدولة والمتجر");
      [["sa", "السعودية"], ["ae", "الإمارات"], ["eg", "مصر"]].forEach(([code, label]) => {
        const cb = document.createElement("button");
        cb.type = "button";
        cb.setAttribute("data-cc", code);
        cb.textContent = label;
        cswNew.appendChild(cb);
      });
      tools.appendChild(cswNew);
      const tbtnNew = document.createElement("button");
      tbtnNew.id = "qahwa-theme-btn";
      tbtnNew.type = "button";
      tbtnNew.className = "theme-btn";
      tbtnNew.setAttribute("aria-label", "تبديل الوضع الليلي والنهاري");
      tools.appendChild(tbtnNew);
      hdrInner.appendChild(tools);
    }
    tools.querySelectorAll(".country-sw button[data-cc]").forEach((cb) => {
      const code = cb.getAttribute("data-cc");
      cb.classList.toggle("on", code === activeCC);
      cb.setAttribute("aria-pressed", String(code === activeCC));
      if (!cb.__qahwaBound) {
        cb.__qahwaBound = true;
        cb.addEventListener("click", () => window.__setQahwaCountry(code, true));
      }
    });
    const tbtn = tools.querySelector("#qahwa-theme-btn");
    if (tbtn && !tbtn.__qahwaBound) {
      tbtn.__qahwaBound = true;
      const syncT = () => {
        const dk = document.documentElement.getAttribute("data-theme") === "dark";
        tbtn.textContent = dk ? "☀️" : "🌙";
        tbtn.setAttribute("aria-pressed", String(dk));
      };
      syncT();
      tbtn.addEventListener("click", () => {
        const dk = document.documentElement.getAttribute("data-theme") === "dark";
        const next = dk ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem("qahwa-theme", next); } catch (e) {}
        syncT();
      });
    }
  }

  // 2c. Instant Client-Side Filter for Guide & Machine Grids (skip homepage which has #article-search)
  if (!document.getElementById("article-search")) {
  document.querySelectorAll(".articles-grid").forEach((grid) => {
    const cards = Array.from(grid.querySelectorAll(".article-card"));
    if (cards.length < 4) return;
    const wrap = document.createElement("div");
    wrap.className = "grid-filter";
    wrap.innerHTML = `<input type="search" class="grid-filter-input" placeholder="ابحث باسم المكينة أو الماركة أو الميزانية..." aria-label="تصفية الأدلة" /><span class="grid-filter-count">${cards.length} دليل</span>`;
    grid.parentNode.insertBefore(wrap, grid);
    const input = wrap.querySelector("input");
    const count = wrap.querySelector(".grid-filter-count");
    const norm = (s) => String(s || "").toLowerCase().replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
    input.addEventListener("input", () => {
      const q = norm(input.value.trim());
      let shown = 0;
      cards.forEach((c) => {
        const hit = !q || norm(c.textContent).includes(q);
        c.style.display = hit ? "" : "none";
        if (hit) shown++;
      });
      count.textContent = `${shown} من ${cards.length}`;
    });
  });
  }

  // 3. Homepage Interactive Machine Finder
  const finderForm = document.getElementById("machine-finder-form");
  const resultBox = document.getElementById("finder-result");
  if (finderForm && resultBox) {
    finderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const budget = document.getElementById("finder-budget").value;
      const type = document.getElementById("finder-type").value;

      let rec = {
        title: "مكينة HiBREW H10B",
        desc: "أفضل بداية اقتصادية للقهوة المختصة بحدود 500 ريال مع تحكم بالحرارة وعصا تبخير.",
        link: "/espresso-machines/best-under-500-sar",
        cta: "اقرأ دليل مكائن الـ 500 ريال"
      };

      if (type === "capsule") {
        rec = {
          title: "نسبريسو إينيسيا أو فيرتو بوب",
          desc: "أسرع كوب قهوة بدون فوضى وتنظيف في ثوانٍ مع توفر ضخم للكبسولات في السعودية.",
          link: "/capsule-turkish/best-capsule-turkish",
          cta: "تصفح دليل مكائن الكبسولات والتركية"
        };
      } else if (type === "turkish") {
        rec = {
          title: "أرزوم أوكا مينيو (Arzum Okka)",
          desc: "تطبخ القهوة التركية على نار هادئة بوجه غني وتفصل تلقائياً بدون فوران.",
          link: "/capsule-turkish/best-capsule-turkish",
          cta: "اقرأ مقارنة القهوة التركية"
        };
      } else if (type === "auto" || budget === "high") {
        rec = {
          title: "فيليبس 5500 LatteGo أو ديلونجي ماجنيفيكا إيفو",
          desc: "تطحن الحبوب وتبخر الحليب بضغطة زر واحدة — مثالية للعائلات والمكاتب.",
          link: "/automatic-machines/best-automatic-machines",
          cta: "اقرأ دليل المكائن الأوتوماتيكية"
        };
      } else if (budget === "mid") {
        rec = {
          title: "ديلونجي ديديكا EC685 ضد هايبرو H10A",
          desc: "الفئة الذهبية بحدود 1000 ريال — شاهد المقارنة المباشرة لاختيار الأنسب لك.",
          link: "/comparisons/delonghi-dedica-vs-hibrew-h10a",
          cta: "شاهد المقارنة المباشرة"
        };
      } else if (budget === "pro") {
        rec = {
          title: "سيج / بريفيل باريستا اكسبرس",
          desc: "مكينة احترافية بمطحنة مدمجة تمنحك تجربة الكافيهات المختصة في المنزل.",
          link: "/comparisons/sage-barista-express-vs-delonghi-la-specialista",
          cta: "اقرأ مقارنة المكائن الاحترافية"
        };
      }

      resultBox.innerHTML = `
        <h3>ترشيحنا لك: ${rec.title}</h3>
        <p>${rec.desc}</p>
        <a href="${rec.link}" class="btn btn-primary" style="padding:8px 14px; font-size:0.88rem;">${rec.cta} ←</a>
      `;
      resultBox.classList.add("show");
    });
  }

  // 4. E-E-A-T Editorial Methodology & Affiliate Transparency Box
  const mainEl = document.querySelector("main");
  const isMetaPage = /\/(about|contact|privacy|affiliate-disclosure)(\.html)?\/?$/.test(location.pathname);
  if (mainEl && !isMetaPage && !document.querySelector(".eeat-box")) {
    const box = document.createElement("aside");
    box.className = "eeat-box";
    box.setAttribute("aria-label", "منهجية المراجعة والشفافية");
    box.innerHTML = `
      <h2>منهجية التقييم وتحديث الأسعار في دليل القهوة</h2>
      <p>نقيّم مكائن القهوة والمطاحن وفق معايير عملية تشمل: ثبات الحرارة والضغط (PID / 9–15 بار)، جودة التبخير وسهولة الصيانة، وتوافر قطع الغيار والكبسولات في أسواق الخليج (السعودية والإمارات والكويت) ومصر.</p>
      <p>التوصيات مستقلة، وقد نربح عمولة تسويقية دون أي تكلفة إضافية عليك عند الشراء عبر روابطنا الموثقة في أمازون أو نون. <a href="/about">معايير المراجعة</a> · <a href="/affiliate-disclosure">سياسة الإفصاح</a></p>
    `;
    mainEl.appendChild(box);
  }

  // 5. Sticky Mobile Buy Bar (preserves verified Amazon/Noon affiliate links)
  const firstAmz = document.querySelector(".product-box a[data-product][data-store='amazon'], .cta-row a[data-store='amazon']");
  const firstNoon = document.querySelector(".product-box a[data-product][data-store='noon'], .cta-row a[data-store='noon']");
  if (firstAmz || firstNoon) {
    const pTitle = ((firstAmz || firstNoon).closest(".product-box")?.querySelector("h3, h2")?.textContent || document.querySelector("h1")?.textContent || "").trim();
    const bar = document.createElement("div");
    bar.className = "sticky-buy";
    const acts = document.createElement("div");
    acts.className = "sticky-buy-actions";
    if (firstAmz && firstAmz.href) {
      const a = document.createElement("a");
      a.className = "sb-amz";
      a.href = firstAmz.href;
      a.target = "_blank";
      a.rel = "nofollow sponsored noopener";
      a.textContent = "أمازون";
      acts.appendChild(a);
    }
    if (firstNoon && firstNoon.href) {
      const n = document.createElement("a");
      n.className = "sb-noon";
      n.href = firstNoon.href;
      n.target = "_blank";
      n.rel = "nofollow sponsored noopener";
      n.textContent = "نون";
      acts.appendChild(n);
    }
    const ttl = document.createElement("div");
    ttl.className = "sticky-buy-title";
    ttl.textContent = pTitle;
    bar.appendChild(ttl);
    bar.appendChild(acts);
    document.body.appendChild(bar);
    document.body.classList.add("has-sticky-buy");
    const onScroll = () => bar.classList.toggle("show", window.scrollY > 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 6. PWA Service Worker
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
});
