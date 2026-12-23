// The image manager at /admin/. A single page that is not linked from the site and not indexed.
import { h } from "./helpers.mjs";

export function adminPage(site, slots, images, ver) {
  const g = site.github;
  const repo = `${g.owner}/${g.repo}`;
  const data = { owner: g.owner, repo: g.repo, branch: g.branch, site: "../", slots, images };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Image manager | ${h(site.brand)}</title>
<link rel="icon" href="../favicon.ico">
<style>
@font-face{font-family:Jost;src:url(../assets/fonts/jost-latin-wght-normal.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:Saira;src:url(../assets/fonts/saira-latin-wght-normal.woff2) format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box}
body{margin:0;background:#f4f0ea;color:#2f2b28;font:400 1rem/1.55 Saira,system-ui,sans-serif;padding-bottom:6rem}
h1,h2,h3{font-family:Jost,system-ui,sans-serif;line-height:1.15;margin:0;color:#1c110a}
a{color:inherit}
.wrap{max-width:76rem;margin:0 auto;padding:0 1.25rem}
.top{background:#2f2b28;color:#fff}
.top .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem 1.5rem;padding-block:1.1rem}
.top h1{font-size:1.35rem;color:#fff;font-weight:600}
.top a{font-size:.95rem}
.step{padding-block:2.25rem 0}
.step>h2{font-size:1.6rem;font-weight:700;text-transform:uppercase;letter-spacing:.01em}
.step>p{max-width:46rem;margin:.6rem 0 0}
.panel{margin-top:1.25rem;padding:1.25rem;background:#fff;border:1px solid #d9d2c7}
.row{display:flex;flex-wrap:wrap;gap:.75rem;align-items:end}
.row label{display:grid;gap:.3rem;font:600 .9rem Jost,sans-serif;flex:1 1 18rem}
input[type=password],input[type=text]{width:100%;min-height:2.9rem;padding:.55rem .8rem;border:1px solid #a89f93;border-radius:2px;background:#fff;font:inherit;color:inherit}
input:focus-visible,button:focus-visible,.btn:focus-within,summary:focus-visible{outline:3px solid #d8040e;outline-offset:2px}
.tick{display:flex;align-items:center;gap:.5rem;margin-top:.9rem;font-size:.95rem}
.tick input{width:1.15rem;height:1.15rem;accent-color:#d8040e}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:2.9rem;padding:.55rem 1.3rem;border:2px solid #2f2b28;border-radius:2px;background:#2f2b28;color:#fff;font:600 1rem Jost,sans-serif;cursor:pointer}
.btn--red{background:#d8040e;border-color:#d8040e}
.btn[disabled]{opacity:.45;cursor:not-allowed}
.btn input{position:absolute;width:1px;height:1px;opacity:0}
.plain{border:0;background:none;padding:.5rem;font:inherit;text-decoration:underline;cursor:pointer;color:inherit}
#conn-status{margin:.9rem 0 0;font-weight:600;color:#1d6b33}
.is-connected #token-form{display:none}
#disconnect{display:none}
.is-connected #disconnect{display:inline-block}
details{margin-top:1.1rem}
summary{cursor:pointer;font:600 1rem Jost,sans-serif}
details ol{margin:.75rem 0 0;padding-left:1.25rem;max-width:44rem}
details li{margin-bottom:.4rem}
.group{margin-top:2rem}
.group__title{padding-left:.75rem;border-left:3px solid #d8040e;font-size:1.2rem;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17.5rem),1fr));gap:1rem;margin-top:1rem}
.slot{display:flex;flex-direction:column;background:#fff;border:1px solid #d9d2c7}
.slot__view{position:relative;max-height:19rem;margin:0 auto;width:100%;background:#1c110a;overflow:hidden}
.slot__view[style*="5/8"],.slot__view[style*="27/40"]{width:auto;height:19rem}
.slot__view img,.slot__canvas{display:block;width:100%;height:100%;object-fit:cover}
.slot__canvas{cursor:grab;touch-action:none}
.slot__view.is-new::after{content:"New";position:absolute;left:.5rem;top:.5rem;padding:.15rem .5rem;background:#d8040e;color:#fff;font:600 .75rem Jost,sans-serif;text-transform:uppercase;letter-spacing:.06em}
.slot__body{display:flex;flex-direction:column;gap:.5rem;padding:1rem;flex:1}
.slot h3{font-size:1.1rem;font-weight:600}
.slot__size{margin:0;display:flex;flex-wrap:wrap;gap:.1rem .5rem;align-items:baseline}
.slot__size b{font:700 1.15rem Jost,sans-serif;color:#b3040c}
.slot__size span,.slot__where{font-size:.875rem;color:#6a6259}
.slot__where{margin:0}
.slot__alt{display:grid;gap:.3rem;font:600 .875rem Jost,sans-serif}
.slot__alt span{font:400 .8rem Saira,sans-serif;color:#6a6259}
.slot__actions{display:flex;align-items:center;gap:.5rem;margin-top:auto;padding-top:.5rem}
.slot__note{margin:0;font-size:.875rem;min-height:1.2em}
.is-bad{color:#b3040c}.is-warn{color:#8a5a00}.is-ok{color:#1d6b33}
.bar{position:fixed;inset:auto 0 0 0;z-index:5;background:#2f2b28;color:#fff;box-shadow:0 -8px 24px -12px rgba(0,0,0,.5)}
.bar .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem 1rem;padding-block:.8rem}
.bar span{flex:1 1 12rem;font-weight:600}
.bar .plain{color:#fff}
.log{position:fixed;left:50%;bottom:5.5rem;z-index:6;transform:translateX(-50%);width:min(40rem,calc(100% - 2rem));padding:.8rem 1rem;background:#fff;border:1px solid #2f2b28;border-left:4px solid #2f2b28;box-shadow:0 12px 30px -12px rgba(0,0,0,.4)}
.log--bad{border-left-color:#d8040e}.log--ok{border-left-color:#1d6b33}
[hidden]{display:none!important}
</style>
</head>
<body>
<header class="top"><div class="wrap"><h1>${h(site.brand)} image manager</h1><a href="../index.html">View the website</a></div></header>
<main class="wrap">
  <section class="step" aria-labelledby="s1">
    <h2 id="s1">1. Connect to GitHub</h2>
    <p>Images are saved in the <b>${h(repo)}</b> repository. Paste an access token for it. The token stays in this browser and is sent only to GitHub.</p>
    <div class="panel">
      <form id="token-form">
        <div class="row">
          <label for="token">Access token<input id="token" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"></label>
          <button class="btn" type="submit">Connect</button>
        </div>
        <label class="tick"><input type="checkbox" id="remember">Remember on this device (only on your own computer)</label>
      </form>
      <p id="conn-status" role="status"></p>
      <button class="plain" type="button" id="disconnect">Disconnect and forget the token</button>
      <details>
        <summary>How to create the token (two minutes, once)</summary>
        <ol>
          <li>Sign in to GitHub as the owner of ${h(repo)} and open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Settings, Developer settings, Fine-grained tokens, Generate new token</a>.</li>
          <li>Name it “Duratim image manager” and choose an expiry date.</li>
          <li>Under <b>Repository access</b> choose <b>Only select repositories</b> and pick <b>${h(g.repo)}</b>.</li>
          <li>Under <b>Permissions</b>, set <b>Contents</b> to <b>Read and write</b>. Leave everything else as it is.</li>
          <li>Generate the token, copy it and paste it above. Treat it like a password: anyone who has it can change the website.</li>
        </ol>
      </details>
    </div>
  </section>
  <section class="step" aria-labelledby="s2">
    <h2 id="s2">2. Choose new images</h2>
    <p>Every card shows the size to upload. A larger image in the same shape is fine: this page cuts and resizes it for you. If your image has a different shape, drag the preview to choose what stays in the frame. Use JPG, PNG or WebP.</p>
    <div id="groups"></div>
  </section>
  <section class="step" aria-labelledby="s3">
    <h2 id="s3">3. Publish</h2>
    <p>Press <b>Publish to website</b> in the bar at the bottom. All your changes are saved to GitHub together and the website updates by itself in about a minute. Every earlier version stays in the repository’s history.</p>
  </section>
</main>
<div class="bar" id="bar" hidden><div class="wrap"><span id="bar-text"></span><button class="plain" type="button" id="discard">Discard changes</button><button class="btn btn--red" type="button" id="publish">Publish to website</button></div></div>
<p class="log" id="log" role="status" aria-live="polite" hidden></p>
<script>window.DT_ADMIN=${JSON.stringify(data).replace(/</g, "\\u003c")};</script>
<script src="../assets/js/admin.js?v=${ver}"></script>
</body>
</html>
`;
}
