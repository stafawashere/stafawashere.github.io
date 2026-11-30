// Renders the 1200 x 630 Open Graph cards in public/og/ from the site's own data, tokens and fonts.
// Run on demand: node scripts/build-og-images.mjs [--only home,about]
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { getViteConfig } from "astro/config";
import { chromium } from "playwright";
import { createServer } from "vite";

const root = resolve(import.meta.dirname, "..");
const outDir = join(root, "public", "og");
const onlyIndex = process.argv.indexOf("--only");
const onlyNames = onlyIndex === -1 ? null : process.argv[onlyIndex + 1].split(",");

const viteConfig = await getViteConfig({
   server: { middlewareMode: true, hmr: false },
   appType: "custom",
   logLevel: "error",
})({ command: "serve", mode: "development" });
const vite = await createServer({ ...viteConfig, configFile: false });
const load = (path) => vite.ssrLoadModule(path);

const [
   seo,
   site,
   profileModule,
   projectsModule,
   security,
   disky,
   distribution,
   study,
   runs,
   resume,
   systemContent,
   notFoundModule,
] = await Promise.all([
   load("/src/lib/seo.ts"),
   load("/src/data/site.ts"),
   load("/src/data/profile.ts"),
   load("/src/data/projects.ts"),
   load("/src/data/security.ts"),
   load("/src/data/caseStudies/disky.ts"),
   load("/src/data/caseStudies/distribution.ts"),
   load("/src/data/research/study.ts"),
   load("/src/data/research/runs.ts"),
   load("/src/data/resume.ts"),
   load("/src/components/system/content.ts"),
   load("/src/data/notFound.ts"),
]);

const { profile, hero, headlineOptions } = profileModule;
const { projects } = projectsModule;

const mimeTypes = { ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };

async function dataUri(relativePath) {
   const bytes = await readFile(join(root, relativePath));
   const type = mimeTypes[extname(relativePath)] ?? "application/octet-stream";

   return `data:${type};base64,${bytes.toString("base64")}`;
}

function escapeHtml(text) {
   return String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
}

function shortTitle(path) {
   return seo.pageName(site.routeInfo(path).title);
}

function projectCount() {
   return `${projects.length} projects`;
}

const fontFiles = [
   [
      "Inter Tight",
      "normal",
      400,
      "@fontsource/inter-tight/files/inter-tight-latin-400-normal.woff2",
   ],
   [
      "Inter Tight",
      "normal",
      500,
      "@fontsource/inter-tight/files/inter-tight-latin-500-normal.woff2",
   ],
   [
      "Inter Tight",
      "normal",
      600,
      "@fontsource/inter-tight/files/inter-tight-latin-600-normal.woff2",
   ],
   [
      "Instrument Serif",
      "normal",
      400,
      "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
   ],
   [
      "Instrument Serif",
      "italic",
      400,
      "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
   ],
   ["Geist Mono", "normal", 400, "@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2"],
];

const fontFaces = (
   await Promise.all(
      fontFiles.map(async ([family, style, weight, file]) => {
         const source = await dataUri(join("node_modules", file));

         return `@font-face{font-family:"${family}";font-style:${style};font-weight:${weight};src:url("${source}") format("woff2");}`;
      }),
   )
).join("\n");

const tokens = await readFile(join(root, "src/styles/tokens.css"), "utf8");
const mark = await dataUri("src/assets/brand/mark.png");
const portrait = await dataUri("src/assets/images/portrait.webp");
const frameUri = (seed, frame) =>
   dataUri(join("src/assets/research", runs.getFrame(seed, frame).image));

const baseCss = `
${fontFaces}
${tokens}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;background:var(--surface);color:var(--text);font-family:var(--font-sans);-webkit-font-smoothing:antialiased}
.card{position:absolute;inset:0;padding:56px 64px;display:flex;flex-direction:column;justify-content:space-between}
.brand{display:flex;align-items:center;gap:14px;font-size:22px;font-weight:500;letter-spacing:-0.01em;color:var(--text)}
.brand img{height:30px;width:auto}
.kicker{font-size:22px;font-weight:500;color:var(--text-muted)}
.title{font-weight:600;letter-spacing:-0.035em;line-height:0.98;color:var(--text)}
.serif{font-family:var(--font-serif);font-weight:400;letter-spacing:-0.01em}
.mono{font-family:var(--font-mono);font-variant-numeric:tabular-nums slashed-zero}
.lede{font-size:26px;line-height:1.3;color:var(--text-soft)}
.rule{height:1px;background:var(--rule-strong)}
.plate{background:var(--surface-inset);clip-path:polygon(0 0,calc(100% - 24px) 0,100% 24px,100% 100%,0 100%)}
`;

