// ============================================================
// modules/gsap.js
// ============================================================
import { gsap }          from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

// ── Fade + slide up on scroll ─────────────────────────────────
export function initScrollAnimations() {
  // Single elements
  gsap.utils.toArray(".gsap-reveal").forEach((el) => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none none" },
      opacity: 0, y: 40, duration: 0.7, ease: "power2.out",
    });
  });

  // Stagger children — e.g. <div class="gsap-stagger"> wrapping cards
  gsap.utils.toArray(".gsap-stagger").forEach((parent) => {
    const children = gsap.utils.toArray(parent.children);
    if (!children.length) return;
    gsap.from(children, {
      scrollTrigger: { trigger: parent, start: "top 80%" },
      opacity: 0, y: 40, duration: 0.6, ease: "power2.out",
      stagger: { amount: 0.5, from: "start" },
    });
  });
}

// ── Counter — animate from 0 to data-target ──────────────────
export function initCounters(selector = ".stat-number") {
  gsap.utils.toArray(selector).forEach((el) => {
    const target = parseFloat(el.dataset.target);
    if (isNaN(target)) return;

    // Start value
    const obj = { val: 0 };

    gsap.to(obj, {
      val: target,
      duration: 2,
      ease: "power1.out",
      scrollTrigger: {
        trigger: el,
        start: "top 85%",
        once: true,
      },
      onUpdate() {
        // Integer jika target bilangan bulat
        el.textContent = Number.isInteger(target)
          ? Math.round(obj.val).toString()
          : obj.val.toFixed(1);
      },
      onComplete() {
        el.textContent = Number.isInteger(target)
          ? target.toString()
          : target.toFixed(1);
      },
    });
  });
}

export function slideUp(target, opts = {}) {
  return gsap.from(target, { opacity: 0, y: 30, duration: 0.7, ease: "power3.out", ...opts });
}

export function staggerReveal(target, opts = {}) {
  return gsap.from(target, {
    opacity: 0, y: 24, duration: 0.6, ease: "power2.out",
    stagger: { amount: 0.4 }, ...opts,
  });
}

export function heroEntrance(sel = {}) {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  if (document.querySelector(sel.title || ".hero__title")) {
    tl.from(sel.title   || ".hero__title",   { opacity: 0, y: 30,  duration: 0.7 })
      .from(sel.desc    || ".hero__subtitle",{ opacity: 0, y: 20,  duration: 0.6 }, "-=0.4")
      .from(sel.actions || ".hero__cta",     { opacity: 0, y: 15,  duration: 0.5, stagger: 0.1 }, "-=0.3");
  }
  return tl;
}

export function parallax(target, speed = 0.3) {
  gsap.to(target, {
    scrollTrigger: { trigger: target, start: "top bottom", end: "bottom top", scrub: true },
    y: () => window.innerHeight * speed * -1,
    ease: "none",
  });
}

export function magneticButton(selector = ".btn--magnetic") {
  document.querySelectorAll(selector).forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      gsap.to(btn, {
        x: (e.clientX - rect.left - rect.width / 2) * 0.3,
        y: (e.clientY - rect.top  - rect.height / 2) * 0.3,
        duration: 0.3, ease: "power2.out",
      });
    });
    btn.addEventListener("mouseleave", () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" });
    });
  });
}
