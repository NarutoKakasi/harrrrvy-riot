/* ============================================================
   theme.js : light/dark toggle with circular View Transition.
   Pairs with the inline pre-paint init in <head> (same key).
   ============================================================ */
(function () {
  "use strict";

  var KEY = "harrrrvy-theme";
  var root = document.documentElement;

  function storedTheme() {
    try {
      var t = localStorage.getItem(KEY);
      return t === "dark" || t === "light" ? t : null;
    } catch (e) {
      return null;
    }
  }

  function saveTheme(t) {
    try {
      localStorage.setItem(KEY, t);
    } catch (e) { /* private mode */ }
  }

  function currentTheme() {
    return root.getAttribute("data-color-scheme") === "dark" ? "dark" : "light";
  }

  function refreshIcons() {
    var isDark = currentTheme() === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
      btn.querySelectorAll(".icon-sun").forEach(function (el) { el.hidden = !isDark; });
      btn.querySelectorAll(".icon-moon").forEach(function (el) { el.hidden = isDark; });
    });
  }

  function applyTheme(t, animateFrom) {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var canAnimate = animateFrom && !reduceMotion && typeof document.startViewTransition === "function";

    if (!canAnimate) {
      root.setAttribute("data-color-scheme", t);
      saveTheme(t);
      refreshIcons();
      if (typeof window.__refreshFxPalette === "function") window.__refreshFxPalette();
      return;
    }

    var rect = animateFrom.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    var transition = document.startViewTransition(function () {
      root.setAttribute("data-color-scheme", t);
      saveTheme(t);
      refreshIcons();
    });

    transition.ready.then(function () {
      document.documentElement.animate(
        {
          clipPath: [
            "circle(0px at " + x + "px " + y + "px)",
            "circle(" + endRadius + "px at " + x + "px " + y + "px)"
          ]
        },
        { duration: 500, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
      );
      if (typeof window.__refreshFxPalette === "function") window.__refreshFxPalette();
    }).catch(function () {
      if (typeof window.__refreshFxPalette === "function") window.__refreshFxPalette();
    });
  }

  function onToggleClick(event) {
    var next = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next, event.currentTarget);
  }

  function init() {
    refreshIcons();
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.removeEventListener("click", onToggleClick);
      btn.addEventListener("click", onToggleClick);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.HarrrrvyTheme = { apply: applyTheme, current: currentTheme, refreshIcons: refreshIcons };
})();
