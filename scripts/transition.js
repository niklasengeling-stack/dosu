// DOSU – Page-Transition: Verlaufs-Overlay faehrt vollflaechig von
// oben herein (Cover), zeigt mittig den Logo-Loader (Lottie) und
// verschwindet erst, wenn die Animation fertig ist, vollflaechig
// nach unten (Reveal) bzw. navigiert dann zur naechsten Seite.
//
// Wichtig: Die Logo-Animation soll pro Seitenwechsel nur EINMAL
// laufen – beim Verlassen der Seite (waehrend des Cover), nicht
// zusaetzlich nochmal beim Erscheinen der neuen Seite. Dafuer merkt
// sich ein sessionStorage-Flag, ob die aktuelle Seite gerade per
// internem Link-Klick erreicht wurde.

(function () {
  var FLAG = "dosuTransitionActive";

  document.addEventListener("DOMContentLoaded", function () {
    var overlay = document.getElementById("pageTransition");
    var animContainer = document.getElementById("loaderAnim");
    if (!overlay || !animContainer || typeof lottie === "undefined") return;

    document.body.classList.add("is-transitioning");

    var cameFromInternalNav = false;
    try {
      cameFromInternalNav = sessionStorage.getItem(FLAG) === "1";
      sessionStorage.removeItem(FLAG);
    } catch (err) {
      cameFromInternalNav = false;
    }

    var anim = lottie.loadAnimation({
      container: animContainer,
      renderer: "svg",
      loop: false,
      autoplay: false,
      path: "assets/lottie/dosu-loader.json",
      rendererSettings: {
        preserveAspectRatio: "xMidYMid meet"
      }
    });

    var pendingHref = null; // gesetzt, sobald ein interner Link geklickt wurde

    function onTransformEnd(cb) {
      function handler(e) {
        if (e.propertyName !== "transform") return;
        overlay.removeEventListener("transitionend", handler);
        cb();
      }
      overlay.addEventListener("transitionend", handler);
    }

    function jumpTo(y) {
      overlay.classList.add("no-anim");
      overlay.style.transform = "translateY(" + y + ")";
      overlay.offsetHeight; // reflow erzwingen
      overlay.classList.remove("no-anim");
    }

    // Vollflaechig von oben hereinfahren (Cover)
    function coverFromTop(cb) {
      jumpTo("-100%");
      requestAnimationFrame(function () {
        overlay.style.transform = "translateY(0)";
      });
      if (cb) onTransformEnd(cb);
    }

    // Vollflaechig nach unten verschwinden (Reveal)
    function revealDown(cb) {
      overlay.style.transform = "translateY(100%)";
      if (cb) onTransformEnd(cb);
    }

    function finishReveal() {
      revealDown(function () {
        document.body.classList.remove("is-transitioning");
      });
    }

    if (cameFromInternalNav) {
      // Die Logo-Animation lief bereits auf der vorherigen Seite,
      // hier nur kurz halten und direkt aufdecken – kein zweites Mal
      // abspielen.
      setTimeout(finishReveal, 250);
    } else {
      // Direkter/erster Seitenaufruf: Animation einmal komplett zeigen
      anim.addEventListener("DOMLoaded", function () {
        if (!pendingHref) {
          anim.playSegments([0, 48], true);
        }
      });
      anim.addEventListener("complete", function () {
        if (!pendingHref) {
          finishReveal();
        }
      });
      // Sicherheitsnetz, falls die Animation nicht rechtzeitig laedt
      setTimeout(function () {
        if (!pendingHref && overlay.style.transform !== "translateY(100%)") {
          finishReveal();
        }
      }, 4000);
    }

    // Interne Links: von oben hereinfahren, Animation einmal komplett
    // abspielen, danach erst navigieren. Die Zielseite weiss dank Flag,
    // dass sie die Animation NICHT nochmal zeigen soll.
    var links = document.querySelectorAll("a[href]");
    links.forEach(function (link) {
      var href = link.getAttribute("href");
      if (
        !href ||
        href.charAt(0) === "#" ||
        href.indexOf("http") === 0 ||
        href.indexOf("mailto:") === 0 ||
        href.indexOf("tel:") === 0 ||
        link.target === "_blank"
      ) {
        return;
      }
      link.addEventListener("click", function (e) {
        e.preventDefault();
        if (pendingHref) return; // bereits eine Navigation im Gange
        pendingHref = href;
        document.body.classList.add("is-transitioning");

        var navigate = function () {
          try {
            sessionStorage.setItem(FLAG, "1");
          } catch (err) {
            /* ignore */
          }
          window.location.href = pendingHref;
        };

        anim.addEventListener("complete", navigate);
        coverFromTop(function () {
          anim.playSegments([0, 48], true);
        });
      });
    });
  });
})();
