// about.bundle.js
(function() {
  "use strict";

  function animateCounters() {
    document.querySelectorAll(".stat-number").forEach(function(el) {
      var target = parseFloat(el.dataset.target || "0");
      var startTime = null;
      function step(ts) {
        if (!startTime) startTime = ts;
        var p = Math.min((ts - startTime) / 1500, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      if ("IntersectionObserver" in window) {
        var obs = new IntersectionObserver(function(e) {
          if (e[0].isIntersecting) { requestAnimationFrame(step); obs.unobserve(el); }
        }, { threshold: 0.5 });
        obs.observe(el);
      } else requestAnimationFrame(step);
    });
  }

  document.addEventListener("DOMContentLoaded", function() {
    animateCounters();
    console.log("[about] initialized");
  });
})();
