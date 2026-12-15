// Gera a pasta dist/ a partir de src/, substituindo os {{marcadores}} pelos valores de site.config.json.
// Sem dependências. Uso: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, extname, relative, sep } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const src = join(root, "src"), dist = join(root, "dist");
const cfg = JSON.parse(readFileSync(join(root, "site.config.json"), "utf8"));
const warn = [];

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const siteUrl = (cfg.siteUrl || (vercelHost ? "https://" + vercelHost : "https://cortex-site.vercel.app")).replace(/\/+$/, "");
if (!cfg.siteUrl && !vercelHost) warn.push("siteUrl vazio: no computador usa-se um endereço de exemplo. Na Vercel é preenchido sozinho com o endereço do projeto.");
if (/^2580{6,}$/.test(cfg.whatsapp)) warn.push("whatsapp ainda é o valor de exemplo (só dígitos, com indicativo, ex.: 258841234567).");
if (!cfg.legalName || !cfg.taxId) warn.push("legalName e taxId vazios: as páginas legais mostram só o nome público. Preenche-os assim que tiveres o nome legal e o NUIT.");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const hash = (f) => createHash("sha256").update(readFileSync(join(src, f))).digest("hex").slice(0, 8);
const now = new Date();
const months = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const expires = new Date(now.getTime() + 330 * 864e5).toISOString().replace(/\.\d+Z$/, "Z");

const jsonld = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/#organizacao`,
      name: cfg.brand,
      url: siteUrl + "/",
      logo: `${siteUrl}/assets/img/icon-512.png`,
      image: `${siteUrl}/assets/img/og-image.png`,
      description: "Websites e software à medida para pequenas empresas.",
      email: cfg.email,
      telephone: "+" + cfg.whatsapp,
      ...(cfg.instagramUrl ? { sameAs: [cfg.instagramUrl] } : {}),
      address: { "@type": "PostalAddress", addressLocality: "Maputo", addressCountry: "MZ" },
      areaServed: ["Moçambique", "Portugal"],
      serviceType: ["Desenvolvimento de websites", "Desenvolvimento de software à medida"],
      founder: { "@type": "Person", name: cfg.founder },
      knowsLanguage: "pt-PT"
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl + "/",
      name: cfg.brand,
      inLanguage: "pt-PT",
      publisher: { "@id": `${siteUrl}/#organizacao` }
    }
  ]
}).replace(/</g, "\\u003c");

const phoneDigits = String(cfg.phone || cfg.whatsapp).replace(/[^\d+]/g, "");
const telHref = `tel:${phoneDigits.startsWith("+") ? phoneDigits : "+" + phoneDigits}`;

const tokens = {
  BRAND: cfg.brand, SITE_URL: siteUrl, FOUNDER: cfg.founder, EMAIL: cfg.email,
  PHONE: cfg.phone || "+" + cfg.whatsapp, TEL_URL: telHref,
  WA_URL: `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(cfg.whatsappMessage)}`,
  INSTAGRAM_URL: cfg.instagramUrl || "",
  ADMITA_URL: cfg.admitaUrl, FASHION_URL: cfg.fashionUrl, OWNER: cfg.legalName || cfg.founder, LAW: cfg.law,
  TAX_SENTENCE: cfg.taxId ? `, com o número de identificação fiscal ${esc(cfg.taxId)}` : "",
  ADDRESS_SENTENCE: cfg.address ? `, com sede em ${esc(cfg.address)}` : "",
  TAX_LI: cfg.taxId ? `<li>Número de identificação fiscal: ${esc(cfg.taxId)}</li>` : "",
  ADDR_LI: cfg.address ? `<li>Morada: ${esc(cfg.address)}</li>` : "",
  YEAR: String(now.getFullYear()), UPDATED: `${now.getDate()} de ${months[now.getMonth()]} de ${now.getFullYear()}`,
  EXPIRES: expires, JSONLD: jsonld,
  CSS_V: hash("assets/css/styles.css"), JS_V: hash("assets/js/main.js")
};

const textExt = new Set([".html", ".txt", ".xml", ".webmanifest"]);
const partial = (n) => readFileSync(join(src, "partials", n + ".html"), "utf8");

function render(text, page) {
  let out = text.replace(/\{\{>\s*(\w+)\s*\}\}/g, (_, n) => partial(n).trimEnd());
  const t = { ...tokens, CANON: siteUrl + page };
  out = out.replace(/\{\{(\w+)\}\}/g, (m, k) => {
    if (!(k in t)) { warn.push(`Marcador desconhecido: ${m} em ${page}`); return m; }
    return ["JSONLD","CSS_V","JS_V","SITE_URL","TEL_URL","WA_URL","INSTAGRAM_URL","ADMITA_URL","FASHION_URL","TAX_SENTENCE","ADDRESS_SENTENCE","TAX_LI","ADDR_LI"].includes(k) ? t[k] : esc(t[k]);
  });
  return out;
}

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
const pages = [];
for (const file of walk(src)) {
  const rel = relative(src, file).split(sep).join("/");
  if (rel.startsWith("partials/")) continue;
  const out = join(dist, rel);
  mkdirSync(join(out, ".."), { recursive: true });
  if (textExt.has(extname(file)) || rel.endsWith("security.txt")) {
    const page = rel === "index.html" ? "/" : "/" + rel.replace(/\.html$/, "");
    writeFileSync(out, render(readFileSync(file, "utf8"), page));
    if (rel.endsWith(".html") && rel !== "404.html") pages.push(page);
  } else cpSync(file, out);
}

const day = now.toISOString().slice(0, 10);
writeFileSync(join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.sort().map((p) => `  <url><loc>${siteUrl}${p === "/" ? "/" : p}</loc><lastmod>${day}</lastmod></url>`).join("\n") +
  `\n</urlset>\n`);

console.log(`Build concluído: ${pages.length} páginas em dist/`);
if (warn.length) { console.log("\nAVISOS (resolve antes de publicar):"); warn.forEach((w) => console.log(" - " + w)); }
