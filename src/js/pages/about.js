// pages/about.js
import { initScrollAnimations, initCounters } from "@/modules/gsap";
import { WireframeSphere } from "@/modules/three";

// GSAP
initScrollAnimations();
initCounters(".stat-number");

// Three.js globe — init dengan delay kecil untuk pastikan container sudah punya ukuran
const globeCanvas = document.querySelector("#globe-canvas");
if (globeCanvas) {
  // requestAnimationFrame pastikan layout sudah calculated
  requestAnimationFrame(() => {
    try {
      new WireframeSphere("#globe-canvas", {
        color:     0x2563eb,
        wireColor: 0x6366f1,
        speed:     { x: 0.001, y: 0.002 },
      }).start();
    } catch (e) {
      console.warn("[Three.js Globe]", e.message);
    }
  });
}
