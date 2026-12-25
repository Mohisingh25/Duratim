/**
 * Password lock for /admin on Cloudflare.
 *
 * The password is NOT in this file. It is a secret called ADMIN_PASSWORD in
 * Cloudflare: Workers & Pages > duratim > Settings > Variables and secrets.
 * Until it is set (12 characters or more), /admin stays locked for everyone.
 * Changing the password signs everyone out.
 */
const COOKIE = "duratim_admin";
const HOURS = 12;
const MIN_LENGTH = 12;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // One address for Google: https://www.duratimply.com
    if (url.hostname === "duratimply.com" || (url.hostname === "www.duratimply.com" && url.protocol === "http:")) {
      return Response.redirect("https://www.duratimply.com" + url.pathname + url.search, 301);
    }

    if (!isAdmin(url.pathname)) {
      const res = await env.ASSETS.fetch(request);
      if (!url.hostname.endsWith(".workers.dev")) return res;
      const copy = new Response(res.body, res); // the test address stays out of Google
      copy.headers.set("X-Robots-Tag", "noindex");
      return copy;
    }

    const password = env.ADMIN_PASSWORD || "";
    if (password.length < MIN_LENGTH) {
      return page("The admin page is locked", `<p>No password has been set yet. In Cloudflare, add a secret called <b>ADMIN_PASSWORD</b> with at least ${MIN_LENGTH} characters.</p>`, 503);
    }

    if (url.pathname === "/admin/logout") {
      return redirect("/admin/", `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`);
    }

    if (request.method === "POST") {
      if (request.headers.get("Origin") !== url.origin) return form("Please try again.", 403);
      let given = "";
      try { given = String((await request.formData()).get("password") || ""); } catch { /* treated as wrong */ }
      if (!(await same(given, password))) {
        await new Promise((done) => setTimeout(done, 1500)); // slows down guessing
        return form("That password isn’t right. Try again.", 401);
      }
      const until = String(Date.now() + HOURS * 3600 * 1000);
      return redirect("/admin/", `${COOKIE}=${until}.${await sign(until, password)}; Path=/; Max-Age=${HOURS * 3600}; HttpOnly; Secure; SameSite=Strict`);
    }

    if (!(await signedIn(request, password))) return form("", 401);

    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    secure(out.headers);
    if (!(out.headers.get("Content-Type") || "").includes("text/html")) return out;
    return new HTMLRewriter().on("header a", {
      element(el) {
        el.after('<a href="/admin/logout" style="margin-left:20px">Sign out</a>', { html: true });
      }
    }).transform(out);
  }
};

/** True for /admin and everything under it, however the address is written (/Admin, /%61dmin, //admin). */
function isAdmin(path) {
  let p = path;
  for (let i = 0; i < 4; i++) {
    let next;
    try { next = decodeURIComponent(p); } catch { break; }
    if (next === p) break;
    p = next;
  }
  const parts = [];
  for (const s of p.toLowerCase().split(/[\\/]+/)) {
    if (s === "..") parts.pop();
    else if (s && s !== ".") parts.push(s);
  }
  return /^admin(\.html)?$/.test(parts[0] || "");
}

async function hmac(text, key) {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(text)));
}

async function sign(until, password) {
  return [...(await hmac("duratim-admin:" + until, password))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares without giving away how much of the text matched. */
async function same(a, b) {
  const [x, y] = await Promise.all([hmac(a, "compare"), hmac(b, "compare")]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

async function signedIn(request, password) {
  const found = (request.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([0-9a-f]{64})(?:;|$)`));
  if (!found || Number(found[1]) < Date.now()) return false;
  return same(found[2], await sign(found[1], password));
}

function secure(h) {
  h.set("Cache-Control", "no-store");
  h.set("X-Robots-Tag", "noindex, nofollow");
  h.set("X-Frame-Options", "DENY");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "same-origin");
}

function redirect(to, cookie) {
  const h = new Headers({ Location: to, "Set-Cookie": cookie });
  secure(h);
  return new Response(null, { status: 303, headers: h });
}

function form(error, status) {
  return page("Duratim admin", `<form method="post" action="/admin/">
<label for="p">Password</label>
<input id="p" name="password" type="password" autocomplete="current-password" required autofocus${error ? ' aria-describedby="e" aria-invalid="true"' : ""}>
${error ? `<p id="e" class="e" role="alert">${error}</p>` : ""}
<button>Sign in</button>
</form>
<p><a href="/">Back to the website</a></p>`, status);
}

function page(title, body, status) {
  const h = new Headers({ "Content-Type": "text/html; charset=utf-8" });
  secure(h);
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><link rel="icon" href="/favicon.ico">
<style>
@font-face{font-family:Jost;src:url(/assets/fonts/jost-latin-wght-normal.woff2) format("woff2");font-weight:100 900}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;background:#1c110a;color:#2f2b28;font:17px/1.5 Jost,system-ui,sans-serif}
main{width:100%;max-width:400px;padding:36px 32px;background:#f3efea;border-top:4px solid #d8040e}
h1{margin:0 0 22px;font-size:27px;line-height:1.2}label{display:block;margin-bottom:6px;font-weight:600}
input{width:100%;height:50px;padding:0 14px;border:1px solid #8b827a;background:#fff;color:#2f2b28;font:inherit}
button{width:100%;height:50px;margin-top:16px;border:0;background:#c5060f;color:#fff;font:600 17px Jost,system-ui,sans-serif;cursor:pointer}
input:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid #2f2b28;outline-offset:2px}
.e{margin:8px 0 0;color:#a8040c}a{color:inherit}main>p:last-child{margin:20px 0 0}
</style></head><body><main><h1>${title}</h1>${body}</main></body></html>`, { status, headers: h });
}
