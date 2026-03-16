// ============================================================
// main.js — Global (semua halaman)
// type="module" sudah deferred — tidak perlu DOMContentLoaded
// ============================================================
import {
  initMobileMenu,
  initScrollReveal,
  initSmoothScroll,
  initModals,
  initStickyHeader,
} from "@/modules/ui";

initMobileMenu();
initScrollReveal();
initSmoothScroll();
initModals();
initStickyHeader();
