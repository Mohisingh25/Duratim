/* Duratim image manager. Runs only in the admin's browser: it cuts each new photo to the size
   its place needs and commits the files to the GitHub repository with the admin's own token.
   Nothing here is used by the public pages. */
(function () {
  "use strict";
  var cfg = window.DT_ADMIN;
  var doc = document;
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var API = "https://api.github.com/repos/" + cfg.owner + "/" + cfg.repo;
  var PHOTOS = "site/assets/img/photos/";
  var TOKEN_KEY = "duratim.admin.token";
  var token = "";
  var images = cfg.images; // current catalogue; refreshed from GitHub once connected
  var changes = {}; // key -> { bitmap, fx, fy }  (a new picture)  and/or  { alt }
  var canWebp = false;

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function slotOf(key) { return cfg.slots.filter(function (s) { return s.key === key; })[0]; }
  function say(text, kind) {
    var el = $("#log");
    el.textContent = text;
    el.className = "log" + (kind ? " log--" + kind : "");
    el.hidden = !text;
  }
  function toBlob(canvas, type, q) { return new Promise(function (res) { canvas.toBlob(res, type, q); }); }
  function toBase64(blob) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(String(r.result).split(",")[1]); };
      r.onerror = rej;
      r.readAsDataURL(blob);
    });
  }
  function gh(path, opt) {
    opt = opt || {};
    return fetch(API + path, {
      method: opt.method || "GET",
      headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      body: opt.body ? JSON.stringify(opt.body) : undefined,
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (r.ok) return data;
        var e = new Error(data.message || "GitHub answered " + r.status);
        e.status = r.status;
        throw e;
      });
    });
  }
  function decodeContent(b64) {
    var bin = atob(b64.replace(/\s/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  /* ---------- cutting a photo to its place ---------- */
  function cropOf(c, slot) {
    var a = slot.aspect[0] / slot.aspect[1];
    var w = c.bitmap.width, h = c.bitmap.height;
    var cw = w / h > a ? h * a : w;
    var ch = w / h > a ? h : w / a;
    return { x: (w - cw) * c.fx, y: (h - ch) * c.fy, w: cw, h: ch };
  }
  function draw(c, slot, tw) {
    var r = cropOf(c, slot);
    var th = Math.round((tw * slot.aspect[1]) / slot.aspect[0]);
    // shrink in two steps when the photo is much larger than needed: keeps fine detail clean
    var src = c.bitmap, sx = r.x, sy = r.y, sw = r.w, sh = r.h;
    if (sw > tw * 2.5) {
      var mid = doc.createElement("canvas");
      mid.width = tw * 2; mid.height = th * 2;
      var m = mid.getContext("2d");
      m.imageSmoothingQuality = "high";
      m.drawImage(src, sx, sy, sw, sh, 0, 0, mid.width, mid.height);
      src = mid; sx = 0; sy = 0; sw = mid.width; sh = mid.height;
    }
    var canvas = doc.createElement("canvas");
    canvas.width = tw; canvas.height = th;
    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(src, sx, sy, sw, sh, 0, 0, tw, th);
    return canvas;
  }
  /** The widths to make: the slot's sizes that the photo is large enough for. Never enlarges. */
  function widthsFor(c, slot) {
    if (slot.fixed) return [slot.fixed[0]];
    var cw = Math.floor(cropOf(c, slot).w);
    var list = slot.widths.filter(function (w) { return w <= cw; });
    if (!list.length) return [cw];
    var top = slot.widths[slot.widths.length - 1];
    if (cw < top && cw - list[list.length - 1] > 150) list.push(cw);
    return list;
  }
  function filesFor(key) {
    var slot = slotOf(key), c = changes[key];
    var widths = widthsFor(c, slot);
    if (slot.fixed) {
      return toBlob(draw(c, slot, slot.fixed[0]), "image/jpeg", 0.86).then(function (b) { return { files: [{ path: slot.file, blob: b }] }; });
    }
    var jpgW = widths.filter(function (w) { return w <= 1100; }).pop() || widths[0];
    var jobs = [];
    widths.forEach(function (w) {
      var canvas = draw(c, slot, w);
      if (canWebp) jobs.push(toBlob(canvas, "image/webp", 0.82).then(function (b) { return { path: PHOTOS + key + "-" + w + ".webp", blob: b }; }));
      if (!canWebp || w === jpgW) jobs.push(toBlob(canvas, "image/jpeg", 0.84).then(function (b) { return { path: PHOTOS + key + "-" + w + ".jpg", blob: b }; }));
    });
    var top = widths[widths.length - 1];
    return Promise.all(jobs).then(function (files) {
      return { files: files, entry: { w: top, h: Math.round((top * slot.aspect[1]) / slot.aspect[0]), widths: widths, jpg: jpgW, formats: [canWebp ? "webp" : "jpg"] } };
    });
  }

  /* ---------- the cards ---------- */
  function thumb(key) {
    var slot = slotOf(key);
    if (slot.fixed) return cfg.site + slot.file.replace(/^site\//, "");
    return cfg.site + "assets/img/photos/" + key + "-" + images[key].jpg + ".jpg";
  }
  function card(slot) {
    var el = doc.createElement("article");
    el.className = "slot";
    el.setAttribute("data-key", slot.key);
    var size = slot.recommend[0] + " × " + slot.recommend[1] + " px";
    el.innerHTML =
      '<div class="slot__view" style="aspect-ratio:' + slot.aspect[0] + "/" + slot.aspect[1] + '"><img alt="" loading="lazy" src="' + esc(thumb(slot.key)) + '"></div>' +
      '<div class="slot__body"><h3>' + esc(slot.label) + "</h3>" +
      '<p class="slot__size"><b>' + size + "</b><span>" + (slot.fixed ? "exactly this shape" : "or larger, in the same shape") + "</span></p>" +
      '<p class="slot__where">' + esc(slot.where) + "</p>" +
      (slot.alt ? '<label class="slot__alt">What the photo shows <span>(read out to blind visitors, and used by Google)</span><input type="text" data-alt maxlength="160" value="' + esc(images[slot.key].alt || "") + '"></label>' : "") +
      '<div class="slot__actions"><label class="btn"><input type="file" accept="image/jpeg,image/png,image/webp" data-file>Choose image</label>' +
      '<button type="button" class="plain" data-undo hidden>Undo</button></div>' +
      '<p class="slot__note" data-note role="status"></p></div>';
    return el;
  }
  function renderGroups() {
    var root = $("#groups");
    root.innerHTML = "";
    var groups = [];
    cfg.slots.forEach(function (s) { if (groups.indexOf(s.group) < 0) groups.push(s.group); });
    groups.forEach(function (g) {
      var sec = doc.createElement("section");
      sec.className = "group";
      sec.innerHTML = "<h3 class=\"group__title\">" + esc(g) + "</h3><div class=\"grid\"></div>";
      cfg.slots.filter(function (s) { return s.group === g; }).forEach(function (s) { $(".grid", sec).appendChild(card(s)); });
      root.appendChild(sec);
    });
  }
  function preview(key) {
    var slot = slotOf(key), c = changes[key];
    var view = $('[data-key="' + key + '"] .slot__view');
    var canvas = draw(c, slot, Math.min(640, Math.floor(cropOf(c, slot).w)));
    canvas.className = "slot__canvas";
    view.innerHTML = "";
    view.appendChild(canvas);
    view.classList.add("is-new");
    // drag to choose what stays in the frame
    var start = null;
    canvas.addEventListener("pointerdown", function (e) { start = { x: e.clientX, y: e.clientY, fx: c.fx, fy: c.fy }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", function (e) {
      if (!start) return;
      var r = cropOf(c, slot), box = canvas.getBoundingClientRect();
      var spareX = c.bitmap.width - r.w, spareY = c.bitmap.height - r.h;
      if (spareX > 1) c.fx = Math.min(1, Math.max(0, start.fx - ((e.clientX - start.x) / box.width) * (r.w / spareX)));
      if (spareY > 1) c.fy = Math.min(1, Math.max(0, start.fy - ((e.clientY - start.y) / box.height) * (r.h / spareY)));
      var again = draw(c, slot, canvas.width);
      canvas.getContext("2d").drawImage(again, 0, 0);
    });
    canvas.addEventListener("pointerup", function () { start = null; });
  }
  function choose(key, file) {
    var slot = slotOf(key);
    var note = $('[data-key="' + key + '"] [data-note]');
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { note.textContent = "Use a JPG, PNG or WebP image."; note.className = "slot__note is-bad"; return; }
    createImageBitmap(file, { imageOrientation: "from-image" }).then(function (bitmap) {
      changes[key] = Object.assign(changes[key] || {}, { bitmap: bitmap, fx: 0.5, fy: 0.5 });
      preview(key);
      var cw = Math.floor(cropOf(changes[key], slot).w), need = slot.recommend[0];
      var small = cw < need * 0.9;
      note.textContent = "Your image: " + bitmap.width + " × " + bitmap.height + " px. " +
        (small ? "It is smaller than " + need + " × " + slot.recommend[1] + ", so it may look soft on large screens." : "Large enough.") +
        (Math.abs(bitmap.width / bitmap.height - slot.aspect[0] / slot.aspect[1]) > 0.02 ? " Drag the preview to choose what stays in the frame." : "");
      note.className = "slot__note" + (small ? " is-warn" : " is-ok");
      $('[data-key="' + key + '"] [data-undo]').hidden = false;
      bar();
    }).catch(function () { note.textContent = "This file could not be opened as an image."; note.className = "slot__note is-bad"; });
  }
  function undo(key) {
    delete changes[key];
    var el = $('[data-key="' + key + '"]');
    el.parentNode.replaceChild(card(slotOf(key)), el);
    bar();
  }
  function changedKeys() {
    return Object.keys(changes).filter(function (k) { return changes[k].bitmap || (changes[k].alt !== undefined && changes[k].alt !== (images[k].alt || "")); });
  }
  function bar() {
    var n = changedKeys().length;
    $("#bar").hidden = !n;
    $("#bar-text").textContent = n + (n === 1 ? " change" : " changes") + " ready" + (token ? "" : ". Connect to GitHub to publish.");
    $("#publish").disabled = !token;
  }

  /* ---------- GitHub ---------- */
  function connect(t, remember) {
    token = t.trim();
    say("Checking the token…");
    return gh("").then(function (repo) {
      if (!repo.permissions || !repo.permissions.push) throw new Error("This token can read the repository but not change it. Give it “Contents: Read and write”.");
      return gh("/contents/source/images.json?ref=" + cfg.branch);
    }).then(function (file) {
      images = JSON.parse(decodeContent(file.content));
      try {
        sessionStorage.setItem(TOKEN_KEY, token);
        if (remember) localStorage.setItem(TOKEN_KEY, token); else localStorage.removeItem(TOKEN_KEY);
      } catch (e) {}
      doc.body.classList.add("is-connected");
      $("#conn-status").textContent = "Connected to " + cfg.owner + "/" + cfg.repo + ".";
      say("");
      if (!changedKeys().length) renderGroups();
      bar();
    }).catch(function (e) {
      token = "";
      doc.body.classList.remove("is-connected");
      say(e.status === 401 ? "GitHub did not accept this token. Check that you copied all of it and that it has not expired." : e.status === 404 ? "This token cannot see the " + cfg.repo + " repository. Give it access to that repository." : e.message, "bad");
      bar();
    });
  }
  function disconnect() {
    token = "";
    try { sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY); } catch (e) {}
    doc.body.classList.remove("is-connected");
    $("#conn-status").textContent = "";
    $("#token").value = "";
    bar();
  }
  function publish() {
    var keys = changedKeys();
    if (!keys.length || !token) return;
    var btn = $("#publish");
    btn.disabled = true;
    say("Preparing " + keys.length + (keys.length === 1 ? " image…" : " images…"));
    var head, tree = [], fresh;
    Promise.all([gh("/git/ref/heads/" + cfg.branch), gh("/contents/" + PHOTOS.replace(/\/$/, "") + "?ref=" + cfg.branch), gh("/contents/source/images.json?ref=" + cfg.branch)])
      .then(function (r) {
        head = r[0].object.sha;
        var existing = r[1];
        fresh = JSON.parse(decodeContent(r[2].content));
        var chain = Promise.resolve();
        keys.forEach(function (key, i) {
          chain = chain.then(function () {
            var c = changes[key], slot = slotOf(key);
            if (c.alt !== undefined && !slot.fixed) fresh[key].alt = c.alt.trim();
            if (!c.bitmap) return;
            say("Uploading " + (i + 1) + " of " + keys.length + ": " + slot.label + "…");
            return filesFor(key).then(function (out) {
              if (out.entry) fresh[key] = Object.assign({ alt: fresh[key] ? fresh[key].alt : "" }, out.entry);
              var made = out.files.map(function (f) { return f.path; });
              if (!slot.fixed) {
                existing.forEach(function (f) { // remove the old sizes and formats of this photo
                  if (new RegExp("^" + key + "-\\d+\\.(avif|webp|jpg)$").test(f.name) && made.indexOf(f.path) < 0) tree.push({ path: f.path, mode: "100644", type: "blob", sha: null });
                });
              }
              return out.files.reduce(function (p, f) {
                return p.then(function () { return toBase64(f.blob); })
                  .then(function (b64) { return gh("/git/blobs", { method: "POST", body: { content: b64, encoding: "base64" } }); })
                  .then(function (blob) { tree.push({ path: f.path, mode: "100644", type: "blob", sha: blob.sha }); });
              }, Promise.resolve());
            });
          });
        });
        return chain;
      })
      .then(function () { return gh("/git/blobs", { method: "POST", body: { content: JSON.stringify(fresh, null, 2) + "\n", encoding: "utf-8" } }); })
      .then(function (blob) {
        tree.push({ path: "source/images.json", mode: "100644", type: "blob", sha: blob.sha });
        say("Saving to GitHub…");
        return gh("/git/commits/" + head);
      })
      .then(function (commit) { return gh("/git/trees", { method: "POST", body: { base_tree: commit.tree.sha, tree: tree } }); })
      .then(function (t) {
        var names = keys.map(function (k) { return slotOf(k).label; }).join(", ");
        return gh("/git/commits", { method: "POST", body: { message: "Image manager: update " + names, tree: t.sha, parents: [head] } });
      })
      .then(function (commit) { return gh("/git/refs/heads/" + cfg.branch, { method: "PATCH", body: { sha: commit.sha } }); })
      .then(function () {
        images = fresh;
        changes = {};
        renderGroups();
        bar();
        say("Published. The website rebuilds by itself and shows the new images in about a minute. If you still see the old ones, refresh the page.", "ok");
      })
      .catch(function (e) {
        btn.disabled = false;
        say("Nothing was published. " + (e.status === 422 || e.status === 409 ? "The repository changed while you were working. Press Publish again." : e.message), "bad");
      });
  }

  /* ---------- start ---------- */
  renderGroups();
  toBlob(doc.createElement("canvas"), "image/webp", 0.8).then(function (b) { canWebp = !!b && b.type === "image/webp"; });
  doc.addEventListener("change", function (e) {
    var el = e.target.closest(".slot");
    if (!el) return;
    var key = el.getAttribute("data-key");
    if (e.target.matches("[data-file]") && e.target.files[0]) choose(key, e.target.files[0]);
  });
  doc.addEventListener("input", function (e) {
    if (!e.target.matches("[data-alt]")) return;
    var key = e.target.closest(".slot").getAttribute("data-key");
    changes[key] = Object.assign(changes[key] || {}, { alt: e.target.value });
    bar();
  });
  doc.addEventListener("click", function (e) {
    var u = e.target.closest("[data-undo]");
    if (u) undo(u.closest(".slot").getAttribute("data-key"));
  });
  $("#token-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if ($("#token").value.trim()) connect($("#token").value, $("#remember").checked);
  });
  $("#disconnect").addEventListener("click", disconnect);
  $("#publish").addEventListener("click", publish);
  $("#discard").addEventListener("click", function () { changes = {}; renderGroups(); bar(); say(""); });
  window.addEventListener("beforeunload", function (e) { if (changedKeys().length) { e.preventDefault(); e.returnValue = ""; } });
  var saved = "";
  try { saved = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || ""; } catch (e) {}
  if (saved) connect(saved, !!localStorage.getItem(TOKEN_KEY));
})();
