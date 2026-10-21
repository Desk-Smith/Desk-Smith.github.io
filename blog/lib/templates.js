function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

//layout template, root is the relative path from the current page to the index page
function layout({ title, root, content}) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <link rel="stylesheet" href="${root}css/style.css">
</head>
<body>
    <header class="nav-layout">
        <aside class="nav-sidebar"></aside>
        <nav class="navbar">
          <strong><a href="index.html" id="site-header">Desk Smith</a></strong>
          <ul>
            <li><a href="${root}index.html">Homepage</a></li>
            <li><a href="${root}blog/public/index.html">Blog</a></li>
            <li><a href="${root}fun/index.html">Fun Stuff</a></li>
            <li><a href="${root}about.html">About Me</a></li>
            <li><button id="theme-button">◐</button></li>
          </ul>
        </nav>
        <aside class="nav-sidebar"></aside>

    </header>

    <div class="layout">
    <aside class="sidebar"></aside>
    <main class="content">
    ${content}
    </main>
    <aside class="sidebar"></aside>

    </div>
    
    <footer>
    <p><a href="mailto:mr.shuhaoxie@gmail.com">Contact me through mail</a></p>
    <p><a href="https://github.com/Desk-Smith" target="_blank" rel="noopener">Follow me on GitHub</a></p>
    <p>© <span id="current-year">2026</span> Desk Smith</p>
    </footer>
    <script src="${root}js/script.js"></script>
</body>
</html>`;
}

//return page of a single post
function postPage(post) {
    return layout({
        title: `${post.title} - Desk Smith`,
        root: "../../../",
        content: `<article>
        <h1>${escapeHtml(post.title)}</h1>
        <p class="meta"><time>${post.date}</time> · ${post.tags.join(" / ")}</p>
        <div class="post-body">
            ${post.body}
        </div>
    </article>`
    });
}

//index page of the blog
function indexPage(posts) {
    const items = posts
        .map((post) => `
            <li>
            <time>${post.date}</time>
            <a href ="posts/${post.slug}.html">${escapeHtml(post.title)}</a>
            </li>
        `)
        .join("");

    return layout({
        title: "Blog - Desk Smith",
        root: "../../",
        content: `<h1>All Posts</h1>
        <ul class="post-list">
            ${items}
        </ul>`
    });
}

module.exports = { postPage, indexPage };