function brand() {
   return `<div class="brand"><img src="${mark}" alt="" /><span>${escapeHtml(site.siteUrl.replace("https://", ""))}</span></div>`;
}

const aboutHeadline = headlineOptions.find((option) => option.id === "why-it-works").text;

const templates = {
   home: () => ({
      env: "editorial",
      css: `
.panel{position:absolute;top:0;right:0;bottom:0;width:500px;overflow:hidden;background:radial-gradient(circle at 52% 40%,var(--ion-lift) 0,var(--lavender-mineral) 46%,var(--alloy-deep) 100%);clip-path:polygon(64px 0,100% 0,100% 100%,0 100%,0 64px)}
.panel::before{content:"";position:absolute;inset:0;background-image:linear-gradient(var(--alloy-lift) 1px,transparent 1px),linear-gradient(90deg,var(--alloy-lift) 1px,transparent 1px);background-size:40px 40px;opacity:0.55}
.panel img{position:absolute;left:50%;bottom:0;width:590px;transform:translateX(-50%)}
.card{right:500px;padding-right:40px;justify-content:space-between}
.brand{font-size:26px}
.brand img{height:34px}
.name{font-size:132px;line-height:0.92;letter-spacing:-0.045em}
.name b{color:var(--name-period);font-weight:600}
.headline{margin-top:26px;font-size:48px;line-height:1.02;color:var(--text)}
.role{display:flex;align-items:center;gap:18px;font-size:28px;font-weight:500;color:var(--text-soft)}
.trace{position:relative;flex:none;width:44px;height:3px;background:var(--signal)}
.trace::before{content:"";position:absolute;left:-3px;top:50%;width:13px;height:13px;border-radius:50%;background:var(--signal);transform:translateY(-50%)}`,
      body: `
<div class="panel"><img src="${portrait}" alt="" /></div>
<div class="card">
   ${brand()}
   <div>
      <p class="title name">${escapeHtml(profile.firstName)}<br/>${escapeHtml(profile.lastName)}<b>.</b></p>
      <p class="serif headline">${hero.headlineLines.map(escapeHtml).join("<br/>")}</p>
   </div>
   <p class="role"><span class="trace"></span>${escapeHtml(hero.kicker)}</p>
</div>`,
   }),

   about: () => ({
      env: "human",
      css: `
.portrait{position:absolute;left:0;top:0;bottom:0;width:430px;display:flex;align-items:flex-end;justify-content:center;background:var(--surface-inset)}
.portrait img{width:410px}
.card{left:430px;padding-left:56px}
.headline{font-size:66px;line-height:1;font-style:italic;color:var(--text)}
.byline{font-size:22px;color:var(--text-muted)}`,
      body: `
<div class="portrait"><img src="${portrait}" alt="" /></div>
<div class="card">
   ${brand()}
   <div style="display:flex;flex-direction:column;gap:26px">
      <p class="kicker">${escapeHtml(shortTitle("/about"))}</p>
      <p class="serif headline">${escapeHtml(aboutHeadline)}</p>
      <p class="byline">${escapeHtml(profile.name)}, ${escapeHtml(hero.place)}, ${escapeHtml(hero.classYear.toLowerCase())}</p>
   </div>
</div>`,
   }),

   resume: () => ({
      env: "editorial",
      css: `
.sheet{position:absolute;right:64px;top:56px;bottom:0;width:430px;background:var(--surface-raised);box-shadow:0 0 0 1px var(--rule),4px 8px 24px var(--edge-shadow);padding:40px 36px;display:flex;flex-direction:column;gap:18px}
.sheet .title{font-size:30px}
.sheet .line{font-size:15px;color:var(--text-soft)}
.section{font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;border-bottom:1px solid var(--text);padding-bottom:5px}
.bar{height:8px;background:var(--rule);width:var(--w)}
.text{width:560px;display:flex;flex-direction:column;gap:22px}
.big{font-size:88px}`,
      body: `
<div class="sheet">
   <p class="title">${escapeHtml(profile.name)}</p>
   <p class="line">${escapeHtml(resume.resumeHeader.line)}</p>
   ${resume.resumeSections
      .slice(0, 3)
      .map(
         (section) =>
            `<p class="section">${escapeHtml(section.title)}</p><div class="bar" style="--w:92%"></div><div class="bar" style="--w:74%"></div>`,
      )
      .join("")}
</div>
<div class="card">
   ${brand()}
   <div class="text">
      <p class="title big">${escapeHtml(shortTitle("/resume"))}</p>
      <p class="lede">${escapeHtml(site.routeInfo("/resume").description)}</p>
   </div>
</div>`,
   }),

   work: () => ({
      env: "engineering",
      css: `
.list{position:absolute;right:64px;top:56px;width:420px;display:flex;flex-direction:column}
.list li{list-style:none;display:flex;justify-content:space-between;gap:16px;padding:9px 0;border-top:1px solid var(--rule-strong);font-size:19px}
.list li span:last-child{font-family:var(--font-mono);font-size:14px;color:var(--text-muted);padding-top:3px}
.text{width:600px;display:flex;flex-direction:column;gap:22px}
.big{font-size:104px}`,
      body: `
<ol class="list">${projects
         .map(
            (project) =>
               `<li><span>${escapeHtml(project.name)}</span><span>${escapeHtml(project.discipline)}</span></li>`,
         )
         .join("")}</ol>
<div class="card">
   ${brand()}
   <div class="text">
      <p class="kicker">${escapeHtml(projectCount())}</p>
      <p class="title big">${escapeHtml(shortTitle("/work"))}</p>
      <p class="lede">${escapeHtml(site.routeInfo("/work").description)}</p>
   </div>
</div>`,
   }),

   "work-allusion": () => ({
      env: "research",
      css: `
.split{position:absolute;right:64px;top:56px;bottom:56px;width:470px;display:grid;grid-template-columns:1fr 1fr;border-left:1px solid var(--rule-strong)}
.side{padding:0 20px;display:flex;flex-direction:column;gap:10px}
.side h3{font-size:14px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--text-muted)}
.side p{font-size:16px;line-height:1.3;color:var(--text-soft);padding:8px 0;border-top:1px solid var(--rule)}
.boundary{border-left:2px dashed var(--signal)}
.boundary p{color:var(--accent)}
.text{width:560px;display:flex;flex-direction:column;gap:22px}
.big{font-size:84px}`,
      body: `
<div class="split">
   <div class="side"><h3>Client</h3>${security.findings.map((finding) => `<p>${escapeHtml(finding.title)}</p>`).join("")}</div>
   <div class="side boundary"><h3>Server fix</h3>${security.findings.map((finding) => `<p>${escapeHtml(finding.id)} ${escapeHtml(finding.status.join(" and "))}</p>`).join("")}</div>
</div>
<div class="card">
   ${brand()}
   <div class="text">
      <p class="kicker">${escapeHtml(security.caseStudy.kicker)}</p>
      <p class="title big">${escapeHtml(security.caseStudy.title)}</p>
      <p class="lede">${escapeHtml(site.routeInfo("/work/allusion").description)}</p>
   </div>
</div>`,
   }),

   "work-disky": () => ({
      env: "engineering",
      css: `
.ops{position:absolute;right:64px;top:56px;width:430px;display:flex;flex-direction:column}
.ops li{list-style:none;display:grid;grid-template-columns:48px 1fr auto;gap:14px;align-items:baseline;padding:12px 0;border-top:1px solid var(--rule-strong);font-size:20px}
.ops .op{font-family:var(--font-mono);font-size:18px;color:var(--accent)}
.ops .dir{font-family:var(--font-mono);font-size:14px;color:var(--text-muted)}
.text{width:580px;display:flex;flex-direction:column;gap:22px}
.big{font-size:78px}`,
      body: `
<ol class="ops">${disky.opcodes
         .filter((row) => row.inDisky !== "Not implemented")
         .map(
            (row) =>
               `<li><span class="op">${row.opcode}</span><span>${escapeHtml(row.name)}</span><span class="dir">${row.direction === "client-to-gateway" ? "client &#8594; gateway" : "gateway &#8594; client"}</span></li>`,
         )
         .join("")}</ol>
<div class="card">
   ${brand()}
   <div class="text">
      <p class="kicker">${escapeHtml(disky.diskyCaseStudy.kicker)}</p>
      <p class="title big">${escapeHtml(disky.diskyCaseStudy.title)}</p>
      <p class="lede">${escapeHtml(site.routeInfo("/work/disky").description)}</p>
   </div>
</div>`,
   }),

   "work-distribution-network": async () => ({
      env: "editorial",
      css: `
.shot{position:absolute;right:-60px;top:70px;width:620px;box-shadow:0 0 0 1px var(--rule-strong),6px 12px 32px var(--edge-shadow)}
.text{width:560px;display:flex;flex-direction:column;gap:22px}
.big{font-size:74px}`,
      body: `
<img class="shot" src="${await dataUri("src/assets/images/projects/distribution-network.webp")}" alt="" />
<div class="card">
   ${brand()}
   <div class="text">
      <p class="kicker">${escapeHtml(distribution.distributionCaseStudy.kicker)}</p>
      <p class="title big">${escapeHtml(distribution.distributionCaseStudy.title)}</p>
      <p class="lede">${escapeHtml(site.routeInfo("/work/distribution-network").description)}</p>
   </div>
</div>`,
   }),

   research: () => ({
      env: "research",
      css: `
.paper{position:absolute;right:64px;top:56px;width:430px;display:flex;flex-direction:column;gap:14px;padding:28px;border:1px solid var(--rule-strong)}
.paper .label{font-size:15px;color:var(--text-muted)}
.paper .name{font-size:30px;line-height:1.1}
.paper .doi{font-size:16px;color:var(--accent)}
.interests li{list-style:none;font-size:18px;line-height:1.3;color:var(--text-soft);padding:10px 0;border-top:1px solid var(--rule)}
.text{width:580px;display:flex;flex-direction:column;gap:22px}
.big{font-size:104px}`,
      body: `
<div class="paper">
   <p class="label">${escapeHtml(study.citation.type)} · ${escapeHtml(study.citation.publisher)} · ${study.citation.year}</p>
   <p class="serif name">${escapeHtml(study.citation.title)}</p>
   <p class="mono doi">doi:${escapeHtml(study.citation.doi)}</p>
   <ul class="interests">${study.interests.map((interest) => `<li>${escapeHtml(interest)}</li>`).join("")}</ul>
</div>
<div class="card">
   ${brand()}
   <div class="text">
      <p class="title big">${escapeHtml(shortTitle("/research"))}</p>
      <p class="lede">${escapeHtml(site.routeInfo("/research").description)}</p>
   </div>
</div>`,
   }),

   "research-psychedelic-model": async () => {
      const frames = [0, runs.PEAK_FRAME, runs.FINAL_FRAME];
      const sources = await Promise.all(frames.map((frame) => frameUri(0, frame)));

      return {
         env: "research",
         css: `
.frames{display:flex;gap:14px}
.frames figure{display:flex;flex-direction:column;gap:8px}
.frames img{width:200px;height:200px;display:block}
.frames figcaption{font-family:var(--font-mono);font-size:15px;color:var(--text-muted)}
.frames figure.peak img{outline:2px solid var(--signal);outline-offset:3px}
.top{display:flex;justify-content:space-between;align-items:center}
.meta{font-family:var(--font-mono);font-size:16px;color:var(--accent)}
.question{font-size:52px;line-height:1.04;width:470px}
.row{display:flex;justify-content:space-between;align-items:flex-end;gap:36px}`,
         body: `
<div class="card">
   <div class="top">${brand()}<span class="meta">${escapeHtml(study.citation.type)} · doi:${escapeHtml(study.citation.doi)}</span></div>
   <div class="row">
      <p class="serif question">${escapeHtml(study.citation.title)}</p>
      <div class="frames">${frames
         .map(
            (frame, index) =>
               `<figure class="${frame === runs.PEAK_FRAME ? "peak" : ""}"><img src="${sources[index]}" alt="" /><figcaption>${escapeHtml(runs.frameLabel(frame))}</figcaption></figure>`,
         )
         .join("")}</div>
   </div>
</div>`,
      };
   },

   system: () => ({
      env: "editorial",
      css: `
.swatches{position:absolute;right:64px;top:56px;width:440px;display:grid;grid-template-columns:repeat(2,1fr);gap:10px 16px}
.swatch{display:flex;align-items:center;gap:12px;font-size:17px;color:var(--text)}
.chip{flex:none;width:44px;height:44px;box-shadow:inset 0 0 0 1px var(--rule-strong)}
.swatch .mono{font-size:13px;color:var(--text-muted)}
.text{width:600px;display:flex;flex-direction:column;gap:22px}
.big{font-size:92px}`,
      body: `
<div class="swatches">${systemContent.pigments
         .map(
            (pigment) =>
               `<div class="swatch"><span class="chip" style="background:${pigment.hex}"></span><span>${escapeHtml(pigment.name)}<br/><span class="mono">${escapeHtml(pigment.hex)}</span></span></div>`,
         )
         .join("")}</div>
<div class="card">
   ${brand()}
   <div class="text">
      <p class="title big">${escapeHtml(shortTitle("/system"))}</p>
      <p class="lede">${escapeHtml(site.routeInfo("/system").description)}</p>
   </div>
</div>`,
   }),

   "system-reference": () => ({
      env: "editorial",
      css: `
.tokens{position:absolute;right:64px;top:56px;width:420px;display:flex;flex-direction:column}
.token{display:flex;align-items:center;gap:14px;padding:7px 0;border-top:1px solid var(--rule);font-family:var(--font-mono);font-size:16px;color:var(--text)}
.token .chip{flex:none;width:22px;height:22px;box-shadow:inset 0 0 0 1px var(--rule-strong)}
.token .hex{margin-left:auto;color:var(--text-muted)}
.text{width:600px;display:flex;flex-direction:column;gap:22px}
.big{font-size:84px}`,
      body: `
<div class="tokens">${systemContent.pigments
         .map(
            (pigment) =>
               `<div class="token"><span class="chip" style="background:${pigment.hex}"></span><span>${escapeHtml(pigment.token)}</span><span class="hex">${escapeHtml(pigment.hex)}</span></div>`,
         )
         .join("")}</div>
<div class="card">
   ${brand()}
   <div class="text">
      <p class="title big">${escapeHtml(shortTitle("/system/reference"))}</p>
      <p class="lede">${escapeHtml(systemContent.systemPage.statement)}</p>
   </div>
</div>`,
   }),

   404: () => {
      const { notFound } = notFoundModule;

      return {
         env: "editorial",
         css: `
.routes{position:absolute;right:64px;top:56px;width:400px;display:flex;flex-direction:column}
.routes li{list-style:none;display:flex;justify-content:space-between;padding:14px 0;border-top:1px solid var(--rule-strong);font-size:24px;font-weight:600}
.routes li span:last-child{font-family:var(--font-mono);font-size:16px;font-weight:400;color:var(--text-muted);padding-top:6px}
.text{width:600px;display:flex;flex-direction:column;gap:22px}
.big{font-size:84px}`,
         body: `
<ol class="routes">${notFound.destinations
            .map(
               (destination) =>
                  `<li><span>${escapeHtml(destination.label)}</span><span>${escapeHtml(destination.href)}</span></li>`,
            )
            .join("")}</ol>
<div class="card">
   ${brand()}
   <div class="text">
      <p class="kicker"><span class="mono">${escapeHtml(notFound.status)}</span> ${escapeHtml(notFound.statusLabel)}</p>
      <p class="title big">${escapeHtml(notFound.title)}</p>
   </div>
</div>`,
      };
   },
};

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();

try {
   const page = await browser.newPage({
      viewport: { width: seo.OG_IMAGE_WIDTH, height: seo.OG_IMAGE_HEIGHT },
   });

   for (const path of seo.ogRoutes) {
      const name = seo.ogImageName(path);
      const template = templates[name];
      const isSkipped = onlyNames !== null && !onlyNames.includes(name);

      if (isSkipped) {
         continue;
      }

      if (!template) {
         throw new Error(`No Open Graph template for ${path}`);
      }

      const hasAltText = Boolean(site.routeInfo(path).ogImageAlt);

      if (!hasAltText) {
         throw new Error(`No ogImageAlt in src/data/site.ts for ${path}`);
      }

      const { env, css, body } = await template();
      const html = `<!doctype html><html><head><meta charset="utf-8"><style>${baseCss}${css}</style></head><body data-env="${env}">${body}</body></html>`;

      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);

      const file = join(outDir, `${name}.png`);
      await writeFile(file, await page.screenshot({ type: "png" }));
      console.log(`wrote public/og/${name}.png`);
   }
} finally {
   await browser.close();
   await vite.close().catch(() => {});
}

process.exit(0);
