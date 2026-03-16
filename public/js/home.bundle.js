import { S as Splide } from "./chunks/vendor-splide-Cias_9to.js";
import { i as initScrollAnimations, a as initCounters } from "./chunks/gsap-DkmRRrjF.js";
import { F as FloatingParticles } from "./chunks/three-CeFBcyDH.js";
import "./chunks/vendor-gsap-50Lx19ak.js";
import "./chunks/vendor-three-o8dcExMg.js";
function autoInitSplide() {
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
autoInitSplide();
initScrollAnimations();
initCounters(".stat-number");
const canvas = document.querySelector("#hero-canvas");
if (canvas) {
  try {
    new FloatingParticles("#hero-canvas", {
      count: 2e3,
      color: 2450411,
      spread: 8,
      speed: 3e-4
    }).start();
  } catch (e) {
    console.warn("[Three.js]", e.message);
  }
}
//# sourceMappingURL=home.bundle.js.map
