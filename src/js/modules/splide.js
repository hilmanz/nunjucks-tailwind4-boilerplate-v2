// ============================================================
// modules/splide.js
// CSS Splide di-load via <link> di base.njk (CDN)
// Override styling ada di src/scss/components/_splide.scss
// ============================================================
import Splide from "@splidejs/splide";

export function autoInitSplide() {
  document.querySelectorAll(".splide").forEach((el) => {
    if (el.classList.contains("is-initialized")) return;
    let options = {};
    try {
      options = el.dataset.splide ? JSON.parse(el.dataset.splide) : {};
    } catch (e) {
      console.warn("[Splide] Invalid data-splide JSON:", e);
    }
    new Splide(el, options).mount();
  });
}

export function initSplide(selector, options = {}) {
  const el = typeof selector === "string"
    ? document.querySelector(selector)
    : selector;
  if (!el) return null;
  const splide = new Splide(el, {
    type: "loop", perPage: 1, gap: "1.5rem",
    pagination: true, arrows: true, speed: 600,
    ...options,
  });
  splide.mount();
  return splide;
}

export function initCardSlider(selector, options = {}) {
  return initSplide(selector, {
    type: "slide", perPage: 3, perMove: 1,
    gap: "1.25rem", arrows: true, pagination: false,
    breakpoints: { 1024: { perPage: 2 }, 640: { perPage: 1 } },
    ...options,
  });
}

export function initTestimonials(selector, options = {}) {
  return initSplide(selector, {
    type: "fade", rewind: true, speed: 800,
    autoplay: true, interval: 5000, pauseOnHover: true,
    ...options,
  });
}
