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
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Nav-Dropdown ("Kanzlei")
  const closeDropdown = (dropdown) => {
    dropdown.classList.remove("is-open");
    const trigger = dropdown.querySelector(".nav-dropdown-trigger");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  };

  document.querySelectorAll(".nav-dropdown").forEach((dropdown) => {
    const trigger = dropdown.querySelector(".nav-dropdown-trigger");
    if (!trigger) return;
    trigger.setAttribute("aria-expanded", "false");
    trigger.addEventListener("click", () => {
      const willOpen = !dropdown.classList.contains("is-open");
      document.querySelectorAll(".nav-dropdown.is-open").forEach((other) => {
        if (other !== dropdown) closeDropdown(other);
      });
      dropdown.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.addEventListener("click", (e) => {
    document.querySelectorAll(".nav-dropdown.is-open").forEach((dropdown) => {
      if (!dropdown.contains(e.target)) closeDropdown(dropdown);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".nav-dropdown.is-open").forEach(closeDropdown);
    }
  });

  // Bewerbungsformular: Position aus URL-Parameter vorbelegen
  // (die "Jetzt bewerben"-Buttons auf karriere.html verlinken mit ?position=...,
  // damit das Formular direkt zur passenden Stelle steht)
  const positionSelect = document.getElementById("bew-position");
  if (positionSelect) {
    const params = new URLSearchParams(window.location.search);
    const pos = params.get("position");
    if (pos && positionSelect.querySelector(`option[value="${pos}"]`)) {
      positionSelect.value = pos;
    }
  }

  // Datei-Upload (z. B. Bewerbungsformular)
  document.querySelectorAll(".file-upload").forEach((wrapper) => {
    const input = wrapper.querySelector(".file-upload-input");
    const labelText = wrapper.querySelector(".file-upload-text");
    const nameEl = wrapper.querySelector(".file-upload-filename");
    if (!input) return;
    const defaultText = labelText ? labelText.textContent : "";

    const formatSize = (bytes) => (bytes / 1024 / 1024).toFixed(2) + " MB";

    const showFile = (file) => {
      if (file) {
        wrapper.classList.add("has-file");
        if (labelText) labelText.textContent = "Datei ausgewählt";
        if (nameEl) nameEl.textContent = `${file.name} (${formatSize(file.size)})`;
      } else {
        wrapper.classList.remove("has-file");
        if (labelText) labelText.textContent = defaultText;
        if (nameEl) nameEl.textContent = "";
      }
    };

    input.addEventListener("change", () => {
      showFile(input.files && input.files[0]);
    });

    ["dragenter", "dragover"].forEach((evt) => {
      input.addEventListener(evt, (e) => {
        e.preventDefault();
        wrapper.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      input.addEventListener(evt, (e) => {
        e.preventDefault();
        wrapper.classList.remove("is-dragover");
      });
    });
    input.addEventListener("drop", (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) {
        input.files = e.dataTransfer.files;
        showFile(file);
      }
    });
  });

  // Captcha (einfache Rechenaufgabe als Spam-Schutz-Platzhalter ohne Backend)
  const newCaptchaQuestion = () => {
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 2;
    return { a, b, sum: a + b };
  };

  document.querySelectorAll(".captcha").forEach((box) => {
    const questionEl = box.querySelector(".captcha-question-text");
    const answerInput = box.querySelector(".captcha-answer");
    const statusEl = box.querySelector(".captcha-status");
    const refreshBtn = box.querySelector(".captcha-refresh");
    if (!questionEl || !answerInput) return;

    let current = newCaptchaQuestion();

    const render = () => {
      questionEl.textContent = `${current.a} + ${current.b} =`;
      answerInput.value = "";
      box.classList.remove("is-valid", "is-invalid");
      if (statusEl) {
        statusEl.textContent = "";
        statusEl.classList.remove("is-valid", "is-invalid");
      }
    };
    render();

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        current = newCaptchaQuestion();
        render();
      });
    }

    const validate = () => {
      const hasValue = answerInput.value.trim() !== "";
      const ok = hasValue && parseInt(answerInput.value, 10) === current.sum;
      box.classList.toggle("is-valid", ok);
      box.classList.toggle("is-invalid", hasValue && !ok);
      if (statusEl) {
        statusEl.textContent = !hasValue ? "" : ok ? "Danke, Sie sind kein Roboter." : "Das war leider nicht richtig – bitte erneut versuchen.";
        statusEl.classList.toggle("is-valid", ok);
        statusEl.classList.toggle("is-invalid", hasValue && !ok);
      }
      return ok;
    };

    answerInput.addEventListener("input", validate);

    const form = box.closest("form");
    if (form) {
      form.addEventListener("submit", (e) => {
        if (!validate()) {
          e.preventDefault();
          answerInput.focus();
        }
      });
    }
  });
});
