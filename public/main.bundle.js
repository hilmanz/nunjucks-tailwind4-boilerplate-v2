(function() {
  "use strict";

  // ── Mobile Menu ──────────────────────────────────────────
  function initMobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var menu   = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;

    // Pastikan state awal benar
    menu.setAttribute("aria-hidden", "true");

    toggle.addEventListener("click", function() {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      var next   = !isOpen;
      toggle.setAttribute("aria-expanded", String(next));
      menu.setAttribute("aria-hidden", String(!next));
    });

    // Tutup saat klik di luar
    document.addEventListener("click", function(e) {
      if (!toggle.contains(e.target) && !menu.contains(e.target)) {
        toggle.setAttribute("aria-expanded", "false");
        menu.setAttribute("aria-hidden", "true");
      }
    });

    // Tutup saat resize ke desktop
    window.addEventListener("resize", function() {
      if (window.innerWidth >= 768) {
        toggle.setAttribute("aria-expanded", "false");
        menu.setAttribute("aria-hidden", "true");
      }
    }, { passive: true });
  }

  // ── Modal ────────────────────────────────────────────────
  function initModals() {
    document.querySelectorAll("[data-modal-open]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var modal = document.getElementById(btn.dataset.modalOpen);
        if (modal) { modal.classList.add("is-open"); document.body.style.overflow = "hidden"; }
      });
    });
    document.querySelectorAll("[data-modal-close]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var modal = btn.closest(".modal__overlay");
        if (modal) { modal.classList.remove("is-open"); document.body.style.overflow = ""; }
      });
    });
    document.querySelectorAll(".modal__overlay").forEach(function(overlay) {
      overlay.addEventListener("click", function(e) {
        if (e.target === overlay) { overlay.classList.remove("is-open"); document.body.style.overflow = ""; }
      });
    });
    document.addEventListener("keydown", function(e) {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal__overlay.is-open").forEach(function(m) {
          m.classList.remove("is-open"); document.body.style.overflow = "";
        });
      }
    });
  }

  // ── Scroll Reveal ────────────────────────────────────────
  function initScrollReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;

    if (!("IntersectionObserver" in window)) {
      els.forEach(function(el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

    els.forEach(function(el) { observer.observe(el); });
  }

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function(a) {
      a.addEventListener("click", function(e) {
        var target = document.querySelector(a.getAttribute("href"));
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth" }); }
      });
    });
  }

  function initStickyHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    window.addEventListener("scroll", function() {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    }, { passive: true });
  }

  document.addEventListener("DOMContentLoaded", function() {
    initMobileMenu();
    initModals();
    initScrollReveal();
    initSmoothScroll();
    initStickyHeader();
  });

})();
