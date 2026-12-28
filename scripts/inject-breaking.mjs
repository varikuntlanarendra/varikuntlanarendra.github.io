// Runs before every build (npm "prebuild"). The daily export rewrites the search
// index, sitemaps and RSS feed, so this puts the breaking stories back in them.
// Safe to run any number of times.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dir = path.join(root, "content", "breaking");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const write = (p, s) => {
  if (read(p) !== s) fs.writeFileSync(path.join(root, p), s);
};
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const site = JSON.parse(read("content/site.json"));
const stories = (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")))
  .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  .map((a) => {
    const date = new Date(a.publishedAt).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const section = site.sections.find((s) => s.slug === a.sectionSlug);
    if (!section) throw new Error(`${a.slug}: unknown section "${a.sectionSlug}"`);
    return { ...a, date, section, url: `${site.siteUrl}/article/${date}/${a.slug}/` };
  });

const index = JSON.parse(read("public/data/search-index.json")).filter((e) => !e.breaking);
const entries = stories.map((a, i) => ({
  id: -(i + 1),
  breaking: true,
  editionDate: a.date,
  dayOfWeek: new Date(`${a.date}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    timeZone: "UTC",
  }),
  pageNumber: 0,
  sectionSlug: a.sectionSlug,
  sectionName: a.section.name,
  sectionAccent: a.section.accentColor,
  slug: a.slug,
  headline: a.headline,
  byline: a.byline,
  bureau: null,
  dateline: a.place,
  bodyExcerpt: a.body.slice(0, 220),
  searchBody: a.body.replace(/\s+/g, " ").slice(0, 1200),
}));
write("public/data/search-index.json", JSON.stringify([...entries, ...index]));

const START = "<!--breaking-->";
const END = "<!--/breaking-->";
function inject(file, before, items) {
  let xml = read(file);
  const from = xml.indexOf(START);
  if (from >= 0) xml = xml.slice(0, from) + xml.slice(xml.indexOf(END) + END.length);
  if (items.length) {
    const at = xml.indexOf(before);
    if (at < 0) throw new Error(`${file}: cannot find ${before}`);
    xml = `${xml.slice(0, at)}${START}${items.join("")}${END}${xml.slice(at)}`;
  }
  write(file, xml);
}

inject("public/sitemap.xml", "</urlset>", stories.map((a) =>
  `<url><loc>${esc(a.url)}</loc><lastmod>${a.updatedAt}</lastmod><priority>0.9</priority></url>`
));
// Google News only takes stories from the last two days.
inject("public/news-sitemap.xml", "</urlset>", stories
  .filter((a) => Date.now() - Date.parse(a.publishedAt) < 2 * 86400_000)
  .map((a) =>
    `<url><loc>${esc(a.url)}</loc><news:news><news:publication><news:name>The Kurnool Herald</news:name><news:language>en</news:language></news:publication><news:publication_date>${a.publishedAt}</news:publication_date><news:title>${esc(a.headline)}</news:title></news:news></url>`
  ));
inject("public/rss.xml", "</channel>", stories.slice(0, 20).map((a) =>
  `<item><title>${esc(a.headline)}</title><link>${esc(a.url)}</link><guid isPermaLink="true">${esc(a.url)}</guid><pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate><category>${esc(a.section.name)}</category><description>${esc(a.body.slice(0, 280))}...</description></item>`
));

console.log(`Breaking stories included: ${stories.length}`);
