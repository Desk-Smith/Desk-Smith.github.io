const fs = require("fs");
const path = require("path");
const { loadPosts } = require("./lib/posts");
const { postPage, indexPage } = require("./lib/templates");
 
const OUT = "public";

//write a file to the output directory
function write(file, html) {
    const target = path.join(OUT, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, html);
    console.log("Written:", target);;
}

//reload
fs.rmSync(OUT, { recursive: true, force: true });

//load posts
const posts = loadPosts("articles");
console.log(`Loaded ${posts.length} posts.`);

//write index page
write("index.html", indexPage(posts));

//write each post page
for (const post of posts) {
    write(`posts/${post.slug}.html`, postPage(post));
}

console.log("Build completed.");