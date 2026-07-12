// DOSU – Custom Select
// Native <select>-Dropdowns oeffnen je nach Betriebssystem/Browser eine
// System-Liste (z. B. macOS-Style), die sich nicht per CSS branden laesst.
// Dieses Skript ersetzt die sichtbare Oberflaeche jedes Selects in einem
// .form-basic-Formular durch einen eigenen, brand-gestylten Button +
// Options-Liste. Das native <select> bleibt unsichtbar im DOM erhalten
// und haelt weiterhin den echten Formular-Wert (inkl. "required").

(function () {
  function enhance(select) {
    if (select.dataset.enhanced) return;
    select.dataset.enhanced = "true";

    var wrapper = document.createElement("div");
    wrapper.className = "custom-select";
    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "custom-select-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    if (select.id) trigger.id = select.id + "-trigger";

    var assocLabel = select.id ? document.querySelector('label[for="' + select.id + '"]') : null;
    if (assocLabel) {
      if (!assocLabel.id) assocLabel.id = select.id + "-label";
      trigger.setAttribute("aria-labelledby", assocLabel.id + " " + trigger.id);
    }

    var label = document.createElement("span");
    label.className = "custom-select-label";
    trigger.appendChild(label);

    var chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chevron.setAttribute("viewBox", "0 0 14 9");
    chevron.setAttribute("fill", "none");
    chevron.setAttribute("aria-hidden", "true");
    chevron.innerHTML = '<path d="M1 1.5L7 7.5L13 1.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    trigger.appendChild(chevron);

    wrapper.appendChild(trigger);

    var list = document.createElement("ul");
    list.className = "custom-select-list";
    list.setAttribute("role", "listbox");
    if (assocLabel) list.setAttribute("aria-labelledby", assocLabel.id);
    wrapper.appendChild(list);

    var options = [];
    Array.prototype.forEach.call(select.options, function (opt) {
      var li = document.createElement("li");
      li.className = "custom-select-option";
      li.setAttribute("role", "option");
      li.textContent = opt.textContent;
      li.dataset.value = opt.value;
      if (!opt.value) li.setAttribute("aria-disabled", "true");
      list.appendChild(li);
      options.push(li);
    });

    function syncFromSelect() {
      var opt = select.options[select.selectedIndex];
      label.textContent = opt ? opt.textContent : "";
      label.classList.toggle("placeholder", !select.value);
      options.forEach(function (li) {
        var selected = li.dataset.value === select.value;
        li.classList.toggle("is-selected", selected);
        li.setAttribute("aria-selected", selected ? "true" : "false");
      });
    }

    function close() {
      wrapper.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    }

    function open() {
      document.querySelectorAll(".custom-select.is-open").forEach(function (w) {
        if (w !== wrapper) w.classList.remove("is-open");
      });
      wrapper.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      options.forEach(function (li) { li.classList.remove("is-active"); });
      var current = list.querySelector(".is-selected") || options[0];
      if (current) current.classList.add("is-active");
    }

    function selectOption(li) {
      if (!li || li.getAttribute("aria-disabled") === "true") return;
      select.value = li.dataset.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      syncFromSelect();
      close();
      trigger.focus();
    }

    trigger.addEventListener("click", function () {
      wrapper.classList.contains("is-open") ? close() : open();
    });

    options.forEach(function (li) {
      li.addEventListener("click", function () { selectOption(li); });
      li.addEventListener("mouseenter", function () {
        options.forEach(function (o) { o.classList.remove("is-active"); });
        li.classList.add("is-active");
      });
    });

    document.addEventListener("click", function (e) {
      if (!wrapper.contains(e.target)) close();
    });

    trigger.addEventListener("keydown", function (e) {
      var isOpen = wrapper.classList.contains("is-open");
      if (e.key === "Escape") { close(); return; }
      if (e.key === "Tab") { close(); return; }
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!isOpen) { open(); return; }
      }
      if (!isOpen) return;

      var active = list.querySelector(".is-active") || options[0];
      var idx = options.indexOf(active);

      if (e.key === "ArrowDown") {
        idx = Math.min(options.length - 1, idx + 1);
      } else if (e.key === "ArrowUp") {
        idx = Math.max(0, idx - 1);
      } else if (e.key === "Enter") {
        selectOption(active);
        return;
      } else {
        return;
      }
      options.forEach(function (li) { li.classList.remove("is-active"); });
      options[idx].classList.add("is-active");
      options[idx].scrollIntoView({ block: "nearest" });
    });

    syncFromSelect();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".form-basic select").forEach(enhance);
  });
})();
