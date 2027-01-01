/* Ahmed Medhat, display preferences.
   Each language is its own page, so this file only handles the light and
   dark theme. The choice is kept on the device and applied before first paint
   by the small script in the page head. */
(function () {
  "use strict";

  var KEY = "am-theme";
  var root = document.documentElement;
  var btn = document.getElementById("theme-toggle");
  var status = document.getElementById("prefs-status");

  function stored() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  function store(value) {
    try {
      localStorage.setItem(KEY, value);
    } catch (e) {}
  }

  function sync(theme, announce) {
    var dark = theme === "dark";
    root.setAttribute("data-theme", theme);
    if (btn) {
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
      btn.setAttribute("aria-label", dark ? root.getAttribute("data-theme-light") : root.getAttribute("data-theme-dark"));
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0c1519" : "#0E1A21");
    if (announce && status) {
      status.textContent = dark ? root.getAttribute("data-msg-theme-dark") : root.getAttribute("data-msg-theme-light");
    }
    store(theme);
  }

  function initial() {
    var saved = stored();
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  sync(initial(), false);

  window.AM_UI = {
    navLabel: function (open) {
      return open ? root.getAttribute("data-msg-close") : root.getAttribute("data-msg-open");
    }
  };

  if (btn) {
    btn.addEventListener("click", function () {
      sync(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });
  }

  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function (e) {
      if (stored()) return;
      sync(e.matches ? "dark" : "light", false);
    };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }
})();
