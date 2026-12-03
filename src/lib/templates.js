const { tocHtml } = require("./headings");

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

// lang="xx" attribute, only where it differs from the language around it
function langAttr(lang, around = "en") {
    return lang && lang !== around ? ` lang="${lang}"` : "";
}

// Shared page shell.
// root: relative path from the current page back to the site root ("", "../", ...)
// nav:  id of the NAV item to mark as the current page
// lang: language of the page content (a post can set it); header and footer stay English
function layout({ title, root, nav, content, lang = "en" }) {
    const fullTitle = title ? `${title} - Desk Smith` : "Desk Smith";
    const navItems = NAV.map((item) => {
        const current = item.id === nav ? ' aria-current="page"' : "";
        // the span carries the halftone underline, so it is as wide as the text
        return `<li><a href="${root}${item.href}"${current}><span class="nav-label">${item.label}</span></a></li>`;
    }).join("\n            ");

    return `<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(fullTitle)}</title>
    <!-- the SVG switches to the dark-mode blue on a dark browser theme; the 32px PNG is for
         browsers without SVG icons (listed first, with sizes, so the others pick the SVG),
         the 180px one for iOS home-screen bookmarks -->
    <link rel="icon" href="${root}favicon-32.png" type="image/png" sizes="32x32">
    <link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
    <link rel="stylesheet" href="${root}css/style.css">
    <!-- Runs before the page is drawn:
         - "js" lets the CSS collapse the mobile menu only when the script that opens it can run
         - "dark" applies the saved theme (or the system's, if none was chosen) so pages don't flash light -->
    <script>
        (function () {
            var root = document.documentElement;
            root.classList.add("js");
            var theme = null;
            try { theme = localStorage.getItem("theme"); } catch (e) {}
            if (theme === "dark" || (!theme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
                root.classList.add("dark");
            }
        })();
    </script>
</head>
<body>
    <header class="nav-layout"${langAttr("en", lang)}>
        <aside class="nav-sidebar"></aside>
        <nav class="navbar">
          <strong><a href="${root}index.html" id="site-header">Desk Smith</a></strong>
          <div class="nav-menu">
            <ul id="nav-links">
            ${navItems}
            </ul>
            <button id="theme-button" type="button" aria-label="Dark mode" aria-pressed="false">
              <!-- shows the mode a click switches to: moon in light mode, sun in dark mode -->
              <svg class="icon icon-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>
              </svg>
              <svg class="icon icon-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <circle cx="12" cy="12" r="5"/>
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
              </svg>
            </button>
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

    <!-- Mirrors the header: same spacers, so the row lines up with the content column -->
    <footer class="site-footer"${langAttr("en", lang)}>
        <div class="nav-sidebar"></div>
        <div class="footer-row">
            <p class="footer-copy">© <span id="current-year">2026</span> Desk Smith</p>
            <ul class="footer-links">
                <li><a href="mailto:mr.shuhaoxie@gmail.com"><span class="nav-label">Email</span></a></li>
                <li><a href="https://github.com/Desk-Smith" target="_blank" rel="noopener"><span class="nav-label">GitHub</span></a></li>
            </ul>
        </div>
        <div class="nav-sidebar"></div>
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

// Previous (older) / next (newer) post links, just above the footer. Either may be
// missing at the ends of the list; the next link stays in the right column regardless.
function postNav({ prev, next }, pageLang) {
    if (!prev && !next) return "";
    const link = (post, rel, label) => `
    <a class="card post-nav-link post-nav-${rel}" href="${post.slug}.html" rel="${rel}">
        <span class="post-nav-label">${label}</span>
        <span class="post-nav-title"${langAttr(post.lang)}>${escapeHtml(post.title)}</span>
    </a>`;
    return `
<nav class="post-nav" aria-label="More posts"${langAttr("en", pageLang)}>${prev ? link(prev, "prev", '<span aria-hidden="true">←</span> Previous') : ""}${next ? link(next, "next", 'Next <span aria-hidden="true">→</span>') : ""}
</nav>`;
}

// A single blog post. The table of contents comes before the body in the HTML (so it
// sits above it on narrow screens); on wide screens CSS moves it to a column beside it.
function postPage(post, root, neighbors = {}) {
    const toc = tocHtml(post.headings || [], post.lang);
    const tags = post.tags.length ? " · " + post.tags.map(escapeHtml).join(" / ") : "";
    return layout({
        title: post.title,
        root,
        nav: "blog",
        lang: post.lang,
        content: `<article class="post">
    <header class="post-header">
        <h1>${escapeHtml(post.title)}</h1>
        <p class="meta"><time datetime="${post.date}">${post.date}</time>${tags}</p>
    </header>
    <div class="post-layout${toc ? " has-toc" : ""}">${toc}
    <div class="post-body">
${post.body}
    </div>
    </div>
</article>${postNav(neighbors, post.lang)}`,
    });
}

// The blog's post list
function blogIndexPage(posts, root) {
    // One card per post. Only the title is a link; CSS stretches its click area over
    // the whole card, so screen readers hear just the title as the link name.
    const items = posts
        .map((post) => `
    <li class="card post-card"${langAttr(post.lang)}>
        <h2 class="post-card-title"><a href="${post.slug}.html">${escapeHtml(post.title)}</a></h2>
        <p class="meta"><time datetime="${post.date}">${post.date}</time>${post.tags.length ? " · " + post.tags.map(escapeHtml).join(" / ") : ""}</p>${post.summary ? `
        <p class="post-card-summary">${post.summary}</p>` : ""}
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
