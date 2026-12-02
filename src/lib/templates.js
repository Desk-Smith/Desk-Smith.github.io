function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

const NAV = [
    { id: "home", label: "Homepage", href: "index.html" },
    { id: "blog", label: "Blog", href: "blog/index.html" },
    { id: "fun", label: "Fun Stuff", href: "fun/index.html" },
    { id: "about", label: "About Me", href: "about.html" },
];

// Shared page shell.
// root: relative path from the current page back to the site root ("", "../", ...)
// nav:  id of the NAV item to mark as the current page
function layout({ title, root, nav, content }) {
    const fullTitle = title ? `${title} - Desk Smith` : "Desk Smith";
    const navItems = NAV.map((item) => {
        const current = item.id === nav ? ' aria-current="page"' : "";
        return `<li><a href="${root}${item.href}"${current}>${item.label}</a></li>`;
    }).join("\n            ");

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(fullTitle)}</title>
    <link rel="stylesheet" href="${root}css/style.css">
    <!-- lets the CSS collapse the mobile menu only when the script that opens it can run -->
    <script>document.documentElement.classList.add("js");</script>
</head>
<body>
    <header class="nav-layout">
        <aside class="nav-sidebar"></aside>
        <nav class="navbar">
          <strong><a href="${root}index.html" id="site-header">Desk Smith</a></strong>
          <div class="nav-menu">
            <ul id="nav-links">
            ${navItems}
            </ul>
            <button id="theme-button" type="button" aria-label="Toggle dark mode">◐</button>
          </div>
          <button id="nav-toggle" type="button" aria-controls="nav-links" aria-expanded="false" aria-label="Menu">
            <span class="nav-toggle-bars"></span>
          </button>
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
</html>
`;
}

// A hand-written page from src/pages
function page(p, root) {
    return layout({ title: p.title, root, nav: p.nav, content: p.body });
}

// A single blog post
function postPage(post, root) {
    return layout({
        title: post.title,
        root,
        nav: "blog",
        content: `<article>
    <h1>${escapeHtml(post.title)}</h1>
    <p class="meta"><time>${post.date}</time> · ${post.tags.map(escapeHtml).join(" / ")}</p>
    <div class="post-body">
${post.body}
    </div>
</article>`,
    });
}

// The blog's post list
function blogIndexPage(posts, root) {
    const items = posts
        .map((post) => `
    <li>
        <time>${post.date}</time>
        <a href="${post.slug}.html">${escapeHtml(post.title)}</a>
    </li>`)
        .join("");

    return layout({
        title: "Blog",
        root,
        nav: "blog",
        content: `<h1>All Posts</h1>
<ul class="post-list">${items}
</ul>`,
    });
}

module.exports = { page, postPage, blogIndexPage };
