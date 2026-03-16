// ============================================================
// pages/home.js
// type="module" sudah deferred — tidak perlu DOMContentLoaded wrapper
// ============================================================
import { autoInitSplide } from "@/modules/splide";
import { initScrollAnimations, initCounters } from "@/modules/gsap";
import { FloatingParticles } from "@/modules/three";

// Splide — init semua .splide di halaman
autoInitSplide();

// GSAP
initScrollAnimations();
initCounters(".stat-number");

// Three.js
const canvas = document.querySelector("#hero-canvas");
if (canvas) {
  try {
    new FloatingParticles("#hero-canvas", {
      count: 2000, color: 0x2563eb, spread: 8, speed: 0.0003,
    }).start();
  } catch (e) {
    console.warn("[Three.js]", e.message);
  }
}
