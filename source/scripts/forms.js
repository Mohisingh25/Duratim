/* Duratim — form validation, the enquiry forms and warranty registration. No dependencies. */
(function () {
  "use strict";

  var doc = document;
  var cfg = window.DURATIM || {};

  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3 3 6-6.5"/></svg>';

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* One message per problem, written to tell the person what to do next. */
  function problem(input) {
    var value = input.value.trim();
    var label = input.getAttribute("data-label") || "this field";
    var type = input.getAttribute("data-type") || input.type;
    if (type === "checkbox") return input.required && !input.checked ? "Tick " + label + "." : "";
    if (type === "file") {
      var file = input.files && input.files[0];
      if (!file) return input.required ? "Upload " + label + "." : "";
      if (file.size > 5 * 1024 * 1024) return "This file is over 5 MB. Upload a smaller photo or PDF.";
      if (!/^image\/|^application\/pdf$/.test(file.type)) return "Upload a photo (JPG or PNG) or a PDF.";
      return "";
    }
    if (!value) return input.required ? (input.tagName === "SELECT" ? "Choose " : "Enter ") + label + "." : "";
    if (type === "pin" && !/^[1-9]\d{5}$/.test(value)) return "Enter a 6-digit PIN code, for example 144205.";
    if (type === "tel") {
      var digits = value.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 13) return "Enter a phone number with 10 digits, for example 98765 43210.";
    }
    if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return "Enter an email address like name@example.com.";
    return "";
  }

  function mark(input, message) {
    var field = input.closest(".field");
    var err = field && field.querySelector(".field__error");
    if (!field || !err) return;
    field.classList.toggle("field--error", !!message);
    err.textContent = message;
    err.hidden = !message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function validate(form) {
    var first = null;
    [].forEach.call(form.querySelectorAll("input, select, textarea"), function (input) {
      if (input.type === "hidden" || input.closest(".hp")) return;
      var message = problem(input);
      mark(input, message);
      if (message && !first) first = input;
    });
    if (first) first.focus();
    return !first;
  }

  /* A message that appears while the pointer is still down moves the page under it, and the
     click on the next field or on the button is lost. So while a press is in progress, the
     check of the field being left waits until the press has finished. */
  var pressing = false;
  var waiting = [];
  function release() {
    pressing = false;
    setTimeout(function () {
      var list = waiting;
      waiting = [];
      list.forEach(function (t) {
        mark(t, problem(t));
      });
    }, 0);
  }
  doc.addEventListener("pointerdown", function () { pressing = true; }, true);
  doc.addEventListener("pointerup", release, true);
  doc.addEventListener("pointercancel", release, true);

  function watch(form) {
    form.addEventListener(
      "blur",
      function (e) {
        var t = e.target;
        if (!(t.matches && t.matches("input, select, textarea")) || t.closest(".hp")) return;
        if (pressing) waiting.push(t);
        else mark(t, problem(t));
      },
      true
    );
    function recheck(e) {
      var field = e.target.closest && e.target.closest(".field--error");
      if (field) mark(e.target, problem(e.target));
    }
    form.addEventListener("input", recheck);
    form.addEventListener("change", recheck);
  }

  function read(form) {
    var out = {};
    [].forEach.call(form.elements, function (el) {
      if (!el.name || el.closest(".hp") || el.type === "submit" || el.type === "button") return;
      out[el.name] = el.type === "checkbox" ? (el.checked ? "yes" : "") : el.value.trim();
    });
    return out;
  }

  function busy(button, on, label) {
    if (!button) return;
    if (on) {
      button.setAttribute("data-label", button.innerHTML);
      button.innerHTML = '<span class="spinner" aria-hidden="true"></span>' + esc(label || "Sending");
      button.setAttribute("aria-busy", "true");
      button.disabled = true;
    } else {
      if (button.getAttribute("data-label")) button.innerHTML = button.getAttribute("data-label");
      button.removeAttribute("aria-busy");
      button.disabled = false;
    }
  }

  function postJSON(url, data) {
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res
        .json()
        .catch(function () {
          return {};
        });
    });
  }

  /* Google Apps Script: plain text keeps the request simple (no preflight, which it can't answer),
     and it always replies 200, so success is what the reply says. */
  function isSheet(url) {
    return /^https:\/\/script\.google\.com\//.test(url || "");
  }
  function postSheet(url, data) {
    return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (reply) {
        if (!reply || reply.ok !== true) throw new Error((reply && reply.error) || "Not saved");
      });
  }

  function fileToBase64(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result).split(",")[1]); };
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  window.DTForms = { esc: esc, validate: validate, watch: watch, read: read, busy: busy, postJSON: postJSON, TICK: TICK };

  /* ---------- Brochure: the download starts after an enquiry form has been filled in ---------- */
  var BROCHURE_KEY = "duratim.brochure.ok";
  function brochureOpen() {
    try {
      return localStorage.getItem(BROCHURE_KEY) === "1";
    } catch (e) {
      return false;
    }
  }
  function startDownload(url) {
    var a = doc.createElement("a");
    a.href = url;
    a.download = "";
    doc.body.appendChild(a);
    a.click();
    a.remove();
  }
  function brochureMode(form, url) {
    form._brochure = url || null;
    var note = form.querySelector(".brochure-note");
    var button = form.querySelector('[type="submit"]');
    if (url && !note) {
      note = doc.createElement("p");
      note.className = "notice brochure-note";
      note.innerHTML = "<span><b>Brochure.</b> Fill in this short form and your download starts.</span>";
      form.insertBefore(note, form.firstChild);
    }
    if (!url && note) note.remove();
    if (button) button.textContent = url ? "Send and download brochure" : "Send enquiry";
  }

  /* ---------- Enquiry forms: the contact page form and the popup share this ---------- */
  function pickProduct(form, id) {
    var field = form.elements.product;
    if (!field) return;
    var known = id && cfg.products && cfg.products[id];
    field.value = known ? known.name : "";
    var about = form.parentNode.querySelector("[data-enquiry-about]");
    if (about) {
      about.textContent = known ? "About: " + known.name : "";
      about.hidden = !known;
    }
  }

  function compose(d) {
    var lines = ["New enquiry from the Duratim website", "", "Name: " + d.name, "Phone: " + d.phone];
    if (d.email) lines.push("Email: " + d.email);
    lines.push("City: " + d.city + (d.state ? ", " + d.state : "") + (d.pincode ? " - " + d.pincode : ""));
    if (d.role) lines.push("I am: " + d.role);
    if (d.product) lines.push("Interested in: " + d.product);
    if (d.wants) lines.push("Wants: " + d.wants);
    if (d.message) lines.push("", d.message);
    return lines.join("\n");
  }

  function enquiry(form) {
    var scope = form.parentNode;
    var out = scope.querySelector("[data-enquiry-result]");
    var failBox = form.querySelector("[data-enquiry-error]");
    var submit = form.querySelector('[type="submit"]');
    watch(form);

    function done(how, d) {
      var name = esc(d.name.split(" ")[0]);
      var copy = {
        sent: ["Enquiry sent", "Thanks, " + name + ". We’ve received your enquiry and will get back to you on " + esc(d.phone) + "."],
        whatsapp: ["Finish in WhatsApp", "Your enquiry is ready in WhatsApp. Press send there and it reaches our team."],
        email: ["Finish in your mail app", "Your enquiry is ready as an email. Press send there and it reaches our team."],
        preview: [
          "Preview mode: nothing was sent",
          "The form works, but it isn’t connected to an inbox yet. Add an enquiry endpoint, WhatsApp number or email address in <code>source/site.config.mjs</code> and rebuild.",
        ],
      }[how];
      // any enquiry opens the brochure for this visitor; if they came for it, it downloads now
      var brochure = form._brochure;
      try {
        localStorage.setItem(BROCHURE_KEY, "1");
      } catch (e) {}
      if (brochure) startDownload(brochure);
      form.hidden = true;
      out.innerHTML =
        '<div class="done" tabindex="-1"><h3 class="h-sub">' + TICK + esc(copy[0]) + "</h3><p>" + copy[1] + "</p>" +
        (brochure ? '<p>Your brochure is downloading. If it doesn’t start, <a class="link" href="' + esc(brochure) + '" download>download it here</a>.</p>' : "") +
        '<div class="btn-row"><button type="button" class="btn btn--line btn--small" data-enquiry-again>Send another enquiry</button></div></div>';
      out.firstChild.focus();
      out.querySelector("[data-enquiry-again]").addEventListener("click", function () {
        form.reset();
        brochureMode(form, null);
        form.hidden = false;
        out.innerHTML = "";
        form.elements.name.focus();
      });
    }

    function fail() {
      var extra = cfg.phone ? ' You can also call us on <a href="tel:' + esc(cfg.phone.replace(/[^\d+]/g, "")) + '">' + esc(cfg.phone) + "</a>." : "";
      failBox.innerHTML = "<span><b>Your enquiry wasn’t sent.</b> Check your internet connection and try again." + extra + "</span>";
      failBox.hidden = false;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      failBox.hidden = true;
      if (form.elements.website && form.elements.website.value) return; // spam trap
      if (!validate(form)) return;
      var data = read(form);
      data.source = form.closest("dialog") ? "website-enquiry-popup" : "website-enquiry";
      if (form._brochure) data.wants = "Brochure download";
      data.page = location.href;
      data.sentAt = new Date().toISOString();
      var extraFields = cfg.enquiryFields || {};
      for (var k in extraFields) data[k] = extraFields[k];

      if (cfg.enquiryEndpoint) {
        busy(submit, true, "Sending");
        var toSheet = isSheet(cfg.enquiryEndpoint);
        if (toSheet) data.form = "enquiry";
        (toSheet ? postSheet(cfg.enquiryEndpoint, data) : postJSON(cfg.enquiryEndpoint, data))
          .then(function () {
            busy(submit, false);
            done("sent", data);
          })
          .catch(function () {
            busy(submit, false);
            fail();
          });
        return;
      }
      var text = compose(data);
      if (cfg.whatsapp) {
        window.open("https://wa.me/" + String(cfg.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(text), "_blank", "noopener");
        done("whatsapp", data);
      } else if (cfg.email) {
        location.href = "mailto:" + cfg.email + "?subject=" + encodeURIComponent("Website enquiry from " + data.name) + "&body=" + encodeURIComponent(text);
        done("email", data);
      } else {
        busy(submit, true, "Sending");
        setTimeout(function () {
          busy(submit, false);
          done("preview", data);
        }, 500);
      }
    });
  }

  var forms = [].slice.call(doc.querySelectorAll("[data-enquiry-form]"));
  forms.forEach(enquiry);

  // contact.html?product=magnum preselects the grade on the contact page
  var pageForm = doc.getElementById("enquiry-form");
  if (pageForm) {
    try {
      pickProduct(pageForm, new URLSearchParams(location.search).get("product"));
    } catch (e) {}
  }

  /* ---------- Warranty registration: details plus a copy of the invoice ---------- */
  var reg = doc.querySelector("[data-register-form]");
  if (reg) {
    var regOut = reg.parentNode.querySelector("[data-register-result]");
    var regFail = reg.querySelector("[data-register-error]");
    var regSubmit = reg.querySelector('[type="submit"]');
    watch(reg);
    var regDone = function (sent) {
      var d = read(reg);
      reg.hidden = true;
      regOut.innerHTML =
        '<div class="done" tabindex="-1"><h3 class="h-sub">' + TICK + (sent ? "Registration received" : "Preview mode: nothing was sent") + "</h3><p>" +
        (sent
          ? "Thanks, " + esc(d.name.split(" ")[0]) + ". We’ve received your warranty registration for " + esc(d.product) + ". Keep your invoice safe: you’ll need it for any claim."
          : "The form works, but the warranty service isn’t connected yet. Add <code>warrantyEndpoint</code> in <code>source/site.config.mjs</code> and rebuild.") +
        '</p><div class="btn-row"><button type="button" class="btn btn--line btn--small" data-register-again>Register another purchase</button></div></div>';
      regOut.firstChild.focus();
      regOut.querySelector("[data-register-again]").addEventListener("click", function () {
        reg.reset();
        reg.hidden = false;
        regOut.innerHTML = "";
        reg.elements.name.focus();
      });
    };
    reg.addEventListener("submit", function (e) {
      e.preventDefault();
      regFail.hidden = true;
      if (reg.elements.website && reg.elements.website.value) return; // spam trap
      if (!validate(reg)) return;
      busy(regSubmit, true, "Sending");
      if (!cfg.warrantyEndpoint) {
        setTimeout(function () {
          busy(regSubmit, false);
          regDone(false);
        }, 500);
        return;
      }
      var sending;
      if (isSheet(cfg.warrantyEndpoint)) {
        var file = reg.elements.invoice.files[0];
        sending = fileToBase64(file).then(function (b64) {
          var data = read(reg);
          delete data.invoice;
          data.form = "warranty";
          data.invoiceFile = { name: file.name, type: file.type, data: b64 };
          return postSheet(cfg.warrantyEndpoint, data);
        });
      } else {
        var body = new FormData(reg);
        body.append("source", "website-warranty-registration");
        body.append("sentAt", new Date().toISOString());
        sending = fetch(cfg.warrantyEndpoint, { method: "POST", body: body, headers: { Accept: "application/json" } }).then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
        });
      }
      sending
        .then(function () {
          busy(regSubmit, false);
          regDone(true);
        })
        .catch(function () {
          busy(regSubmit, false);
          regFail.innerHTML = "<span><b>Your registration wasn’t sent.</b> Check your internet connection and try again.</span>";
          regFail.hidden = false;
        });
    });
  }

  /* ---------- "Download brochure" buttons ---------- */
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-brochure]");
    if (!t || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var url = t.getAttribute("data-brochure");
    e.preventDefault();
    if (brochureOpen()) return startDownload(url);
    if (window.DTEnquiry) return window.DTEnquiry.open(null, url);
    if (pageForm) {
      // contact page: the form is on the page itself
      brochureMode(pageForm, url);
      pageForm.scrollIntoView({ block: "start" });
      if (!pageForm.hidden) pageForm.elements.name.focus({ preventScroll: true });
    }
  });
  if (pageForm && /[?&]brochure=1/.test(location.search) && !brochureOpen()) {
    var anyLink = doc.querySelector("[data-brochure]");
    if (anyLink) brochureMode(pageForm, anyLink.getAttribute("data-brochure"));
  }

  /* ---------- Enquiry popup ---------- */
  var dialog = doc.getElementById("enquiry-dialog");
  if (!dialog || typeof dialog.showModal !== "function") return; // links fall back to the contact page
  var popForm = dialog.querySelector("[data-enquiry-form]");

  var popTitle = dialog.querySelector("[data-enquiry-title]");
  var popSub = dialog.querySelector("[data-enquiry-sub]");
  var popCopy = [popTitle.textContent, popSub.textContent];

  function openEnquiry(productId, brochureUrl) {
    var navToggle = doc.querySelector('.nav-toggle[aria-expanded="true"]');
    if (navToggle) navToggle.click();
    if (popForm) {
      pickProduct(popForm, productId);
      if (popForm.hidden && brochureUrl) dialog.querySelector("[data-enquiry-again]").click(); // start a fresh form
      brochureMode(popForm, brochureUrl);
    }
    popTitle.textContent = brochureUrl ? "Get the brochure" : popCopy[0];
    popSub.textContent = brochureUrl ? "Tell us who you are and the download starts." : popCopy[1];
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    var first = popForm && !popForm.hidden ? popForm.elements.name : dialog.querySelector("[data-enquiry-again]");
    if (first) first.focus({ preventScroll: true });
  }

  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-enquire]");
    if (!t || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    openEnquiry(t.getAttribute("data-product"));
  });
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog || (e.target.closest && e.target.closest("[data-enquire-close]"))) dialog.close();
  });
  window.DTEnquiry = { open: openEnquiry };
})();
