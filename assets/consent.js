/* Ahmed Medhat, cookie consent.

   Two paths, chosen by where the visitor appears to be:
   - European Economic Area, United Kingdom and Switzerland: the full banner.
     Everything optional is denied until the visitor chooses, and the three
     choices do exactly what they say.
   - Everywhere else: a short notice that says analytics is on, with one way to
     turn it off. The choice is recorded like any other.

   When the region cannot be established the strict path is used, never the
   other way round. Set GEO_GATE to false to give every visitor the strict
   banner. The detection reads the browser time zone and language, so it is a
   good guess and not a proof. */
(function () {
  "use strict";

  var GEO_GATE = true;
  var KEY = "am-consent";
  var VERSION = 2;
  var DAYS = 365;

  var EU_TZ = ("Europe/Amsterdam Europe/Andorra Europe/Athens Europe/Berlin Europe/Bratislava " +
    "Europe/Brussels Europe/Bucharest Europe/Budapest Europe/Busingen Europe/Copenhagen Europe/Dublin " +
    "Europe/Gibraltar Europe/Guernsey Europe/Helsinki Europe/Isle_of_Man Europe/Jersey Europe/Kaliningrad " +
    "Europe/Lisbon Europe/Ljubljana Europe/London Europe/Luxembourg Europe/Madrid Europe/Malta " +
    "Europe/Mariehamn Europe/Monaco Europe/Oslo Europe/Paris Europe/Podgorica Europe/Prague Europe/Reykjavik " +
    "Europe/Riga Europe/Rome Europe/San_Marino Europe/Sarajevo Europe/Skopje Europe/Sofia Europe/Stockholm " +
    "Europe/Tallinn Europe/Tirane Europe/Vaduz Europe/Vatican Europe/Vienna Europe/Vilnius Europe/Warsaw " +
    "Europe/Zagreb Europe/Zurich Atlantic/Canary Atlantic/Faroe Atlantic/Madeira Atlantic/Azores").split(" ");

  var EU_REGION = ("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE " +
    "GB UK IS LI NO CH").split(" ");

  var bar = null;
  var notice = null;
  var dialog = null;
  var status = null;
  var toggle = null;
  var lastFocus = null;
  var mode = "strict";

  function region() {
    if (!GEO_GATE) return "eu";
    if (window.AM_REGION === "eu" || window.AM_REGION === "row") return window.AM_REGION;
    var signal = "unknown";
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (tz && !/^(UTC|Etc\/UTC|Etc\/GMT)/.test(tz)) signal = EU_TZ.indexOf(tz) >= 0 ? "eu" : "row";
      var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
      for (var i = 0; i < langs.length; i++) {
        var m = String(langs[i]).toUpperCase().match(/-([A-Z]{2})$/);
        if (m && EU_REGION.indexOf(m[1]) >= 0) return "eu";
      }
    } catch (e) {
      return "eu";
    }
    return signal;
  }

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var rec = JSON.parse(raw);
      if (!rec || rec.v !== VERSION || !rec.ts) return null;
      var age = (Date.now() - new Date(rec.ts).getTime()) / 86400000;
      if (!(age >= 0) || age > DAYS) return null;
      return rec;
    } catch (e) {
      return null;
    }
  }

  function save(analytics, path) {
    var rec = { v: VERSION, ts: new Date().toISOString(), path: path, necessary: true, analytics: !!analytics };
    try {
      localStorage.setItem(KEY, JSON.stringify(rec));
    } catch (e) {}
    return rec;
  }

  function clearAnalyticsCookies() {
    var host = location.hostname;
    var domains = ["", host, "." + host];
    var list = ["_ga", "_gid", "_gat", "_clck", "_clsk", "CLID"];
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (name.indexOf("_ga_") === 0) list.push(name);
    });
    list.forEach(function (n) {
      domains.forEach(function (d) {
        document.cookie = n + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
      });
    });
  }

  function consentMode(granted) {
    if (typeof window.gtag !== "function") return;
    window.gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: granted ? "granted" : "denied"
    });
  }

  function loadAnalytics() {
    var cfg = window.AM_ANALYTICS || {};
    if (cfg.ga4 && !window.__amGa) {
      window.__amGa = true;
      var s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.ga4);
      document.head.appendChild(s);
      window.gtag("js", new Date());
      window.gtag("config", cfg.ga4, { anonymize_ip: true });
    }
    if (cfg.clarity && !window.__amCl) {
      window.__amCl = true;
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r);
        t.async = 1;
        t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0];
        y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", cfg.clarity);
    }
  }

  function show(el, on) {
    if (!el) return;
    if (on) {
      el.hidden = false;
      el.removeAttribute("aria-hidden");
    } else {
      el.hidden = true;
      el.setAttribute("aria-hidden", "true");
    }
  }

  function announce(msg) {
    if (status && msg) status.textContent = msg;
  }

  function openDialog() {
    if (!dialog) return;
    lastFocus = document.activeElement;
    var rec = read();
    if (toggle) toggle.checked = !!(rec && rec.analytics);
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    var first = dialog.querySelector("button, input, a");
    if (first) first.focus();
  }

  function closeDialog() {
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    dialog.removeAttribute("open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function apply(analytics, message) {
    save(analytics, mode);
    consentMode(analytics);
    if (analytics) {
      loadAnalytics();
    } else {
      clearAnalyticsCookies();
    }
    show(bar, false);
    show(notice, false);
    closeDialog();
    if (message) announce(message);
  }

  function init() {
    bar = document.getElementById("cookie-bar");
    notice = document.getElementById("cookie-notice");
    dialog = document.getElementById("cookie-prefs");
    status = document.getElementById("cookie-status");
    toggle = document.getElementById("consent-analytics");

    var saved = read();
    var where = region();
    mode = where === "row" ? "row" : "strict";

    if (saved) {
      consentMode(!!saved.analytics);
      if (saved.analytics) loadAnalytics();
    } else if (mode === "strict") {
      consentMode(false);
      show(bar, true);
    } else {
      // Outside the EEA, UK and Switzerland: analytics is on, and the notice says so.
      save(true, "notice");
      consentMode(true);
      loadAnalytics();
      show(notice, true);
    }

    document.addEventListener("click", function (event) {
      var t = event.target.closest("[data-consent]");
      if (t) {
        var choice = t.getAttribute("data-consent");
        if (choice === "all") apply(true, bar && bar.getAttribute("data-msg-saved"));
        else if (choice === "reject") apply(false, bar && bar.getAttribute("data-msg-saved"));
        else if (choice === "custom") openDialog();
        else if (choice === "save") apply(!!(toggle && toggle.checked), bar && bar.getAttribute("data-msg-saved"));
        else if (choice === "ack") {
          save(true, mode);
          show(notice, false);
          announce(notice && notice.getAttribute("data-msg-saved"));
        }
        return;
      }
      if (event.target.closest("[data-consent-open]")) {
        event.preventDefault();
        openDialog();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && dialog && dialog.hasAttribute("open")) closeDialog();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
