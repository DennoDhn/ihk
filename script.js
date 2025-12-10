// Initialisiert alle interaktiven Funktionen der Lernseite,
// sobald das DOM geladen ist.
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const sections = Array.from(document.querySelectorAll(".content-section"));
  const backToTopBtn = document.getElementById("backToTop");
  const navLinks = document.querySelector(".nav-links");
  const navToggle = document.querySelector(".nav-toggle");
  const themeToggle = document.querySelector(".theme-toggle");
  const searchFeedback = document.getElementById("search-feedback");

  // SUCHE: filtert komplette Kapitel anhand des Textinhalts
  function initSearch() {
    if (!searchInput) return;
    searchInput.addEventListener("input", () => {
      const term = searchInput.value.trim().toLowerCase();

      if (!term) {
        sections.forEach((section) => section.classList.remove("hidden"));
        if (searchFeedback) {
          searchFeedback.textContent = "";
          searchFeedback.classList.remove("is-empty");
        }
        return;
      }

      sections.forEach((section) => {
        const text = section.textContent.toLowerCase();
        if (text.includes(term)) {
          section.classList.remove("hidden");
        } else {
          section.classList.add("hidden");
        }
      });

      if (searchFeedback) {
        const visibleCount = sections.filter((section) => !section.classList.contains("hidden")).length;
        if (visibleCount === 0) {
          searchFeedback.textContent = "Keine Treffer gefunden – Suchbegriff anpassen.";
          searchFeedback.classList.add("is-empty");
        } else {
          searchFeedback.textContent = "";
          searchFeedback.classList.remove("is-empty");
        }
      }
    });
  }

  // AKKORDEON: komplette Kapitel ein-/ausklappen (mit ARIA-Unterstützung)
  function initAccordion() {
    sections.forEach((section, index) => {
      const toggle = section.querySelector(".section-toggle");
      const body = section.querySelector(".section-body");
      if (!toggle || !body) return;

      // Eindeutige ID für Section-Body vergeben (für aria-controls)
      if (!body.id) {
        const baseId = section.id || "abschnitt";
        body.id = `${baseId}-body-${index}`;
      }

      toggle.setAttribute("aria-controls", body.id);
      toggle.setAttribute("aria-expanded", "true");

      toggle.addEventListener("click", () => {
        const collapsed = section.classList.toggle("collapsed");
        toggle.setAttribute("aria-expanded", String(!collapsed));
        toggle.textContent = collapsed ? "Abschnitt ausklappen" : "Abschnitt einklappen";
      });
    });
  }

  // NAVIGATION: Smooth Scroll für Top-Navi und Sidebar + Mobile-Menü
  function initNavigation() {
    if (navToggle && navLinks) {
      navToggle.addEventListener("click", () => {
        navLinks.classList.toggle("open");
      });
    }

    navLinks?.addEventListener("click", (event) => {
      const target = event.target;
      if (target instanceof HTMLAnchorElement && target.getAttribute("href")?.startsWith("#")) {
        event.preventDefault();
        const id = target.getAttribute("href").slice(1);
        const targetSection = document.getElementById(id);
        if (targetSection) {
          const rect = targetSection.getBoundingClientRect();
          const absoluteTop = rect.top + window.pageYOffset - 120; // Platz für Header
          window.scrollTo({ top: absoluteTop, behavior: "smooth" });
        }
        navLinks.classList.remove("open");
      }
    });

    // Sidebar-Inhaltsverzeichnis (links)
    const sidebarNav = document.querySelector(".sidebar-nav");
    sidebarNav?.addEventListener("click", (event) => {
      const target = event.target;
      if (target instanceof HTMLAnchorElement && target.getAttribute("href")?.startsWith("#")) {
        event.preventDefault();
        const id = target.getAttribute("href").slice(1);
        const targetSection = document.getElementById(id);
        if (targetSection) {
          const rect = targetSection.getBoundingClientRect();
          const absoluteTop = rect.top + window.pageYOffset - 120;
          window.scrollTo({ top: absoluteTop, behavior: "smooth" });
        }
      }
    });
  }

  // NACH-OBEN-BUTTON
  function initBackToTop() {
    const handleScroll = () => {
      if (!backToTopBtn) return;
      if (window.scrollY > 320) {
        backToTopBtn.classList.add("visible");
      } else {
        backToTopBtn.classList.remove("visible");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    backToTopBtn?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // THEME-TOGGLE (Hell/Dunkel)
  function initTheme() {
    const root = document.documentElement;
    const stored = window.localStorage.getItem("sq34a-theme");
    if (stored === "dark") {
      root.dataset.theme = "dark";
    }

    if (!themeToggle) return;
    themeToggle.addEventListener("click", () => {
      const isDark = root.dataset.theme === "dark";
      if (isDark) {
        delete root.dataset.theme;
        window.localStorage.setItem("sq34a-theme", "light");
      } else {
        root.dataset.theme = "dark";
        window.localStorage.setItem("sq34a-theme", "dark");
      }
    });
  }

  // FORTSCHRITT: Kapitel gelesen markieren (mit localStorage)
  function initProgress() {
    const sidebarNav = document.querySelector(".sidebar-nav");

    const updateSidebarChapterState = (chapterId, isRead) => {
      if (!sidebarNav) return;
      const links = sidebarNav.querySelectorAll("a");
      links.forEach((link) => {
        const href = link.getAttribute("href");
        if (!href) return;
        if (href === `#${chapterId}`) {
          if (isRead) {
            link.classList.add("is-read");
          } else {
            link.classList.remove("is-read");
          }
        }
      });
    };

    sections.forEach((section) => {
      const id = section.id;
      if (!id) return;
      const header = section.querySelector(".section-header");
      if (!header) return;

      let btn = header.querySelector(".chapter-progress");
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chapter-progress";
        btn.setAttribute("data-chapter-id", id);
        btn.textContent = "Kapitel als gelesen markieren";
        header.appendChild(btn);
      }

      const key = `sq34a-chapter:${id}`;

      const applyState = (isRead) => {
        if (!(btn instanceof HTMLButtonElement)) return;
        if (isRead) {
          btn.classList.add("is-read");
          btn.textContent = "Kapitel gelesen";
        } else {
          btn.classList.remove("is-read");
          btn.textContent = "Kapitel als gelesen markieren";
        }
        updateSidebarChapterState(id, isRead);
      };

      const stored = window.localStorage.getItem(key);
      applyState(stored === "read");

      btn.addEventListener("click", () => {
        const isNowRead = !btn.classList.contains("is-read");
        if (isNowRead) {
          window.localStorage.setItem(key, "read");
        } else {
          window.localStorage.removeItem(key);
        }
        applyState(isNowRead);
      });
    });
  }

  initSearch();
  initAccordion();
  initNavigation();
  initBackToTop();
  initTheme();
  initProgress();
});


