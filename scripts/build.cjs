"use strict";
const nunjucks      = require("nunjucks");
const fs            = require("fs-extra");
const path          = require("path");
const { globSync }  = require("glob");

const env = nunjucks.configure("src/templates", { autoescape: true, noCache: true });
env.addFilter("uppercase", s => s.toUpperCase());
env.addFilter("truncate",  (s, n) => s.substring(0, n) + "...");

const globals = {
  siteName: "MySite",
  year: new Date().getFullYear(),
  nav: [
    { label: "Home",    url: "/index.html"   },
    { label: "Tentang", url: "/about.html"   },
    { label: "Blog",    url: "/blog.html"    },
    { label: "Kontak",  url: "/contact.html" },
  ],
};

async function build() {
  await fs.ensureDir("public/css");
  await fs.ensureDir("public/js");

  for (const pagePath of globSync("src/templates/pages/**/*.njk")) {
    const rel  = path.relative("src/templates/pages", pagePath);
    const out  = path.join("public", rel.replace(/\.njk$/, ".html"));
    const slug = path.basename(rel, ".njk");
    try {
      const html = nunjucks.render(`pages/${rel}`, {
        ...globals,
        nav: globals.nav.map(i => ({
          ...i,
          active: slug === "index" ? i.url.includes("index") : i.url.includes(slug),
        })),
        currentPage: slug,
      });
      await fs.ensureDir(path.dirname(out));
      await fs.writeFile(out, html);
      console.log(`✅ ${out}`);
    } catch (e) {
      console.error(`❌ ${pagePath}: ${e.message}`);
    }
  }
  console.log("🎉 HTML build done");
}

build();
