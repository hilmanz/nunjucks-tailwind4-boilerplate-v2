"use strict";
const { spawn, execSync } = require("child_process");
const path             = require("path");
const chokidar         = require("chokidar");
const bs               = require("browser-sync").create();
const fs               = require("fs-extra");
const nunjucks         = require("nunjucks");
const { globSync }     = require("glob");

const FILTER = /DEPRECATION WARNING|sass-lang\.com|More info and automated/;

const log = {
  info: s => console.log(`\x1b[36m[dev]\x1b[0m  ${s}`),
  ok:   s => console.log(`\x1b[32m[✓]\x1b[0m    ${s}`),
  warn: s => console.log(`\x1b[33m[!]\x1b[0m    ${s}`),
  err:  s => console.error(`\x1b[31m[✗]\x1b[0m    ${s}`),
};

function spawnWatch(cmd, args, tag, col) {
  const p = spawn(cmd, args, {
    stdio: ["ignore","pipe","pipe"],
    shell: process.platform === "win32",
  });
  p.stdout.on("data", d =>
    d.toString().trim().split("\n").forEach(l => {
      if (l.trim()) process.stdout.write(`\x1b[${col}m[${tag}]\x1b[0m ${l}\n`);
    })
  );
  p.stderr.on("data", d => {
    if (FILTER.test(d.toString())) return;
    d.toString().trim().split("\n").forEach(l => {
      if (l.trim()) process.stderr.write(`\x1b[${col}m[${tag}]\x1b[0m ${l}\n`);
    });
  });
  return p;
}

function runOnce(cmd, tag) {
  try {
    execSync(cmd, { encoding:"utf-8", stdio:["pipe","pipe","pipe"] });
    log.ok(`${tag} compiled`);
    return true;
  } catch (e) {
    log.err(`${tag} FAILED:`);
    (e.stderr||"").split("\n").forEach(l => {
      if (!FILTER.test(l) && l.trim()) console.error(`   ${l}`);
    });
    (e.stdout||"").split("\n").forEach(l => {
      if (l.trim()) console.error(`   ${l}`);
    });
    return false;
  }
}

async function buildHTML() {
  const env = nunjucks.configure("src/templates", { autoescape:true, noCache:true });
  env.addFilter("uppercase", s => s.toUpperCase());
  env.addFilter("truncate",  (s, n) => s.substring(0, n) + "...");
  const nav = [
    { label:"Home",    url:"/index.html"   },
    { label:"Tentang", url:"/about.html"   },
    { label:"Blog",    url:"/blog.html"    },
    { label:"Kontak",  url:"/contact.html" },
  ];
  const globals = { siteName:"MySite", year:new Date().getFullYear(), nav };
  let ok = 0, err = 0;
  for (const f of globSync("src/templates/pages/**/*.njk")) {
    const rel  = path.relative("src/templates/pages", f);
    const out  = path.join("public", rel.replace(/\.njk$/, ".html"));
    const slug = path.basename(rel, ".njk");
    try {
      const html = nunjucks.render(`pages/${rel}`, {
        ...globals,
        nav: nav.map(i => ({ ...i, active: slug==="index" ? i.url.includes("index") : i.url.includes(slug) })),
        currentPage: slug,
      });
      await fs.ensureDir(path.dirname(out));
      await fs.writeFile(out, html);
      ok++;
    } catch (e) {
      log.err(`${f}: ${e.message}`);
      err++;
    }
  }
  return { ok, err };
}

async function main() {
  console.log("\n\x1b[1m\x1b[36m  ◆ Dev — Nunjucks + Tailwind 4 + SCSS\x1b[0m\n");

  await fs.ensureDir("public/css");
  await fs.ensureDir("public/js/chunks");

  // Initial builds
  log.info("1/3  Building HTML...");
  const r = await buildHTML();
  r.err === 0 ? log.ok(`${r.ok} pages`) : log.warn(`${r.ok} ok, ${r.err} errors`);

  log.info("2/3  Tailwind CSS...");
  runOnce("npx tailwindcss -i tw.css -o public/css/tw.css", "Tailwind");

  log.info("3/3  SCSS...");
  runOnce("npx sass src/scss/main.scss public/css/components.css --style=expanded --no-source-map", "SCSS");

  bs.init({
    server: { baseDir:"public", index:"index.html" },
    port: 3000, ui: false, open: true,
    notify: false, logLevel:"silent",
    ghostMode: false, reloadDebounce: 100, injectChanges: true,
  });
  log.ok("http://localhost:3000\n");

  // ── WATCHER: CSS output files → inject/reload ────────────
  // Ini satu-satunya yang trigger browser — dijamin file sudah selesai ditulis
  chokidar
    .watch(["public/css/tw.css", "public/css/components.css"], {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 50, pollInterval: 20 },
    })
    .on("change", f => {
      const name = path.basename(f);
      log.ok(`[css] ${name} updated → inject`);
      bs.reload("*.css");   // CSS inject — tidak reload halaman
    });

  // ── WATCHER: HTML output → full reload ───────────────────
  chokidar
    .watch("public/*.html", {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 50, pollInterval: 20 },
    })
    .on("change", f => {
      log.ok(`[html] ${path.basename(f)} → reload`);
      bs.reload();
    });

  // ── WATCHER: JS bundles → full reload ────────────────────
  chokidar
    .watch("public/js/*.bundle.js", {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 30 },
    })
    .on("change", f => {
      log.ok(`[js] ${path.basename(f)} → reload`);
      bs.reload();
    });

  // ── WATCHER: NJK → rebuild HTML → tailwind → (watchers handle browser) ──
  chokidar
    .watch("src/templates", {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 30 },
    })
    .on("all", async (ev, f) => {
      log.info(`[njk] ${path.relative("src/templates", f)}`);
      const t = Date.now();
      const r = await buildHTML();
      if (r.err) { log.err(`[njk] ${r.err} errors`); return; }
      log.ok(`[njk] HTML rebuilt in ${Date.now()-t}ms`);
      // Tailwind re-scan public/*.html untuk pick up class baru
      runOnce("npx tailwindcss -i tw.css -o public/css/tw.css", "Tailwind");
      // Browser reload dipicu oleh watcher public/*.html & public/css/tw.css di atas
    });

  // ── WATCHER: SCSS → recompile → (watcher handle inject) ─
  chokidar
    .watch("src/scss", {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 30 },
    })
    .on("all", (ev, f) => {
      log.info(`[scss] ${path.relative("src/scss", f)}`);
      runOnce(
        "npx sass src/scss/main.scss public/css/components.css --style=expanded --no-source-map",
        "SCSS"
      );
      // Inject dipicu oleh watcher public/css/components.css di atas
    });

  // ── WATCHER: tw.css config → recompile tailwind ─────────
  chokidar
    .watch("tw.css", {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 30 },
    })
    .on("change", () => {
      log.info("[tw] tw.css changed → recompile");
      runOnce("npx tailwindcss -i tw.css -o public/css/tw.css", "Tailwind");
    });

  // ── Vite: JS bundling ────────────────────────────────────
  spawnWatch("npx", ["vite", "build", "--watch"], "js  ", "33");

  log.ok("Watchers active:");
  log.ok("  .njk  → HTML rebuild + Tailwind recompile + CSS inject + page reload");
  log.ok("  .scss → SCSS recompile + CSS inject (no reload)");
  log.ok("  .js   → Vite rebundle + page reload\n");

  process.on("SIGINT",  () => { bs.exit(); process.exit(0); });
  process.on("SIGTERM", () => { bs.exit(); process.exit(0); });
}

main().catch(e => { log.err(e.message); process.exit(1); });
