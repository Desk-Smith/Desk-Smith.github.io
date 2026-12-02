const fs = require("fs");
const path = require("path");

// Split a source file into its front matter (key: value lines between ---) and body
function parseFile(file) {
    const text = fs.readFileSync(file, "utf-8").replace(/\r\n/g, "\n");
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

// Read all blog posts from dir, newest first
function loadPosts(dir) {
    return fs
        .readdirSync(dir)
        .filter((name) => name.endsWith(".html"))
        .map((name) => {
            const { meta, body } = parseFile(path.join(dir, name));
            return {
                slug: path.basename(name, ".html"),
                title: meta.title || "Untitled",
                date: meta.date || "2026-01-01",
                tags: meta.tags ? meta.tags.split(",").map((t) => t.trim()) : [],
                body,
            };
        })
        .sort((a, b) => b.date.localeCompare(a.date));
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
