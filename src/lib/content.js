const fs = require("fs");
const path = require("path");
// marked is ESM-only; require() loads it on Node 20.19+ / 22.12+
const { marked } = require("marked");
const { processHeadings } = require("./headings");

// Split a source file into its front matter (key: value lines between ---) and body
function parseFile(file) {
    // drop a UTF-8 BOM (some Windows editors add one), normalize line endings
    const text = fs.readFileSync(file, "utf-8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
    const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) {
        throw new Error(`Missing front matter: ${file}`);
    }

    const meta = {};
    for (const line of match[1].split("\n")) {
        const colon = line.indexOf(":");
        if (colon === -1) continue;
        const key = line.slice(0, colon).trim();
        meta[key] = line.slice(colon + 1).trim();
    }

    return { meta, body: match[2].trim() };
}

// Plain text of the first <p> in a post body, for the excerpt on the blog index.
// Tags are stripped; entities stay as they are, since the text goes back into HTML.
function firstParagraph(body) {
    const match = body.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    return match ? match[1].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim() : "";
}

// Read all blog posts from dir, newest first.
// A post is <slug>.md (Markdown, GitHub flavor) or <slug>.html; both start with the
// same front matter. The slug becomes the URL: blog/<slug>.html.
function loadPosts(dir) {
    const seen = new Map();
    return fs
        .readdirSync(dir)
        .filter((name) => name.endsWith(".md") || name.endsWith(".html"))
        .map((name) => {
            const ext = path.extname(name);
            const slug = path.basename(name, ext);
            if (seen.has(slug)) {
                throw new Error(`Two posts with the slug "${slug}": ${seen.get(slug)} and ${name}`);
            }
            seen.set(slug, name);

            const parsed = parseFile(path.join(dir, name));
            const meta = parsed.meta;
            const body = ext === ".md" ? marked.parse(parsed.body) : parsed.body;
            // ids and "#" links on h2/h3, plus the list for the table of contents
            const sections = processHeadings(body);
            // "lang:" in the front matter, e.g. zh-CN; posts without it are English
            const lang = meta.lang || "en";
            if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(lang)) {
                throw new Error(`${name}: "lang: ${lang}" is not a language code (examples: en, zh-CN, zh-TW, ja)`);
            }
            return {
                slug,
                title: meta.title || "Untitled",
                date: meta.date || "2026-01-01",
                tags: meta.tags ? meta.tags.split(",").map((t) => t.trim()) : [],
                lang,
                // HTML text for the index card: "summary:" in the front matter (plain
                // text, so escaped here) wins over the post's first paragraph
                summary: meta.summary
                    ? meta.summary.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
                    : firstParagraph(body),
                body: sections.html,
                headings: sections.headings,
            };
        })
        // newest first; same-day posts by slug, so the order (and previous/next) doesn't
        // depend on how the OS happens to list files (Windows and Linux differ)
        .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

// Read all pages under dir (recursively); `file` is the output path, e.g. "fun/index.html"
function loadPages(dir) {
    return fs
        .readdirSync(dir, { recursive: true })
        .map((name) => name.split(path.sep).join("/"))
        .filter((name) => name.endsWith(".html"))
        .map((name) => {
            const { meta, body } = parseFile(path.join(dir, name));
            return { file: name, title: meta.title, nav: meta.nav, body };
        });
}

module.exports = { loadPosts, loadPages };
