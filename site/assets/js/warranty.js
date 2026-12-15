/* Duratim — warranty check, QR scanning and warranty registration. Needs forms.js. */
(function () {
  "use strict";

  var doc = document;
  var cfg = window.DURATIM || {};
  var F = window.DTForms;
  var form = doc.getElementById("warranty-form");
  if (!form || !F) return;

  var esc = F.esc;
  var input = doc.getElementById("w-code");
  var codeErr = doc.getElementById("w-code-err");
  var result = doc.getElementById("warranty-result");
  var checkBtn = form.querySelector('[type="submit"]');
  var preview = !cfg.warrantyEndpoint;
  var SAMPLE = window.DURATIM_SAMPLE_WARRANTIES || [];
  var PRODUCTS = cfg.products || {};
  var STORE = "duratim.preview.registrations";

  var ICON = {
    ok: F.TICK,
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 4.6 3.2 7.7 8 9 4.8-1.3 8-4.4 8-9V6z"/><path d="M12 8v5M12 16.2v.3"/></svg>',
    bad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m8.5 8.5 7 7M15.5 8.5l-7 7"/></svg>',
  };

  /* ---------- Code handling ---------- */
  // Accepts a typed code, or the full link stored in the QR code (…/warranty.html?code=XXXX).
  function clean(raw) {
    var s = String(raw || "").trim();
    if (/^https?:\/\//i.test(s)) {
      try {
        var u = new URL(s);
        s = u.searchParams.get("code") || u.pathname.split("/").filter(Boolean).pop() || "";
      } catch (e) {}
    }
    return s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  }
  function pretty(code) {
    return code.length === 12 ? code.replace(/(.{4})(.{4})(.{4})/, "$1-$2-$3") : code;
  }
  function showCodeError(message) {
    codeErr.textContent = message;
    codeErr.hidden = !message;
    input.closest(".field").classList.toggle("field--error", !!message);
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  /* ---------- Data ---------- */
  function saved() {
    try {
      return JSON.parse(localStorage.getItem(STORE) || "{}");
    } catch (e) {
      return {};
    }
  }
  function lookup(code) {
    if (!preview) {
      var url = cfg.warrantyEndpoint + (cfg.warrantyEndpoint.indexOf("?") > -1 ? "&" : "?") + "code=" + encodeURIComponent(code);
      return fetch(url, { headers: { Accept: "application/json" } }).then(function (res) {
        if (res.status === 404) return { found: false };
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      });
    }
    return new Promise(function (resolve) {
      setTimeout(function () {
        var rec = null;
        SAMPLE.forEach(function (r) {
          if (clean(r.code) === code) rec = r;
        });
        if (!rec) return resolve({ found: false });
        var out = JSON.parse(JSON.stringify(rec));
        out.found = true;
        var local = saved()[code];
        if (local) {
          out.status = "registered";
          out.registration = local;
        }
        resolve(out);
      }, 420);
    });
  }
  function register(code, data) {
    if (!preview) {
      data.code = code;
      data.source = "website-warranty";
      return F.postJSON(cfg.warrantyEndpoint, data);
    }
    return new Promise(function (resolve) {
      setTimeout(function () {
        var reg = { name: data.name, city: data.city, dealer: data.dealer, purchaseDate: data.purchaseDate, registeredOn: new Date().toISOString().slice(0, 10) };
        try {
          var all = saved();
          all[code] = reg;
          localStorage.setItem(STORE, JSON.stringify(all));
        } catch (e) {}
        resolve({ ok: true, registration: reg });
      }, 600);
    });
  }

  /* ---------- Formatting ---------- */
  function day(iso) {
    var d = new Date(String(iso).length <= 7 ? iso + "-01T00:00:00" : String(iso).slice(0, 10) + "T00:00:00");
    if (isNaN(d)) return String(iso || "");
    var opts = String(iso).length <= 7 ? { month: "long", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" };
    return d.toLocaleDateString("en-IN", opts);
  }
  function coveredUntil(product, purchaseDate) {
    if (!product || !product.warrantyYears) return { text: "Lifetime", ended: false };
    var d = new Date(String(purchaseDate).slice(0, 10) + "T00:00:00");
    if (isNaN(d)) return { text: product.warranty, ended: false };
    d.setFullYear(d.getFullYear() + product.warrantyYears);
    return { text: d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), ended: d < new Date() };
  }
  // Only initials are shown, so a warranty code never reveals who owns the sheet.
  function initials(name) {
    return String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .map(function (w) {
        return w.charAt(0).toUpperCase() + "•••";
      })
      .join(" ");
  }
  function row(label, value) {
    return value ? "<div><dt>" + esc(label) + "</dt><dd>" + value + "</dd></div>" : "";
  }
  function productRows(rec, product) {
    var name = product ? '<a href="' + esc(product.url) + '" class="link">' + esc(product.name) + "</a>" : esc(rec.product || "");
    return (
      row("Product", name) +
      row("Grade", product ? esc(product.grade) : "") +
      row("Warranty", product ? esc(product.warranty) : "") +
      row("Money-back guarantee", product && product.moneyBack ? esc(product.moneyBack) : "") +
      row("Batch", esc(rec.batch || "")) +
      row("Manufactured", rec.manufactured ? esc(day(rec.manufactured)) : "")
    );
  }
  function verdict(kind, title, sub, body) {
    return (
      '<div class="verdict verdict--' + kind + '" tabindex="-1"><div class="verdict__head">' + ICON[kind] +
      '<div><h3 class="verdict__title">' + title + '</h3><p class="verdict__sub">' + sub + "</p></div></div>" + (body || "") + "</div>"
    );
  }

  /* ---------- Rendering ---------- */
  function render(rec, code) {
    if (!rec || !rec.found) {
      result.innerHTML = verdict(
        "bad",
        "We couldn’t find that code",
        "<b>" + esc(pretty(code)) + "</b> doesn’t match a Duratim warranty. Check each character against the code on your sheet and try again. If it still doesn’t match, " +
          '<a class="link" href="contact.html#enquiry">send us an enquiry</a> with a photo of the code.'
      );
      return focusResult();
    }
    var product = PRODUCTS[rec.product];
    var reg = rec.registration;
    if (rec.status === "registered" && reg) {
      var until = coveredUntil(product, reg.purchaseDate);
      result.innerHTML = verdict(
        until.ended ? "open" : "ok",
        until.ended ? "Warranty period has ended" : "Warranty active",
        "Code <b>" + esc(pretty(code)) + "</b> is a genuine Duratim sheet with a registered warranty.",
        "<dl>" + productRows(rec, product) +
          row("Purchased on", esc(day(reg.purchaseDate))) +
          row("Covered until", esc(until.text)) +
          row("Dealer", esc(reg.dealer || "")) +
          row("Registered to", esc(initials(reg.name)) + (reg.city ? ", " + esc(reg.city) : "")) +
          "</dl>"
      );
      return focusResult();
    }
    result.innerHTML =
      verdict(
        "open",
        "Genuine Duratim sheet",
        "Code <b>" + esc(pretty(code)) + "</b> is genuine. Its warranty hasn’t been registered yet.",
        "<dl>" + productRows(rec, product) + "</dl>" + registerForm(product)
      );
    wireRegister(rec, code, product);
    focusResult();
  }

  function registerForm(product) {
    var today = new Date().toISOString().slice(0, 10);
    function field(id, label, attrs, optional, wide) {
      return (
        '<div class="field' + (wide ? " field--wide" : "") + '"><label for="r-' + id + '">' + label + (optional ? ' <span class="opt">(optional)</span>' : "") +
        '</label><input class="input" id="r-' + id + '" name="' + id + '" ' + attrs + (optional ? "" : " required") +
        ' aria-describedby="r-' + id + '-err"><p class="field__error" id="r-' + id + '-err" hidden></p></div>'
      );
    }
    return (
      '<div class="register"><h3 class="h-sub">Register this warranty</h3><p>Takes about a minute. Use the details on your purchase invoice.</p>' +
      '<form class="form" id="register-form" novalidate><div class="form__grid">' +
      field("name", "Your name", 'autocomplete="name" data-label="your name"') +
      field("phone", "Phone number", 'type="tel" inputmode="tel" autocomplete="tel" data-label="your phone number"') +
      field("email", "Email", 'type="email" autocomplete="email" data-label="your email"', true) +
      field("city", "City", 'autocomplete="address-level2" data-label="your city"') +
      field("dealer", "Dealer or shop name", 'data-label="the dealer or shop you bought from"') +
      field("purchaseDate", "Purchase date", 'type="date" max="' + today + '" data-label="the purchase date"') +
      field("invoice", "Invoice number", 'autocomplete="off" data-label="the invoice number"', true, true) +
      '</div><p class="hp" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>' +
      '<p class="notice notice--error" id="register-error" hidden></p>' +
      '<div class="form__foot"><button class="btn btn--primary" type="submit">Register warranty</button>' +
      "<p>By registering you agree that Duratim may contact you about this warranty.</p></div></form></div>"
    );
  }

  function wireRegister(rec, code, product) {
    var rform = doc.getElementById("register-form");
    var errBox = doc.getElementById("register-error");
    var btn = rform.querySelector('[type="submit"]');
    F.watch(rform);
    rform.addEventListener("submit", function (e) {
      e.preventDefault();
      errBox.hidden = true;
      if (rform.elements.website.value) return;
      if (!F.validate(rform)) return;
      var data = F.read(rform);
      F.busy(btn, true, "Registering");
      register(code, data)
        .then(function (res) {
          var reg = (res && res.registration) || { name: data.name, city: data.city, dealer: data.dealer, purchaseDate: data.purchaseDate };
          var until = coveredUntil(product, reg.purchaseDate);
          result.innerHTML = verdict(
            "ok",
            "Warranty registered",
            "Code <b>" + esc(pretty(code)) + "</b> is now registered. Keep your purchase invoice safe with this code." +
              (preview ? " <span class=\"mute\">Preview mode: saved on this device only.</span>" : ""),
            "<dl>" + productRows(rec, product) +
              row("Purchased on", esc(day(reg.purchaseDate))) +
              row("Covered until", esc(until.text)) +
              row("Dealer", esc(reg.dealer || "")) +
              row("Registered to", esc(data.name) + (reg.city ? ", " + esc(reg.city) : "")) +
              "</dl>"
          );
          focusResult();
        })
        .catch(function () {
          F.busy(btn, false);
          errBox.innerHTML = "<span><b>The warranty wasn’t registered.</b> Check your internet connection and try again.</span>";
          errBox.hidden = false;
        });
    });
  }

  function focusResult() {
    var box = result.firstElementChild;
    if (!box) return;
    box.focus({ preventScroll: true });
    var top = box.getBoundingClientRect().top;
    if (top < 80 || top > window.innerHeight * 0.6) box.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  /* ---------- Check ---------- */
  function check(raw) {
    var code = clean(raw != null ? raw : input.value);
    if (!code) {
      showCodeError("Enter the warranty code printed with your QR code.");
      input.focus();
      return;
    }
    if (code.length < 6) {
      showCodeError("That code is too short. Enter every character printed with your QR code.");
      input.focus();
      return;
    }
    showCodeError("");
    input.value = pretty(code);
    F.busy(checkBtn, true, "Checking");
    try {
      history.replaceState(null, "", location.pathname + "?code=" + encodeURIComponent(pretty(code)));
    } catch (e) {}
    lookup(code)
      .then(function (rec) {
        F.busy(checkBtn, false);
        render(rec, code);
      })
      .catch(function () {
        F.busy(checkBtn, false);
        result.innerHTML = verdict("bad", "We couldn’t check the code", "The warranty service didn’t respond. Check your internet connection and try again in a moment.");
        focusResult();
      });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    check();
  });
  [].forEach.call(doc.querySelectorAll("[data-sample-code]"), function (btn) {
    btn.addEventListener("click", function () {
      check(btn.getAttribute("data-sample-code"));
    });
  });

  /* ---------- QR scanner ---------- */
  var startBtn = doc.getElementById("scan-start");
  var stopBtn = doc.getElementById("scan-stop");
  var scanner = doc.getElementById("scanner");
  var scanError = doc.getElementById("scan-error");
  var scanStatus = doc.getElementById("scan-status");
  var video = scanner ? scanner.querySelector("video") : null;
  var stream = null;
  var timer = 0;
  var canvas = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (window.jsQR) return resolve();
      var s = doc.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      doc.head.appendChild(s);
    });
  }
  function scanFail(message) {
    stopScan();
    scanError.innerHTML = "<span>" + message + "</span>";
    scanError.hidden = false;
  }
  function stopScan() {
    clearTimeout(timer);
    timer = 0;
    if (stream) {
      stream.getTracks().forEach(function (t) {
        t.stop();
      });
      stream = null;
    }
    if (video) video.srcObject = null;
    if (scanner) scanner.hidden = true;
    if (startBtn) startBtn.hidden = false;
  }
  function found(text) {
    var code = clean(text);
    if (code.length < 6) {
      scanStatus.textContent = "That QR code isn’t a Duratim warranty code. Try the one on your sheet.";
      return false;
    }
    stopScan();
    check(code);
    return true;
  }
  function startScan() {
    scanError.hidden = true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return scanFail("<b>This browser can’t open the camera.</b> Type the code in the box above instead.");
    }
    startBtn.hidden = true;
    scanner.hidden = false;
    scanStatus.textContent = "Starting the camera";
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      .then(function (s) {
        stream = s;
        video.srcObject = s;
        return video.play();
      })
      .then(function () {
        var native = null;
        var ready = Promise.resolve();
        if ("BarcodeDetector" in window) {
          ready = window.BarcodeDetector.getSupportedFormats()
            .then(function (formats) {
              if (formats.indexOf("qr_code") > -1) native = new window.BarcodeDetector({ formats: ["qr_code"] });
            })
            .catch(function () {});
        }
        return ready.then(function () {
          if (native) return native;
          return loadScript(scanner.getAttribute("data-decoder")).then(function () {
            return null;
          });
        });
      })
      .then(function (native) {
        scanStatus.textContent = "Point the camera at the QR code";
        var tick = function () {
          if (!stream) return;
          var next = function () {
            if (stream) timer = setTimeout(tick, 140);
          };
          if (video.readyState < 2 || !video.videoWidth) return next();
          if (native) {
            native
              .detect(video)
              .then(function (codes) {
                if (!(codes.length && found(codes[0].rawValue))) next();
              })
              .catch(next);
            return;
          }
          canvas = canvas || doc.createElement("canvas");
          var scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
          canvas.width = Math.round(video.videoWidth * scale);
          canvas.height = Math.round(video.videoHeight * scale);
          var ctx = canvas.getContext("2d", { willReadFrequently: true });
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          var img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          var hit = window.jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
          if (!(hit && hit.data && found(hit.data))) next();
        };
        tick();
      })
      .catch(function (err) {
        var name = err && err.name;
        if (name === "NotAllowedError" || name === "SecurityError") {
          scanFail("<b>Camera access is blocked.</b> Allow the camera for this site in your browser settings, or type the code in the box above.");
        } else if (name === "NotFoundError" || name === "OverconstrainedError") {
          scanFail("<b>No camera was found on this device.</b> Type the code in the box above instead.");
        } else {
          scanFail("<b>The camera couldn’t start.</b> Close other apps using it and try again, or type the code in the box above.");
        }
      });
  }
  if (startBtn && scanner && video) {
    startBtn.addEventListener("click", startScan);
    stopBtn.addEventListener("click", stopScan);
    window.addEventListener("pagehide", stopScan);
    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden && stream) stopScan();
    });
  }

  /* ---------- Arriving from a scanned QR link: warranty.html?code=… ---------- */
  try {
    var fromLink = new URLSearchParams(location.search).get("code");
    if (fromLink) check(fromLink);
  } catch (e) {}
})();
