import {
  createIcons,
  Globe,
  Handshake,
  Key,
  Layers,
  Mountain,
  Newspaper,
  Search,
  Shield,
  Users,
} from "lucide";

const DESKTOP_QUERY = "(min-width: 1025px)";

/** Scroll-reveal targets — one level per block (avoid parent + child both using .reveal).
 *  Hero & header use their own CSS keyframe entrance (see styles.css) — not listed here. */
const revealConfigs = [
  // About
  { selector: ".about-content > *", stagger: 0.08 },
  { selector: ".about-horse", variant: "right" },

  // Journey
  { selector: ".journey-left > *", stagger: 0.08 },
  { selector: ".journey-quote", variant: "left" },
  { selector: ".journey-milestone", stagger: 0.12 },

  // Philosophy
  { selector: ".philosophy-badge", variant: "scale" },
  { selector: ".philosophy-content > *", stagger: 0.08 },

  // Services
  { selector: ".services-hero-img", variant: "right" },
  { selector: ".services-hero-content > *", stagger: 0.08 },
  { selector: ".services-hero-side > *", stagger: 0.08 },
  { selector: ".service-card", stagger: 0.08 },

  // Highlights
  { selector: ".highlights-intro > *", stagger: 0.08 },
  { selector: ".highlights-badge", variant: "scale" },
  { selector: ".highlights-card", stagger: 0.12 },
  { selector: ".highlights-cta" },

  // Leadership quote
  { selector: ".leadership-quote-dots", variant: "scale" },
  { selector: ".leadership-quote-art-img", variant: "right" },
  { selector: ".leadership-quote-copy > *", stagger: 0.08 },

  // Beyond
  {
    selector:
      ".beyond-content > .section-label, .beyond-content > .beyond-heading, .beyond-content > .beyond-rings, .beyond-content > .beyond-cta",
    stagger: 0.08,
  },
  { selector: ".beyond-subtext-row > :not(.beyond-signature)", stagger: 0.08 },
  { selector: ".beyond-signature", variant: "right" },
  { selector: ".beyond-image", stagger: 0.12 },

  // Contact
  { selector: ".contact-content > *", stagger: 0.08 },
  { selector: ".contact-social-icons a", stagger: 0.1 },

  // Footer
  { selector: ".site-footer-col--brand > *", stagger: 0.06 },
  { selector: ".site-footer-col:not(.site-footer-col--brand) .site-footer-col-title", stagger: 0.05 },
  { selector: ".site-footer-links li", stagger: 0.04 },
  { selector: ".site-footer-contact-list li", stagger: 0.05 },
  { selector: ".site-footer-social a", stagger: 0.08 },
  { selector: ".site-footer-portrait", variant: "right" },
  { selector: ".site-footer-bar > *", stagger: 0.08 },
];

let scrollRevealObserver = null;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isDesktopSite() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function applyReveal({ selector, stagger = 0, variant, hero = false }) {
  document.querySelectorAll(selector).forEach((el, index) => {
    if (el.classList.contains("reveal") || el.classList.contains("reveal-hero")) return;

    el.classList.add(hero ? "reveal-hero" : "reveal");
    if (variant) el.classList.add(`reveal--${variant}`);
    if (stagger) {
      el.style.setProperty("--reveal-delay", `${index * stagger}s`);
    }
  });
}

function markVisible(el, observer) {
  el.classList.add("is-visible");
  if (observer) observer.unobserve(el);
}

function isInRevealViewport(el) {
  const rect = el.getBoundingClientRect();
  const viewHeight = window.innerHeight || document.documentElement.clientHeight;
  return rect.top < viewHeight * 0.94 && rect.bottom > viewHeight * 0.06;
}

function teardownScrollReveal() {
  if (scrollRevealObserver) {
    scrollRevealObserver.disconnect();
    scrollRevealObserver = null;
  }

  document.querySelectorAll(".reveal, .reveal-hero").forEach((el) => {
    el.classList.remove(
      "reveal",
      "reveal-hero",
      "is-visible",
      "reveal--left",
      "reveal--right",
      "reveal--scale"
    );
    el.style.removeProperty("--reveal-delay");
  });
}

