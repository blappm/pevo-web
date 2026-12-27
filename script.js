let currentLang = "de";
let translations = {};
let currentIdx = 0;

const SCREENSHOT7_SLIDES = [
  "img/screenshot-7a.png",
  "img/screenshot-7b.png",
  "img/screenshot-7c.png",
  "img/screenshot-7d.png",
  "img/screenshot-7e.png",
  "img/screenshot-7f.png"
];
let screenshot7SlideIdx = 0;
let screenshot7Timer = null;

function startScreenshot7Slideshow() {
  if (screenshot7Timer) clearInterval(screenshot7Timer);
  screenshot7Timer = setInterval(() => {
    screenshot7SlideIdx = (screenshot7SlideIdx + 1) % SCREENSHOT7_SLIDES.length;
    const nextSrc = SCREENSHOT7_SLIDES[screenshot7SlideIdx];

    const cardImg = document.querySelector('img[data-slideshow="screenshot-7"]');
    if (cardImg) cardImg.src = nextSrc;

    const lb = document.getElementById("lightbox");
    const screenshots = translations.screenshots || [];
    if (lb && lb.classList.contains("active") && screenshots[currentIdx]?.file === "img/screenshot-7.png") {
      const lbImg = document.getElementById("lbImg");
      if (lbImg) lbImg.src = nextSrc;
    }
  }, 10000);
}


// Helferfunktion für verschachtelte JSON-Keys (z.B. "hero.title")
function getNestedTranslation(obj, path) {
  return path.split('.').reduce((acc, part) => acc && acc[part], obj);
}

// Sprache laden und Seite aktualisieren
async function loadLanguage(lang) {
  try {
    const response = await fetch(`lang/${lang}.json`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    translations = await response.json();
    currentLang = lang;
    document.documentElement.lang = lang;

    applyStaticTranslations();
    renderDynamicContent();
    updateSwitcherUI();
  } catch (error) {
    console.error("Fehler beim Laden der Sprachdatei:", error);
  }
}

// Alle statischen HTML-Elemente mit data-i18n übersetzen
function applyStaticTranslations() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    const text = getNestedTranslation(translations, key);
    if (text) el.textContent = text;
  });

  document.querySelectorAll("[data-i18n-html]").forEach(el => {
    const key = el.getAttribute("data-i18n-html");
    const html = getNestedTranslation(translations, key);
    if (html) el.innerHTML = html;
  });

  if (translations.meta?.title) {
    document.title = translations.meta.title;
  }
}

