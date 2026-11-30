document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const toggleBtn = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // 2. Bind Affiliate Links from affiliate-config.js
  const cfg = window.AFFILIATE_CONFIG;
  if (cfg) {
    document.querySelectorAll("a[data-product][data-store]").forEach((el) => {
      const pid = el.getAttribute("data-product");
      const store = el.getAttribute("data-store");
      const item = cfg.products[pid];
      if (!item || !item[store]) return;

      let url = item[store];
      if (store === "amazon" && cfg.AMAZON_TAG) {
        const sep = url.includes("?") ? "&" : "?";
        url = `${url}${sep}tag=${encodeURIComponent(cfg.AMAZON_TAG)}`;
      } else if (store === "noon" && cfg.NOON_UTM) {
        const sep = url.includes("?") ? "&" : "?";
        url = `${url}${sep}${cfg.NOON_UTM}`;
      }
      el.href = url;
      el.target = "_blank";
      el.rel = "nofollow sponsored noopener";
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
        link: "espresso-machines/best-under-500-sar.html",
        cta: "اقرأ دليل مكائن الـ 500 ريال"
      };

      if (type === "capsule") {
        rec = {
          title: "نسبريسو إينيسيا أو فيرتو بوب",
          desc: "أسرع كوب قهوة بدون فوضى وتنظيف في ثوانٍ مع توفر ضخم للكبسولات في السعودية.",
          link: "capsule-turkish/best-capsule-turkish.html",
          cta: "تصفح دليل مكائن الكبسولات والتركية"
        };
      } else if (type === "turkish") {
        rec = {
          title: "أرزوم أوكا مينيو (Arzum Okka)",
          desc: "تطبخ القهوة التركية على نار هادئة بوجه غني وتفصل تلقائياً بدون فوران.",
          link: "capsule-turkish/best-capsule-turkish.html",
          cta: "اقرأ مقارنة القهوة التركية"
        };
      } else if (type === "auto" || budget === "high") {
        rec = {
          title: "فيليبس 5500 LatteGo أو ديلونجي ماجنيفيكا إيفو",
          desc: "تطحن الحبوب وتبخر الحليب بضغطة زر واحدة — مثالية للعائلات والمكاتب.",
          link: "automatic-machines/best-automatic-machines.html",
          cta: "اقرأ دليل المكائن الأوتوماتيكية"
        };
      } else if (budget === "mid") {
        rec = {
          title: "ديلونجي ديديكا EC685 ضد هايبرو H10A",
          desc: "الفئة الذهبية بحدود 1000 ريال — شاهد المقارنة المباشرة لاختيار الأنسب لك.",
          link: "comparisons/delonghi-dedica-vs-hibrew-h10a.html",
          cta: "شاهد المقارنة المباشرة"
        };
      } else if (budget === "pro") {
        rec = {
          title: "سيج / بريفيل باريستا اكسبرس",
          desc: "مكينة احترافية بمطحنة مدمجة تمنحك تجربة الكافيهات المختصة في المنزل.",
          link: "comparisons/sage-barista-express-vs-delonghi-la-specialista.html",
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
});
