// DOSU – Custom Cursor: Mint-Punkt (1:1) + nachlaufender Ring.
// Deaktiviert auf Touch-Geraeten und bei reduced-motion.
//
// Da jede Seite ein frischer Dokument-Load ist (kein SPA), merkt
// sich der Cursor seine letzte Position ueber sessionStorage, bevor
// die Seite verlassen wird – so springt er nach der Page-Transition
// nicht in die Bildschirmmitte und bleibt sofort sichtbar, statt auf
// die erste Mausbewegung auf der neuen Seite warten zu muessen.

(function () {
  var isFine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!isFine || reduced) return;

  var POS_KEY_X = "dosuCursorX";
  var POS_KEY_Y = "dosuCursorY";

  document.addEventListener("DOMContentLoaded", function () {
    document.body.classList.add("custom-cursor");

    var storedX = null;
    var storedY = null;
    try {
      storedX = sessionStorage.getItem(POS_KEY_X);
      storedY = sessionStorage.getItem(POS_KEY_Y);
    } catch (err) {
      storedX = null;
      storedY = null;
    }

    var hasKnownPosition = storedX !== null && storedY !== null;
    var mouseX = hasKnownPosition ? parseFloat(storedX) : window.innerWidth / 2;
    var mouseY = hasKnownPosition ? parseFloat(storedY) : window.innerHeight / 2;
    var ringX = mouseX;
    var ringY = mouseY;

    var dot = document.createElement("div");
    dot.className = "cursor-dot" + (hasKnownPosition ? "" : " is-hidden");
    var ring = document.createElement("div");
    ring.className = "cursor-ring" + (hasKnownPosition ? "" : " is-hidden");
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    function place(el, x, y) {
      el.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%)";
    }
    place(dot, mouseX, mouseY);
    place(ring, mouseX, mouseY);

    var revealed = hasKnownPosition;

    window.addEventListener("mousemove", function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      place(dot, mouseX, mouseY);
      if (!revealed) {
        revealed = true;
        ringX = mouseX;
        ringY = mouseY;
        dot.classList.remove("is-hidden");
        ring.classList.remove("is-hidden");
      }
    });

    function loop() {
      ringX += (mouseX - ringX) * 0.22;
      ringY += (mouseY - ringY) * 0.22;
      place(ring, ringX, ringY);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // Position sichern, bevor die Seite verlassen wird (Link-Klick,
    // Reload, Schliessen) – die naechste Seite liest sie sofort aus.
    window.addEventListener("pagehide", function () {
      try {
        sessionStorage.setItem(POS_KEY_X, String(mouseX));
        sessionStorage.setItem(POS_KEY_Y, String(mouseY));
      } catch (err) {
        /* ignore */
      }
    });

    var interactiveSelector = 'a, button, input, textarea, select, .tab-btn, [role="button"]';

    document.addEventListener("mouseover", function (e) {
      if (e.target.closest && e.target.closest(interactiveSelector)) {
        ring.classList.add("is-active");
        dot.classList.add("is-active");
      }
    });
    document.addEventListener("mouseout", function (e) {
      if (e.target.closest && e.target.closest(interactiveSelector)) {
        ring.classList.remove("is-active");
        dot.classList.remove("is-active");
      }
    });

    document.addEventListener("mouseleave", function () {
      dot.classList.add("is-hidden");
      ring.classList.add("is-hidden");
    });
    document.addEventListener("mouseenter", function () {
      if (revealed) {
        dot.classList.remove("is-hidden");
        ring.classList.remove("is-hidden");
      }
    });
  });
})();
