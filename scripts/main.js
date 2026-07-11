// DOSU – kleine UI-Interaktionen für die Startseite

document.addEventListener("DOMContentLoaded", () => {
  // Leistungen-Tabs
  const tabButtons = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;

      tabButtons.forEach((b) => b.classList.remove("active"));
      panels.forEach((p) => p.classList.remove("active"));

      btn.classList.add("active");
      document.querySelector(`.tab-panel[data-panel="${target}"]`).classList.add("active");
    });
  });

  // Mobile-Nav-Toggle
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.querySelector(".nav-links");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("is-open");
    });
  }
});
