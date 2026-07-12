// DOSU – Scroll-Reveal: Sections/Grids faden sanft ein, sobald sie
// in den Viewport scrollen.

(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var selector =
      ".section-head, .pillar-grid, .badge-grid, .benefit-grid, " +
      ".stat-grid, .info-grid, .split-card, .job-list, .link-list";
    var els = document.querySelectorAll(selector);
    if (!els.length) return;

    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    els.forEach(function (el) {
      observer.observe(el);
    });
  });
})();
