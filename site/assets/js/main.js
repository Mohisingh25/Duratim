/* Duratim — shared behaviour: day/night view, menu, header state, scroll reveals,
   the calibration sheet, the grade finder, the grade showcase and the hero photos. No dependencies. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var cfg = window.DURATIM || {};
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  window.DT_READY = true;

  /* ---------- Day / night view ---------- */
  var THEME_KEY = "duratim-theme";
  var toggles = [].slice.call(doc.querySelectorAll("[data-theme-toggle]"));
  function theme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }
  function stored() {
    try {
      var v = localStorage.getItem(THEME_KEY);
      return v === "light" || v === "dark" ? v : null;
    } catch (e) {
      return null;
    }
  }
  function paintThemeUi() {
    var isDay = theme() === "light";
    var label = isDay ? "Switch to night view" : "Switch to day view";
    toggles.forEach(function (b) {
      b.setAttribute("aria-label", label);
      b.setAttribute("title", label);
      b.setAttribute("aria-pressed", String(isDay));
    });
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDay ? "#f4f0ea" : "#2f2b28");
  }
  function setTheme(next, remember) {
    var apply = function () {
      root.setAttribute("data-theme", next);
      paintThemeUi();
    };
    if (doc.startViewTransition && !reduceMotion) doc.startViewTransition(apply);
    else apply();
    if (remember) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
    }
  }
  toggles.forEach(function (b) {
    b.addEventListener("click", function () {
      setTheme(theme() === "light" ? "dark" : "light", true);
    });
  });
  paintThemeUi();
  // Follow the device while the visitor has not chosen for themselves.
  if (window.matchMedia && (cfg.defaultTheme || "auto") === "auto") {
    var scheme = window.matchMedia("(prefers-color-scheme: light)");
    var onScheme = function (e) {
      if (!stored()) setTheme(e.matches ? "light" : "dark", false);
    };
    if (scheme.addEventListener) scheme.addEventListener("change", onScheme);
    else if (scheme.addListener) scheme.addListener(onScheme);
  }

  /* ---------- Mobile menu ---------- */
  var toggle = doc.querySelector(".nav-toggle");
  var nav = doc.getElementById("nav");
  if (toggle && nav) {
    var setNav = function (open) {
      root.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () {
      setNav(!root.classList.contains("nav-open"));
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("nav-open")) {
        setNav(false);
        toggle.focus();
      }
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    if (window.matchMedia) {
      var wide = window.matchMedia("(min-width: 62rem)");
      var onWide = function () {
        setNav(false);
      };
      if (wide.addEventListener) wide.addEventListener("change", onWide);
      else if (wide.addListener) wide.addListener(onWide);
    }
  }

  /* ---------- Header hairline once the page has scrolled ---------- */
  var header = doc.querySelector(".site-header");
  if (header && "IntersectionObserver" in window) {
    var sentinel = doc.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.style.cssText = "position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none";
    doc.body.insertBefore(sentinel, doc.body.firstChild);
    new IntersectionObserver(function (entries) {
      header.classList.toggle("is-stuck", !entries[0].isIntersecting);
    }).observe(sentinel);
  }

  /* ---------- Scroll reveals ---------- */
  if (!reduceMotion) {
    var tagForReveal = function (selector, kind) {
      [].forEach.call(doc.querySelectorAll(selector), function (el) {
        if (el.hasAttribute("data-reveal") || el.closest("[data-reveal]") || el.getBoundingClientRect().top < window.innerHeight) return;
        el.setAttribute("data-reveal", kind);
      });
    };
    tagForReveal(".head", "head");
    tagForReveal(".certs, .cover, .check__panel, .quote, .matrix, .contact-list", "rise");
  }
  var revealEls = [].slice.call(doc.querySelectorAll("[data-reveal]"));
  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealEls.forEach(function (el) {
      el.classList.add("is-in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- Grade finder: tabs that swap a photo and the grades for that room ---------- */
  var finder = doc.querySelector("[data-finder]");
  if (finder) {
    var tabs = [].slice.call(finder.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) {
      return doc.getElementById(t.getAttribute("aria-controls"));
    });
    var selectTab = function (index, byUser) {
      tabs.forEach(function (t, k) {
        var on = k === index;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        if (panels[k]) panels[k].hidden = !on;
      });
      if (byUser) {
        tabs[index].focus({ preventScroll: true });
        // keep the chosen tab in view inside the scrolling row on phones
        var row = tabs[index].parentNode;
        if (row.scrollWidth > row.clientWidth) {
          row.scrollTo({ left: tabs[index].offsetLeft - row.clientWidth / 2 + tabs[index].offsetWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
        }
      }
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        selectTab(i, true);
      });
      t.addEventListener("keydown", function (e) {
        var to = -1;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") to = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") to = 0;
        else if (e.key === "End") to = tabs.length - 1;
        if (to > -1) {
          e.preventDefault();
          selectTab(to, true);
        }
      });
    });
    // products.html?space=kitchens#finder opens that space first
    var startTab = 0;
    try {
      var wantSpace = new URLSearchParams(location.search).get("space");
      tabs.forEach(function (t, k) {
        if (wantSpace && t.id === "finder-tab-" + wantSpace) startTab = k;
      });
    } catch (e) {}
    selectTab(startTab, false);
  }

  /* ---------- Grade showcase: swipe, arrows or the name buttons ---------- */
  var show = doc.querySelector("[data-showcase]");
  if (show) {
    var track = show.querySelector(".showcase__track");
    var slides = [].slice.call(track.querySelectorAll("[data-slide]"));
    var goButtons = [].slice.call(show.querySelectorAll("[data-go]"));
    var prevBtn = show.querySelector("[data-prev]");
    var nextBtn = show.querySelector("[data-next]");
    var current = 0;
    var goTo = function (i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      var s = slides[i];
      track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
    };
    var paintShow = function (i) {
      current = i;
      slides.forEach(function (sl, k) {
        sl.classList.toggle("is-current", k === i);
      });
      goButtons.forEach(function (b, k) {
        if (k === i) b.setAttribute("aria-current", "true");
        else b.removeAttribute("aria-current");
      });
      if (prevBtn) prevBtn.disabled = i === 0;
      if (nextBtn) nextBtn.disabled = i === slides.length - 1;
      var b = goButtons[i];
      var row = b && b.parentNode;
      if (row && row.scrollWidth > row.clientWidth) {
        row.scrollTo({ left: b.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
      }
    };
    goButtons.forEach(function (b, i) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        goTo(i);
      });
    });
    if (prevBtn) prevBtn.addEventListener("click", function () { goTo(current - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goTo(current + 1); });
    track.addEventListener("keydown", function (e) {
      if (e.target !== track) return;
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(current + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goTo(current - 1); }
    });
    var showTick = false;
    track.addEventListener(
      "scroll",
      function () {
        if (showTick) return;
        showTick = true;
        requestAnimationFrame(function () {
          showTick = false;
          var mid = track.scrollLeft + track.clientWidth / 2;
          var best = 0;
          var gap = Infinity;
          slides.forEach(function (s, k) {
            var d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
            if (d < gap) { gap = d; best = k; }
          });
          if (best !== current) paintShow(best);
        });
      },
      { passive: true }
    );
    paintShow(0);
  }

  /* ---------- Thin bar at the top that fills as the page is read ---------- */
  var readbar = doc.createElement("div");
  readbar.className = "readbar";
  readbar.setAttribute("aria-hidden", "true");
  doc.body.appendChild(readbar);
  var readTick = false;
  var paintRead = function () {
    readTick = false;
    var max = root.scrollHeight - window.innerHeight;
    readbar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, (window.pageYOffset || root.scrollTop) / max) : 0) + ")";
  };
  window.addEventListener("scroll", function () { if (!readTick) { readTick = true; requestAnimationFrame(paintRead); } }, { passive: true });
  paintRead();

  /* ---------- Small helper: left / right swipe ---------- */
  function onSwipe(el, go) {
    var x0 = null;
    var y0 = 0;
    el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener(
      "touchend",
      function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        var dy = e.changedTouches[0].clientY - y0;
        x0 = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
      },
      { passive: true }
    );
  }

  /* ---------- Banner: real photos that change by themselves, by swipe, arrows or the bars ---------- */
  var bannerEl = doc.querySelector("[data-banner]");
  if (bannerEl) {
    var bSlides = [].slice.call(bannerEl.querySelectorAll(".banner__slide"));
    var bDots = [].slice.call(bannerEl.querySelectorAll("[data-banner-go]"));
    var bIndex = 0;
    var bTimer = null;
    var bHold = false;
    var bAway = false; // scrolled out of view: stop the timer and the slow zoom
    var B_TIME = 6500;
    var bPlay = function () {
      clearTimeout(bTimer);
      var still = bHold || bAway || reduceMotion || doc.hidden;
      bannerEl.classList.toggle("is-paused", still);
      if (!still) bTimer = setTimeout(function () { bShow(bIndex + 1); }, B_TIME);
    };
    var bShow = function (i) {
      bIndex = (i + bSlides.length) % bSlides.length;
      bSlides.forEach(function (s, k) {
        s.classList.toggle("is-entering", bStarted && k === bIndex); // only a slide that replaces another one slides in
        s.classList.toggle("is-on", k === bIndex);
        if (k === bIndex) s.removeAttribute("inert");
        else s.setAttribute("inert", "");
      });
      bDots.forEach(function (d, k) {
        if (k === bIndex) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
      // fetch the next photo before it is needed
      var nextImg = bSlides[(bIndex + 1) % bSlides.length].querySelector("img");
      if (nextImg) nextImg.loading = "eager";
      bPlay();
    };
    bannerEl.style.setProperty("--banner-time", B_TIME + "ms");
    bDots.forEach(function (d, k) { d.addEventListener("click", function () { bShow(k); }); });
    var bStarted = false; // the first slide is simply there
    bannerEl.querySelector("[data-banner-prev]").addEventListener("click", function () { bShow(bIndex - 1); });
    bannerEl.querySelector("[data-banner-next]").addEventListener("click", function () { bShow(bIndex + 1); });
    bannerEl.addEventListener("mouseenter", function () { bHold = true; bPlay(); });
    bannerEl.addEventListener("mouseleave", function () { bHold = false; bPlay(); });
    bannerEl.addEventListener("focusin", function () { bHold = true; bPlay(); });
    bannerEl.addEventListener("focusout", function () { bHold = false; bPlay(); });
    doc.addEventListener("visibilitychange", bPlay);
    onSwipe(bannerEl, function (dir) { bShow(bIndex + dir); });
    bShow(0);
    bStarted = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        bAway = !entries[0].isIntersecting;
        bPlay();
      }).observe(bannerEl);
    }
  }

  /* ---------- Technology dial: plays through the seven until someone takes over ---------- */
  var dial = doc.querySelector("[data-dial]");
  if (dial) {
    var dTabs = [].slice.call(dial.querySelectorAll('[role="tab"]'));
    var dPanels = [].slice.call(dial.querySelectorAll(".dial__panel"));
    var dBig = dial.querySelector("[data-dial-big]");
    var dN = dial.querySelector("[data-dial-n]");
    var dIndex = 0;
    var dTimer = null;
    var dAuto = !reduceMotion;
    var dSeen = false;
    var D_TIME = 4500;
    var dPlay = function () {
      clearTimeout(dTimer);
      var playing = dAuto && dSeen && !doc.hidden;
      var ring = dial.querySelector(".dial__bar i");
      var fresh = ring.cloneNode(true); // restarts the timer bar
      ring.parentNode.replaceChild(fresh, ring);
      dial.classList.toggle("is-playing", playing);
      if (playing) dTimer = setTimeout(function () { dShow(dIndex + 1); }, D_TIME);
    };
    var dShow = function (i, focus) {
      dIndex = (i + dTabs.length) % dTabs.length;
      dTabs.forEach(function (t, k) {
        var on = k === dIndex;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        dPanels[k].classList.toggle("is-on", on);
      });
      var big = dBig.cloneNode(false); // a new node replays the pop
      big.innerHTML = dTabs[dIndex].querySelector(".dial__icon").innerHTML;
      dBig.parentNode.replaceChild(big, dBig);
      dBig = big;
      dN.textContent = dIndex + 1;
      if (focus) dTabs[dIndex].focus();
      dPlay();
    };
    var dTake = function (i, focus) {
      dAuto = false;
      dShow(i, focus);
    };
    dial.style.setProperty("--dial-time", D_TIME + "ms");
    dTabs.forEach(function (t, k) {
      t.addEventListener("click", function () { dTake(k); });
      t.addEventListener("keydown", function (e) {
        var to = { ArrowRight: k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowUp: k - 1, Home: 0, End: dTabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        dTake(to, true);
      });
    });
    dial.querySelector("[data-dial-prev]").addEventListener("click", function () { dTake(dIndex - 1); });
    dial.querySelector("[data-dial-next]").addEventListener("click", function () { dTake(dIndex + 1); });
    onSwipe(dial.querySelector(".dial"), function (dir) { dTake(dIndex + dir); });
    doc.addEventListener("visibilitychange", dPlay);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          dSeen = entries[0].isIntersecting;
          dial.classList.toggle("is-seen", dSeen); // endless motion only runs while the dial is on screen
          dPlay();
        },
        { threshold: 0.35 }
      ).observe(dial.querySelector(".dial"));
    }
  }

  /* ---------- Marks are stamped in when they come into view; a tap stamps one again ---------- */
  [].forEach.call(doc.querySelectorAll("[data-marks]"), function (list) {
    var buttons = [].slice.call(list.querySelectorAll(".mark__in"));
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var was = b.getAttribute("aria-pressed") === "true";
        buttons.forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", was ? "false" : "true");
        var ic = b.querySelector(".mark__icon");
        ic.classList.remove("is-stamping");
        void ic.offsetWidth;
        ic.classList.add("is-stamping");
      });
    });
    if (!("IntersectionObserver" in window) || reduceMotion) {
      list.classList.add("is-in");
      return;
    }
    var seen = new IntersectionObserver(
      function (entries) {
        if (!entries[0].isIntersecting) return;
        list.classList.add("is-in");
        seen.disconnect();
      },
      { threshold: 0.25 }
    );
    seen.observe(list);
  });

  /* ---------- Figures count up once ---------- */
  var counters = [].slice.call(doc.querySelectorAll("[data-count]"));
  if (counters.length && "IntersectionObserver" in window && !reduceMotion) {
    var countIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          countIO.unobserve(en.target);
          var el = en.target;
          var end = +el.getAttribute("data-count");
          var suffix = el.getAttribute("data-suffix") || "";
          var t0 = null;
          var step = function (t) {
            if (t0 === null) t0 = t;
            var p = Math.min(1, (t - t0) / 1300);
            el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (c) { countIO.observe(c); });
  }

  /* ---------- Phone action bar: appears after the first screen, steps aside at the footer ---------- */
  var quickbar = doc.querySelector("[data-quickbar]");
  if (quickbar) {
    var barTick = false;
    var paintBar = function () {
      barTick = false;
      var y = window.pageYOffset || root.scrollTop;
      var nearEnd = window.innerHeight + y > root.scrollHeight - 360;
      quickbar.classList.toggle("is-on", y > 520 && !nearEnd);
    };
    window.addEventListener(
      "scroll",
      function () {
        if (!barTick) {
          barTick = true;
          requestAnimationFrame(paintBar);
        }
      },
      { passive: true }
    );
    paintBar();
  }

  /* ---------- Hero photos lean slightly towards the pointer ---------- */
  var tilt = doc.querySelector("[data-tilt]");
  if (tilt && !reduceMotion && window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var zone = tilt.parentNode;
    var tiltFrame = 0;
    zone.addEventListener("pointermove", function (e) {
      var r = tilt.getBoundingClientRect();
      var x = Math.max(-1.5, Math.min(1.5, ((e.clientX - r.left) / r.width - 0.5) * 2));
      var y = Math.max(-1.5, Math.min(1.5, ((e.clientY - r.top) / r.height - 0.5) * 2));
      cancelAnimationFrame(tiltFrame);
      tiltFrame = requestAnimationFrame(function () {
        tilt.style.setProperty("--px", x.toFixed(3));
        tilt.style.setProperty("--py", y.toFixed(3));
      });
    });
    zone.addEventListener("pointerleave", function () {
      cancelAnimationFrame(tiltFrame);
      tilt.style.setProperty("--px", "0");
      tilt.style.setProperty("--py", "0");
    });
  }

  /* ---------- Hero: a plywood cross-section pressed flat from both faces ---------- */
  var ply = doc.querySelector("[data-ply]");
  if (ply) initPly(ply);

  function initPly(host) {
    var NS = "http://www.w3.org/2000/svg";
    var stage = host.querySelector(".ply__stage");
    var svg = host.querySelector(".ply__svg");
    var caption = host.querySelector("[data-ply-caption]");
    var range = host.querySelector("[data-ply-range]");
    var LAYERS = 9;
    var STEP = 16;
    var COLORS = ["#efd9b3", "#c59d69", "#e6caa0", "#bf9560", "#e9cfa6", "#bf9560", "#e6caa0", "#c59d69", "#efd9b3"];
    var TEXT = {
      before: "<b>Before calibration</b> <span>Thickness varies across the sheet</span>",
      after: "<b>After TrueCal</b> <span>One uniform thickness, on both faces</span>",
    };

    var W = 0, H = 0, sheetH = 0, mid = 0, n = 0;
    var flatY = [];
    var offsets = [];
    var layerEls = [];
    var arrowXs = [];
    var arrowEls = [];
    var raf = 0;
    var startedAt = 0;
    var amount = 1; // 0 = uneven sheet, 1 = calibrated

    function el(name, attrs) {
      var node = doc.createElementNS(NS, name);
      for (var k in attrs) node.setAttribute(k, attrs[k]);
      return node;
    }
    function rng(seed) {
      return function () {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };
    }
    function noise(seed, amp) {
      var r = rng(seed);
      var a = [], f = [], p = [];
      for (var i = 0; i < 3; i++) {
        a.push((amp * (0.55 + r() * 0.45)) / (i + 1));
        f.push((0.0045 + r() * 0.0055) * (1 + i * 0.95));
        p.push(r() * 6.2832);
      }
      return function (x) {
        return a[0] * Math.sin(x * f[0] + p[0]) + a[1] * Math.sin(x * f[1] + p[1]) + a[2] * Math.sin(x * f[2] + p[2]);
      };
    }
    function ease(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    function clamp01(v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    }

    function build() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (!W || !H) return;
      sheetH = Math.max(72, Math.min(H * 0.4, 124));
      mid = H / 2;
      n = Math.ceil(W / STEP) + 3;
      var layerH = sheetH / LAYERS;
      flatY = [];
      offsets = [];
      for (var i = 0; i <= LAYERS; i++) {
        flatY.push(mid - sheetH / 2 + i * layerH);
        var face = i === 0 || i === LAYERS;
        var fn = noise(97 + i * 131, face ? sheetH * 0.085 : layerH * 0.4);
        var bulge = i === 0 ? -sheetH * 0.1 : i === LAYERS ? sheetH * 0.1 : 0;
        var arr = new Float32Array(n);
        for (var k = 0; k < n; k++) arr[k] = fn((k - 1) * STEP) + bulge;
        offsets.push(arr);
      }
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      var defs = el("defs", {});
      var grad = el("linearGradient", { id: "ply-shade", x1: "0", y1: "0", x2: "0", y2: "1" });
      grad.appendChild(el("stop", { offset: "0", "stop-color": "#000", "stop-opacity": "0.42" }));
      grad.appendChild(el("stop", { offset: "1", "stop-color": "#000", "stop-opacity": "0" }));
      defs.appendChild(grad);
      svg.appendChild(defs);
      svg.appendChild(el("rect", { class: "ply__shade", x: 0, y: flatY[LAYERS] - 2, width: W, height: 30, fill: "url(#ply-shade)" }));
      layerEls = [];
      for (var j = 0; j < LAYERS; j++) {
        var path = el("path", { fill: COLORS[j], stroke: "#553620", "stroke-width": "1.2", "stroke-linejoin": "round" });
        svg.appendChild(path);
        layerEls.push(path);
      }
      // the two target planes the sheet is calibrated to
      [0, LAYERS].forEach(function (idx) {
        svg.appendChild(el("line", { x1: 0, x2: W, y1: flatY[idx], y2: flatY[idx], stroke: "currentColor", "stroke-width": "1.5", "stroke-dasharray": "2 7", opacity: "0.55" }));
      });
      arrowXs = W < 640 ? [0.5] : W < 1100 ? [0.24, 0.76] : [0.16, 0.5, 0.84];
      arrowEls = [];
      arrowXs.forEach(function () {
        var down = el("path", { d: "M0 0L-19 -22H-7.5V-52H7.5V-22H19Z", fill: "#d8040e" });
        var up = el("path", { d: "M0 0L-19 22H-7.5V52H7.5V22H19Z", fill: "#d8040e" });
        svg.appendChild(down);
        svg.appendChild(up);
        arrowEls.push([down, up]);
      });
    }

    function surface(idx, x, t) {
      var k = Math.max(0, Math.min(n - 1, Math.round(x / STEP) + 1));
      return flatY[idx] + offsets[idx][k] * (1 - t);
    }

    function draw(t, gap) {
      var inv = 1 - t;
      for (var i = 0; i < LAYERS; i++) {
        var top = offsets[i], bot = offsets[i + 1], ty = flatY[i], by = flatY[i + 1];
        var d = "M" + -STEP + " " + (ty + top[0] * inv).toFixed(1);
        for (var k = 1; k < n; k++) d += "L" + (k - 1) * STEP + " " + (ty + top[k] * inv).toFixed(1);
        for (var m = n - 1; m >= 0; m--) d += "L" + (m - 1) * STEP + " " + (by + bot[m] * inv).toFixed(1);
        layerEls[i].setAttribute("d", d + "Z");
      }
      arrowEls.forEach(function (pair, a) {
        var x = arrowXs[a] * W;
        pair[0].setAttribute("transform", "translate(" + x.toFixed(1) + " " + (surface(0, x, t) - gap).toFixed(1) + ")");
        pair[1].setAttribute("transform", "translate(" + x.toFixed(1) + " " + (surface(LAYERS, x, t) + gap).toFixed(1) + ")");
      });
    }

    // One number drives everything: the presses close in first, then flatten the sheet.
    function render(v) {
      amount = clamp01(v);
      if (!W) return;
      var approach = ease(clamp01(amount / 0.3));
      var press = ease(clamp01((amount - 0.22) / 0.72));
      var release = clamp01((amount - 0.94) / 0.06);
      draw(press, 64 - 61 * approach + 9 * release);
      var state = amount > 0.62 ? "after" : "before";
      if (caption && caption.getAttribute("data-state") !== state) {
        caption.setAttribute("data-state", state);
        caption.innerHTML = TEXT[state];
      }
      if (range) {
        var pct = Math.round(amount * 100);
        if (doc.activeElement !== range || raf) range.value = pct;
        range.style.setProperty("--fill", pct + "%");
        range.setAttribute("aria-valuetext", pct < 5 ? "Uneven sheet" : pct > 95 ? "Calibrated on both faces" : pct + "% pressed");
      }
    }

    function frame(now) {
      var ms = now - startedAt;
      render(clamp01((ms - 500) / 2300));
      if (ms < 2850) raf = requestAnimationFrame(frame);
      else raf = 0;
    }

    function play() {
      cancelAnimationFrame(raf);
      build();
      if (!W) return;
      render(0);
      svg.style.transition = "none";
      svg.style.clipPath = "inset(-40% 100% -40% 0)";
      void svg.getBoundingClientRect();
      svg.style.transition = "clip-path 0.9s cubic-bezier(0.2,0.7,0.2,1)";
      svg.style.clipPath = "inset(-40% 0 -40% 0)";
      startedAt = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function settle(v) {
      cancelAnimationFrame(raf);
      raf = 0;
      build();
      if (!W) return;
      svg.style.transition = "none";
      svg.style.clipPath = "none";
      render(v);
    }

    function start() {
      if (reduceMotion) settle(1);
      else play();
    }
    // If the browser pre-rendered this page in the background, wait until it is actually shown.
    if (doc.prerendering) doc.addEventListener("prerenderingchange", start, { once: true });
    else start();

    if (range) {
      var take = function () {
        cancelAnimationFrame(raf);
        raf = 0;
        svg.style.transition = "none";
        svg.style.clipPath = "none";
        render(range.value / 100);
      };
      range.addEventListener("input", take);
      range.addEventListener("pointerdown", function () {
        cancelAnimationFrame(raf);
        raf = 0;
      });
    }

    var resizeTimer = 0;
    var lastW = stage.clientWidth;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (stage.clientWidth !== lastW) {
          lastW = stage.clientWidth;
          settle(amount);
        }
      }, 160);
    });
  }
})();
