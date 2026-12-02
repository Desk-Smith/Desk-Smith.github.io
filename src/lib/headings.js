// Section headings in a post body (build time, works for Markdown and HTML posts):
//   - gives every <h2>/<h3> an id and a "#" link to itself (heading anchors)
//   - collects them for the table of contents

const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&#039;": "'", "&nbsp;": " " };

function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Visible text of a heading's inner HTML
function textOf(html) {
    return html
        .replace(/<[^>]*>/g, "")
        .replace(/&(amp|lt|gt|quot|nbsp|#0?39);/g, (entity) => ENTITIES[entity])
        .replace(/\s+/g, " ")
        .trim();
}

// URL fragment for a heading: lowercase, spaces to "-", keeps letters and digits of any
// script, so "Hello World" -> "hello-world" and "安装步骤" stays "安装步骤".
function slugify(text) {
    return (
        text
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^\p{L}\p{N}_-]+/gu, "")
            .replace(/-+/g, "-")
            .replace(/^-|-$/g, "") || "section"
    );
}

// Returns { html, headings }: the body with ids and anchor links added, and the list
// of { level, id, text } for the table of contents. A heading that already has an id
// (written by hand in an HTML post) keeps it.
function processHeadings(body) {
    const used = new Map();
    const headings = [];

    const html = body.replace(/<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (match, level, attrs = "", inner) => {
        const text = textOf(inner);
        const existing = attrs.match(/\sid\s*=\s*["']([^"']+)["']/i);

        let id = existing ? existing[1] : slugify(text);
        if (!existing) {
            // repeated titles get -2, -3, ...
            const count = (used.get(id) || 0) + 1;
            used.set(id, count);
            if (count > 1) id = `${id}-${count}`;
            attrs = ` id="${id}"${attrs}`;
        }

        headings.push({ level: Number(level), id, text });
        const anchor = `<a class="heading-anchor" href="#${id}" aria-label="Link to this section: ${escapeHtml(text)}">#</a>`;
        return `<h${level}${attrs}>${inner}${anchor}</h${level}>`;
    });

    return { html, headings };
}

// The table of contents as nested lists (h3 under the h2 before it), or "" when a
// post has fewer than two headings: a one-entry contents list is just noise.
// lang: the post language; the "Contents" label is English.
function tocHtml(headings, lang = "en") {
    if (headings.length < 2) return "";

    let items = "";
    let open = false; // inside an h2's nested list
    headings.forEach((h, i) => {
        const link = `<a href="#${h.id}">${escapeHtml(h.text)}</a>`;
        if (h.level === 3 && i > 0) {
            if (!open) {
                items += "\n            <ol>";
                open = true;
            }
            items += `\n                <li>${link}</li>`;
        } else {
            if (open) {
                items += "\n            </ol>";
                open = false;
            }
            if (i > 0) items += "\n        </li>";
            items += `\n        <li>${link}`;
        }
    });
    if (open) items += "\n            </ol>";
    items += "\n        </li>";

    return `
    <nav class="toc" aria-labelledby="toc-title">
        <p class="toc-title" id="toc-title"${lang !== "en" ? ' lang="en"' : ""}>Contents</p>
        <ol>${items}
        </ol>
    </nav>`;
}

module.exports = { processHeadings, tocHtml };
