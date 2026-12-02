// Builds the whole site into dist/:
//   static/      -> copied as-is (css, js, fonts, images)
//   src/pages/   -> each page wrapped in the shared layout
//   src/posts/   -> dist/blog/<slug>.html, plus dist/blog/index.html
const fs = require("fs");
const path = require("path");
const { loadPosts, loadPages } = require("./src/lib/content");
const { page, postPage, blogIndexPage } = require("./src/lib/templates");

const STATIC = path.join(__dirname, "static");
const PAGES = path.join(__dirname, "src", "pages");
const POSTS = path.join(__dirname, "src", "posts");
const OUT = path.join(__dirname, "dist");

// Relative path from an output file back to the site root, e.g. "blog/x.html" -> "../"
function rootFor(file) {
    return "../".repeat(file.split("/").length - 1);
}

// Write html to dist/<file>; `file` uses forward slashes
function write(file, render) {
    const target = path.join(OUT, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, render(rootFor(file)));
    console.log("Written:", file);
}

// Read and parse everything first: a broken post (bad front matter, Markdown error)
// stops the build here, before dist/ is touched, so the last good build stays.
const pages = loadPages(PAGES);
const posts = loadPosts(POSTS);

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(STATIC, OUT, { recursive: true });

for (const p of pages) {
    write(p.file, (root) => page(p, root));
}

write("blog/index.html", (root) => blogIndexPage(posts, root));
// posts are newest first: the previous (older) post comes after, the next (newer) before
posts.forEach((post, i) => {
    const neighbors = { prev: posts[i + 1], next: posts[i - 1] };
    write(`blog/${post.slug}.html`, (root) => postPage(post, root, neighbors));
});

console.log(`Build completed: ${posts.length} posts.`);
