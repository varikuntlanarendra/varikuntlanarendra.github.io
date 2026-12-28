// Adds or updates one breaking story:  node scripts/add-breaking.mjs story.json
//
// story.json:
// {
//   "section": "andhra-pradesh",            national | international | andhra-pradesh | telangana
//   "headline": "...",
//   "body": "First paragraph.\n\nSecond paragraph.",   or "bodyFile": "story.txt"
//   "subhead": "...", "byline": "...", "place": "Kurnool",            optional
//   "images": [{ "file": "photo1.jpg", "caption": "..." }],           optional, first one leads
//   "youtube": "https://youtu.be/...",                                optional
//   "tickerText": "...",                    optional, the headline is used without it
//   "replacesTickerId": "custom-11",        optional, short ticker line this story replaces
//   "slug": "breaking-...",                 only to update a story that is already there
//   "publishedAt" / "updatedAt" / "featuredUntil": ISO times, optional
// }
// File paths are relative to story.json. An update keeps every field left out.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SECTIONS = ["national", "international", "andhra-pradesh", "telangana"];
const root = path.resolve(import.meta.dirname, "..");
const contentDir = path.join(root, "content", "breaking");

function fail(msg) {
  console.error(`Not added: ${msg}`);
  process.exit(1);
}

function youtubeId(input) {
  if (/^[\w-]{11}$/.test(input)) return input;
  let url;
  try {
    url = new URL(input);
  } catch {
    fail(`not a YouTube link: ${input}`);
  }
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  let id = null;
  if (host === "youtu.be") id = parts[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = ["shorts", "live", "embed"].includes(parts[0]) ? parts[1] : url.searchParams.get("v");
  }
  if (!id || !/^[\w-]{11}$/.test(id)) fail(`cannot find a video in this link: ${input}`);
  return id;
}

function slugify(s) {
  const base = s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return `breaking-${base.length > 70 ? base.slice(0, 70).replace(/-[^-]*$/, "") : base}`;
}

function time(value, name) {
  const ms = Date.parse(value);
  if (Number.isNaN(ms)) fail(`${name} is not a valid time: ${value}`);
  return new Date(ms).toISOString();
}

/** End of that day in India, or 12 hours later if that gives the story longer. */
function defaultFeaturedUntil(iso) {
  const day = new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const endOfDay = Date.parse(`${day}T00:00:00+05:30`) + 86400_000;
  return new Date(Math.max(endOfDay, Date.parse(iso) + 12 * 3600_000)).toISOString();
}

const specPath = process.argv[2];
if (!specPath) fail("give the path of a story.json");
const spec = JSON.parse(fs.readFileSync(specPath, "utf8").replace(/^\uFEFF/, ""));
const fromSpec = (p) => path.resolve(path.dirname(specPath), p);

const slug = spec.slug || slugify(spec.headline || "");
if (!/^breaking-[a-z0-9-]+$/.test(slug)) fail("a headline is needed (or a slug that starts with breaking-)");
const file = path.join(contentDir, `${slug}.json`);
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
if (spec.slug && !old) fail(`there is no story called ${slug} to update`);
const keep = (value, name) => (value === undefined ? (old?.[name] ?? null) : value || null);

const sectionSlug = spec.section ?? old?.sectionSlug;
if (!SECTIONS.includes(sectionSlug)) fail(`section must be one of ${SECTIONS.join(", ")}`);
const headline = (spec.headline ?? old?.headline ?? "").trim();
if (!headline) fail("the headline is missing");

let body = spec.bodyFile ? fs.readFileSync(fromSpec(spec.bodyFile), "utf8") : (spec.body ?? old?.body ?? "");
body = body.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
// Pasted text often has one line per paragraph with no blank lines between them.
if (!/\n\s*\n/.test(body)) body = body.replace(/\n/g, "\n\n");
body = body.replace(/\n\s*\n/g, "\n\n");
if (!body) fail("the article text is missing");

let images = old?.images ?? [];
let shareImageKey = old?.shareImageKey ?? null;
if (spec.images) {
  images = [];
  shareImageKey = null;
  const missing = spec.images.filter((i) => !fs.existsSync(fromSpec(i.file)));
  if (missing.length) fail(`photo not found: ${missing.map((i) => i.file).join(", ")}`);
  const outDir = path.join(root, "public", "media", "breaking", slug);
  fs.mkdirSync(outDir, { recursive: true });
  for (const [i, img] of spec.images.entries()) {
    const input = fs.readFileSync(fromSpec(img.file));
    // The name follows the photo, because phones keep saved copies of a file name.
    const hash = crypto.createHash("sha1").update(input).digest("hex").slice(0, 10);
    await sharp(input)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(outDir, `${hash}.webp`));
    images.push({ key: `breaking/${slug}/${hash}.webp`, caption: img.caption || null });
    if (i === 0) {
      await sharp(input)
        .rotate()
        .resize({ width: 1200, height: 630, fit: "cover", position: "attention" })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 76, mozjpeg: true })
        .toFile(path.join(outDir, `share-${hash}.jpg`));
      shareImageKey = `breaking/${slug}/share-${hash}.jpg`;
    }
  }
}

const now = new Date().toISOString();
const updatedAt = spec.updatedAt ? time(spec.updatedAt, "updatedAt") : now;
const publishedAt = spec.publishedAt
  ? time(spec.publishedAt, "publishedAt")
  : (old?.publishedAt ?? updatedAt);
if (Date.parse(updatedAt) < Date.parse(publishedAt)) fail("updatedAt is before publishedAt");

const article = {
  slug,
  sectionSlug,
  headline,
  subhead: keep(spec.subhead, "subhead"),
  byline: keep(spec.byline, "byline"),
  place: keep(spec.place, "place"),
  body,
  images,
  shareImageKey,
  youtubeId: spec.youtube === undefined ? (old?.youtubeId ?? null) : spec.youtube ? youtubeId(spec.youtube) : null,
  tickerText: keep(spec.tickerText, "tickerText"),
  replacesTickerId: keep(spec.replacesTickerId, "replacesTickerId"),
  publishedAt,
  updatedAt,
  featuredUntil: spec.featuredUntil ? time(spec.featuredUntil, "featuredUntil") : defaultFeaturedUntil(updatedAt),
};

fs.mkdirSync(contentDir, { recursive: true });
fs.writeFileSync(file, `${JSON.stringify(article, null, 2)}\n`);
const day = new Date(publishedAt).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
console.log(`${old ? "Updated" : "Added"}: /article/${day}/${slug}/`);
console.log(`Featured until: ${new Date(article.featuredUntil).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST`);
