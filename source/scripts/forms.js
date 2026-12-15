/* Duratim — form validation helpers and the enquiry form. No dependencies. */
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
    if (!value) return input.required ? "Enter " + label + "." : "";
    if (type === "tel") {
      var digits = value.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 13) return "Enter a phone number with 10 digits, for example 98765 43210.";
    }
    if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return "Enter an email address like name@example.com.";
    if (type === "date") {
      var d = new Date(value + "T00:00:00");
      if (isNaN(d)) return "Choose " + label + ".";
      if (d > new Date()) return "The purchase date can’t be in the future.";
    }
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

  function watch(form) {
    form.addEventListener(
      "blur",
      function (e) {
        var t = e.target;
        if (t.matches && t.matches("input, select, textarea") && !t.closest(".hp")) mark(t, problem(t));
      },
      true
    );
    form.addEventListener("input", function (e) {
      var field = e.target.closest && e.target.closest(".field--error");
      if (field) mark(e.target, problem(e.target));
    });
  }

  function read(form) {
    var out = {};
    [].forEach.call(form.elements, function (el) {
      if (!el.name || el.closest(".hp") || el.type === "submit" || el.type === "button") return;
      out[el.name] = el.value.trim();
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

  window.DTForms = { esc: esc, validate: validate, watch: watch, read: read, busy: busy, postJSON: postJSON, TICK: TICK };

  /* ---------- Enquiry form ---------- */
  var form = doc.getElementById("enquiry-form");
  if (!form) return;
  var out = doc.getElementById("enquiry-result");
  var failBox = doc.getElementById("enquiry-error");
  var submit = form.querySelector('[type="submit"]');
  watch(form);

  // contact.html?product=magnum preselects the grade
  try {
    var wanted = new URLSearchParams(location.search).get("product");
    var select = form.elements.product;
    if (wanted && select) {
      [].forEach.call(select.options, function (opt) {
        if (opt.getAttribute("data-id") === wanted) select.value = opt.value;
      });
    }
  } catch (e) {}

  function compose(d) {
    var lines = ["New enquiry from the Duratim website", "", "Name: " + d.name, "Phone: " + d.phone];
    if (d.email) lines.push("Email: " + d.email);
    lines.push("City: " + d.city);
    if (d.role) lines.push("I am: " + d.role);
    if (d.product) lines.push("Interested in: " + d.product);
    if (d.message) lines.push("", d.message);
    return lines.join("\n");
  }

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
    form.hidden = true;
    out.innerHTML =
      '<div class="done" tabindex="-1"><h3 class="h-sub">' + TICK + esc(copy[0]) + "</h3><p>" + copy[1] +
      '</p><div class="btn-row"><button type="button" class="btn btn--line btn--small" id="enquiry-again">Send another enquiry</button></div></div>';
    out.firstChild.focus();
    doc.getElementById("enquiry-again").addEventListener("click", function () {
      form.reset();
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
    data.source = "website-enquiry";
    data.page = location.href;
    data.sentAt = new Date().toISOString();
    var extraFields = cfg.enquiryFields || {};
    for (var k in extraFields) data[k] = extraFields[k];

    if (cfg.enquiryEndpoint) {
      busy(submit, true, "Sending");
      postJSON(cfg.enquiryEndpoint, data)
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
})();
