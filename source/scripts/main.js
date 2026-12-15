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