// Button-Text oben rechts (z.B. "FR") und aktiven Menüpunkt aktualisieren
function updateSwitcherUI() {
  const btn = document.getElementById("currentLangBtn");
  if (btn) {
    btn.textContent = `${currentLang.toUpperCase()} `;
  }

  document.querySelectorAll(".lang-link").forEach(link => {
    if (link.getAttribute("data-lang") === currentLang) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

// Screenshots und News aus dem geladenen JSON rendern
function renderDynamicContent() {
  const ui = translations.ui || {};
  const screenshots = translations.screenshots || [];
  const newsItems = translations.newsItems || [];

  // Technische Sourcecode-Links direkt nach Screenshot-Datei zuordnen
  const repoLinks = {
    "img/screenshot-8.png": "https://github.com/blappm/pevo/blob/main/src/linopt-battery/linopt-battery.py"
  };

  const container = document.getElementById("showcaseContainer") || document.getElementById("galleryGrid");
  if (container) {
    container.innerHTML = screenshots.map((s, idx) => {
      const reverseClass = idx % 2 === 1 ? "flex-lg-row-reverse" : "";
      const githubUrl = s.githubUrl || repoLinks[s.file];
      const githubBtn = githubUrl
        ? `<a href="${githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-primary btn-sm">${ui.githubBtn || "Sourcecode auf GitHub öffnen"}</a>`
        : "";

      return `
        <div class="row align-items-center g-4 g-lg-5 ${reverseClass}">
          <div class="col-lg-7">
            <div class="card card-pevo shadow-sm overflow-hidden shot-card" onclick="openLightbox(${idx})">
              <div class="shot-img-wrap">
                <img src="${s.file === 'img/screenshot-7.png' ? SCREENSHOT7_SLIDES[screenshot7SlideIdx] : s.file}" ${s.file === 'img/screenshot-7.png' ? 'data-slideshow="screenshot-7"' : ''} alt="${s.title}" loading="lazy">
                <span class="badge bg-dark bg-opacity-75 text-white position-absolute bottom-0 end-0 m-3">⛶ ${ui.fullscreenBadge || "Vollbild"}</span>
              </div>
            </div>
          </div>
          <div class="col-lg-5">
            <span class="text-primary fw-bold small">${s.tag}</span>
            <h3 class="h3 fw-bold mt-1 mb-3">${s.title}</h3>
            <p class="mb-2"><strong class="text-primary">${ui.visibleLabel || "Sichtbar:"}</strong> ${s.visible}</p>
            <p class="text-muted-pevo mb-4"><strong>${ui.actionLabel || "Funktion:"}</strong> ${s.action}</p>
            <div class="d-flex flex-wrap gap-2">
              <button class="btn btn-outline-primary btn-sm" onclick="openLightbox(${idx})">${ui.fullscreenBtn || "Screenshot im Vollbild öffnen"}</button>
              ${githubBtn}
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  const newsGrid = document.getElementById("newsGrid");
  if (newsGrid) {
    newsGrid.innerHTML = newsItems.map(n => `
      <div class="col-md-4">
        <article class="card card-pevo shadow-sm h-100 p-4">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${n.category}</span>
            <span class="text-muted-pevo small">${n.date}</span>
          </div>
          <h3 class="h5 fw-bold mb-2">${n.title}</h3>
          <p class="text-muted-pevo small mb-0">${n.text}</p>
        </article>
      </div>
    `).join("");
  }
}

function renderSlide() {
  const screenshots = translations.screenshots || [];
  const ui = translations.ui || {};
  const s = screenshots[currentIdx];
  if (!s) return;

  document.getElementById("lbImg").src = (s.file === "img/screenshot-7.png") ? SCREENSHOT7_SLIDES[screenshot7SlideIdx] : s.file;
  document.getElementById("lbImg").alt = s.title;
  document.getElementById("lbCounter").textContent = `${currentIdx + 1} / ${screenshots.length}`;
  document.getElementById("lbTitle").textContent = s.title;
  document.getElementById("lbVisible").innerHTML = `<strong class="text-info">${ui.visibleLabel || "Sichtbar:"}</strong> ${s.visible}`;
  document.getElementById("lbAction").innerHTML = `<strong class="text-warning">${ui.actionLabel || "Funktion:"}</strong> ${s.action}`;
}

function openLightbox(idx) {
  currentIdx = idx;
  renderSlide();
  const lb = document.getElementById("lightbox");
  lb.classList.add("active");
  lb.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  const lb = document.getElementById("lightbox");
  lb.classList.remove("active");
  lb.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function changeSlide(step) {
  const screenshots = translations.screenshots || [];
  currentIdx = (currentIdx + step + screenshots.length) % screenshots.length;
  renderSlide();
}

document.addEventListener("keydown", (e) => {
  const lb = document.getElementById("lightbox");
  if (!lb || !lb.classList.contains("active")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowRight") changeSlide(1);
  if (e.key === "ArrowLeft") changeSlide(-1);
});

document.addEventListener("DOMContentLoaded", () => {
  // Klick-Events für Dropdown-Sprachauswahl binden
  document.querySelectorAll(".lang-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const selectedLang = link.getAttribute("data-lang");
      if (selectedLang) {
        loadLanguage(selectedLang);
      }
    });
  });

  // Beim Laden immer mit Default "de" starten
  loadLanguage("de");
  startScreenshot7Slideshow();
});

