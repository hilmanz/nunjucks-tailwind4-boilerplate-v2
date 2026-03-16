import { i as initScrollAnimations, a as initCounters } from "./chunks/gsap-DkmRRrjF.js";
import { W as WireframeSphere } from "./chunks/three-CeFBcyDH.js";
import "./chunks/vendor-gsap-50Lx19ak.js";
import "./chunks/vendor-three-o8dcExMg.js";
initScrollAnimations();
initCounters(".stat-number");
const globeCanvas = document.querySelector("#globe-canvas");
if (globeCanvas) {
  requestAnimationFrame(() => {
    try {
      new WireframeSphere("#globe-canvas", {
        color: 2450411,
        wireColor: 6514417,
        speed: { x: 1e-3, y: 2e-3 }
      }).start();
    } catch (e) {
      console.warn("[Three.js Globe]", e.message);
    }
  });
}
//# sourceMappingURL=about.bundle.js.map