function initHeroEntrance() {
  if (prefersReducedMotion() || !isDesktopSite()) return;
  document.body.classList.add("hero-ready");
}

function initScrollReveal() {
  teardownScrollReveal();

  if (!isDesktopSite() || prefersReducedMotion()) return;

  revealConfigs.forEach(applyReveal);

  scrollRevealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        markVisible(entry.target, scrollRevealObserver);
      });
    },
    { threshold: 0, rootMargin: "0px 0px -2% 0px" }
  );

  document.querySelectorAll(".reveal").forEach((el) => {
    if (isInRevealViewport(el)) {
      markVisible(el, scrollRevealObserver);
      return;
    }
    scrollRevealObserver.observe(el);
  });
}

function initContactBg() {
  const contact = document.querySelector(".contact");
  const cta = document.querySelector(".contact-cta");
  if (!contact || !cta) return;

  function showAlt() {
    contact.classList.add("is-alt-bg");
  }

  function hideAlt() {
    contact.classList.remove("is-alt-bg");
  }

  cta.addEventListener("mouseenter", showAlt);
  cta.addEventListener("mouseleave", hideAlt);
  cta.addEventListener("focus", showAlt);
  cta.addEventListener("blur", hideAlt);
}

function initHeaderScroll() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  let ticking = false;

  function updateHeader() {
    header.classList.toggle("has-background", window.scrollY > 24);
    ticking = false;
  }

  updateHeader();

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    },
    { passive: true }
  );
}

const PRELOADER_MIN_MS = 1000;
const PRELOADER_MAX_MS = 5000;

const PRELOADER_IMAGES = [
  "/images/brand/logo.png",
  "/images/hero/hero.png",
  "/images/contact/connect.png",
];

function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = resolve;
    img.src = src;
  });
}

function waitForWindowLoad() {
  return new Promise((resolve) => {
    if (document.readyState === "complete") {
      resolve();
      return;
    }
    window.addEventListener("load", resolve, { once: true });
  });
}

function waitForFonts() {
  if (!document.fonts?.ready) return Promise.resolve();
  return document.fonts.ready.catch(() => {});
}

function initPreloader(onDone) {
  const preloader = document.getElementById("preloader");
  if (!preloader) {
    document.body.classList.remove("is-loading");
    onDone();
    return;
  }

  if (prefersReducedMotion()) {
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-loaded");
    preloader.remove();
    onDone();
    return;
  }

  const startedAt = performance.now();
  let finished = false;

  function finish() {
    if (finished) return;
    finished = true;

    const elapsed = performance.now() - startedAt;
    const wait = Math.max(0, PRELOADER_MIN_MS - elapsed);

    setTimeout(() => {
      document.body.classList.add("is-loaded");
      document.body.classList.remove("is-loading");
      preloader.setAttribute("aria-busy", "false");

      const removePreloader = () => {
        preloader.remove();
        onDone();
      };

      preloader.addEventListener("transitionend", removePreloader, { once: true });
      setTimeout(removePreloader, 900);
    }, wait);
  }

  Promise.all([
    waitForWindowLoad(),
    waitForFonts(),
    ...PRELOADER_IMAGES.map(preloadImage),
  ]).then(finish);

  setTimeout(finish, PRELOADER_MAX_MS);
}

function init() {
  try {
    createIcons({
      icons: {
        Users,
        Handshake,
        Globe,
        Mountain,
        Newspaper,
        Search,
        Layers,
        Shield,
        Key,
      },
    });
  } catch (error) {
    console.warn("Lucide icons failed to load", error);
  }

  initHeaderScroll();
  initScrollReveal();
  initContactBg();
}

function boot() {
  init();
  initHeroEntrance();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => initPreloader(boot));
} else {
  initPreloader(boot);
}

window.matchMedia(DESKTOP_QUERY).addEventListener("change", initScrollReveal);
window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", initScrollReveal);
