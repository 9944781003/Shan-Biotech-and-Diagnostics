import { readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const BASE_URL = "https://shanbiotech.com";
const EXCLUDED_HTML = new Set(["404.html"]);

function xmlEscape(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

function urlFor(relativePath) {
  if (relativePath === "index.html") return `${BASE_URL}/`;
  return `${BASE_URL}/${encodeURI(relativePath)}`;
}

async function main() {
  const htmlFiles = (await readdir(ROOT))
    .filter((name) => name.endsWith(".html") && !EXCLUDED_HTML.has(name))
    .sort();

  const pdfFiles = (await walk(path.join(ROOT, "assets", "pdf")))
    .filter((file) => file.toLowerCase().endsWith(".pdf"));

  const uniquePdfs = new Map();
  for (const file of pdfFiles) {
    const relative = path.relative(ROOT, file).split(path.sep).join("/");
    const key = slug(path.basename(file, ".pdf"));
    const depth = relative.split("/").length;
    const current = uniquePdfs.get(key);
    if (!current || depth < current.depth) {
      uniquePdfs.set(key, { relative, depth });
    }
  }

  const entries = [
    ...htmlFiles.map((name) => ({ relative: name, priority: name === "index.html" ? "1.0" : "0.8", changefreq: name === "index.html" ? "weekly" : "monthly" })),
    ...[...uniquePdfs.values()].map(({ relative }) => ({ relative, priority: "0.5", changefreq: "yearly" })),
  ];

  const urls = [];
  for (const entry of entries) {
    const filePath = path.join(ROOT, entry.relative);
    const info = await stat(filePath);
    urls.push({
      loc: urlFor(entry.relative),
      lastmod: info.mtime.toISOString().slice(0, 10),
      changefreq: entry.changefreq,
      priority: entry.priority,
    });
  }

  urls.sort((a, b) => a.loc.localeCompare(b.loc));

  const body = urls
    .map(
      (url) => `  <url>
    <loc>${xmlEscape(url.loc)}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;

  await writeFile(path.join(ROOT, "sitemap.xml"), xml, "utf8");
  console.log(`Generated sitemap.xml with ${urls.length} URLs (${htmlFiles.length} pages, ${uniquePdfs.size} PDFs).`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
