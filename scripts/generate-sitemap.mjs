import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteOrigin = (process.env.VITE_PUBLIC_SITE_URL || "https://learn.cloopapp.com").replace(/\/+$/, "");
const apiBase = (
  process.env.SEO_API_BASE_URL ||
  process.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:4000"
).replace(/\/+$/, "");
const outputPath = path.resolve(__dirname, "../public/sitemap.xml");

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildStaticFallbackEntries() {
  const today = new Date().toISOString().slice(0, 10);
  return [
    { loc: `${siteOrigin}/`, lastmod: today, changefreq: "weekly", priority: "1.0" },
    { loc: `${siteOrigin}/curriculum`, lastmod: today, changefreq: "weekly", priority: "0.9" },
    { loc: `${siteOrigin}/about`, lastmod: today, changefreq: "monthly", priority: "0.8" },
    { loc: `${siteOrigin}/support`, lastmod: today, changefreq: "monthly", priority: "0.6" },
    { loc: `${siteOrigin}/contact`, lastmod: today, changefreq: "monthly", priority: "0.6" },
    { loc: `${siteOrigin}/signup`, lastmod: today, changefreq: "monthly", priority: "0.7" },
    { loc: `${siteOrigin}/privacy`, lastmod: today, changefreq: "yearly", priority: "0.3" },
    { loc: `${siteOrigin}/terms`, lastmod: today, changefreq: "yearly", priority: "0.3" },
  ];
}

async function fetchEntriesFromApi() {
  const res = await fetch(`${apiBase}/api/public/curriculum/sitemap-data`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  if (!Array.isArray(data.entries) || data.entries.length === 0) {
    throw new Error("Empty sitemap-data payload");
  }
  return data.entries;
}

async function fetchEntriesFromLocalBackendPrisma() {
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const backendRoot = path.resolve(__dirname, "../../backend");
  if (!fs.existsSync(path.join(backendRoot, "api/curriculum/public-curriculum.js"))) {
    return null;
  }
  require(path.join(backendRoot, "node_modules/dotenv")).config({
    path: path.join(backendRoot, ".env"),
  });
  const express = require(path.join(backendRoot, "node_modules/express"));
  const prisma = require(path.join(backendRoot, "lib/prisma"));
  const { createPublicCurriculumRouter } = require(path.join(
    backendRoot,
    "api/curriculum/public-curriculum.js"
  ));

  const app = express();
  app.use("/", createPublicCurriculumRouter({ prisma }));
  const server = app.listen(0);
  try {
    const addr = server.address();
    const res = await fetch(`http://127.0.0.1:${addr.port}/sitemap-data`);
    if (!res.ok) throw new Error(`Local sitemap-data HTTP ${res.status}`);
    const json = await res.json();
    return json.entries || null;
  } finally {
    server.close();
    await prisma.$disconnect().catch(() => {});
  }
}

async function main() {
  let entries = null;
  let source = "fallback";

  try {
    entries = await fetchEntriesFromApi();
    source = `api (${apiBase})`;
  } catch {
    try {
      entries = await fetchEntriesFromLocalBackendPrisma();
      if (entries?.length) source = "backend-prisma";
    } catch {
      entries = null;
    }
  }

  if (!entries || entries.length === 0) {
    if (fs.existsSync(outputPath)) {
      console.log(`[seo] Keeping existing sitemap at ${outputPath} (API/DB unreachable)`);
      return;
    }
    entries = buildStaticFallbackEntries();
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    ),
    "</urlset>",
    "",
  ].join("\n");

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, xml, "utf8");
  console.log(`[seo] Wrote ${entries.length} URLs to ${outputPath} (source: ${source})`);
}

main().catch((err) => {
  console.error("[seo] Sitemap generation failed:", err);
  process.exit(1);
});
