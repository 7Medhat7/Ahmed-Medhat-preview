(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("nav");

  if (toggle && nav) {
    var navLabel = function (open) {
      return (window.AM_UI && window.AM_UI.navLabel && window.AM_UI.navLabel(open)) || (open ? "Close menu" : "Open menu");
    };

    var closeNav = function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", navLabel(false));
    };

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      if (open) {
        closeNav();
      } else {
        nav.classList.add("is-open");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", navLabel(true));
      }
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      closeNav();
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* reveal on scroll */
  var revealTargets = document.querySelectorAll(
    ".section-head, .about-grid > *, .tl-item, .project-card, .service-card, .skill-group, .course-list li, .edu-card, .stats-grid .stat, .contact-inner > *"
  );

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealTargets.forEach(function (el, index) {
      el.classList.add("reveal");
      el.style.transitionDelay = Math.min(index % 4, 3) * 45 + "ms";
      revealObserver.observe(el);
    });
  }

  /* active section in nav */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  if (sections.length) {
    var setCurrent = function () {
      var marker = (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 74) + 110;
      var active = null;

      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= marker) active = section;
      });

      if (window.scrollY < 80) active = null;

      navLinks.forEach(function (link) {
        if (active && link.getAttribute("href") === "#" + active.id) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    var onScroll = function () {
      setCurrent();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    setCurrent();
  }
})();
