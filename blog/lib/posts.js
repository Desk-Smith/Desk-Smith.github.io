const fs = require("fs");
const path = require("path");

//read a post file and parse its metadata and body
function parsePost(file) {
    const text = fs.readFileSync(file, "utf-8").replace(/\r\n/g, "\n");
    const match = text.match(/^---\n([\s\S]+?)\n---\n([\s\S]*)$/);
    if (!match) {
        throw new Error(`Invalid post format: ${file}`);
    }

    const meta = {};
    for (const line of match[1].split("\n")) {
        const colon = line.indexOf(":");
        if (colon === -1) continue;
        const key = line.slice(0, colon).trim();
        meta[key] = line.slice(colon + 1).trim();
    }

    return {
        slug: path.basename(file, path.extname(file)),
        title: meta.title || "Untitled",
        date: meta.date || "2026-01-01",
        tags: meta.tags ? meta.tags.split(",").map((t) => t.trim()) : [],
        body: match[2].trim(),
    };
}

//read all posts from the posts directory
function loadPosts(dir) {
    return fs
        .readdirSync(dir)
        .filter((name) => name.endsWith(".html"))
        .map((name) => parsePost(path.join(dir, name)))
        .sort((a, b) => b.date.localeCompare(a.date));
}

module.exports = { loadPosts };