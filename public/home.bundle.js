// home.bundle.js — Home page JS (GSAP + Three.js + Splide placeholder)
// Animasi dasar tanpa library berat — replace dengan npm run build:js

(function() {
  "use strict";

  // ── Counter animation ────────────────────────────────────
  function animateCounters() {
    document.querySelectorAll(".stat-number").forEach(function(el) {
      var target  = parseFloat(el.dataset.target || "0");
      var start   = 0;
      var duration = 1500;
      var startTime = null;

      function step(timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        // Ease out cubic
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(start + (target - start) * eased);
        if (progress < 1) requestAnimationFrame(step);
      }

      // Start saat elemen masuk viewport
      if ("IntersectionObserver" in window) {
        var obs = new IntersectionObserver(function(entries) {
          if (entries[0].isIntersecting) {
            requestAnimationFrame(step);
            obs.unobserve(el);
          }
        }, { threshold: 0.5 });
        obs.observe(el);
      } else {
        requestAnimationFrame(step);
      }
    });
  }

  // ── Splide init (jika library sudah load) ────────────────
  function initSliders() {
    if (typeof Splide === "undefined") return;
    document.querySelectorAll(".splide").forEach(function(el) {
      var cfg = el.dataset.splide ? JSON.parse(el.dataset.splide) : {};
      new Splide(el, Object.assign({ type:"loop", perPage:3, gap:"1.5rem", autoplay:true, pauseOnHover:true }, cfg)).mount();
    });
  }

  document.addEventListener("DOMContentLoaded", function() {
    animateCounters();
    initSliders();
    console.log("[home] initialized");
  });

})();
