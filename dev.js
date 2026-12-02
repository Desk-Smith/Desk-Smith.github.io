// Local writing mode: npm run dev
//   - builds the site into dist/ and serves it at http://localhost:8000
//   - watches src/ and static/; any change (a new post, an edit, a CSS tweak)
//     rebuilds the site and reloads the open browser tabs
// Set PORT to use another port: PORT=3000 npm run dev
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = __dirname;
const OUT = path.join(ROOT, "dist");
const WATCH = ["src", "static"].map((dir) => path.join(ROOT, dir));
const PORT = Number(process.env.PORT) || 8000;

const TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8",
};

// Added to every HTML page served here (never to the built files): reloads the
// page when the server announces a finished rebuild.
const RELOAD_SCRIPT = `<script>new EventSource("/__reload").onmessage = () => location.reload();</script>`;

// Open browser tabs waiting for a reload
const clients = new Set();

// Runs build.js in a fresh process, so edits to the build scripts and templates
// apply too. Returns true on success.
function build() {
    const started = Date.now();
    const result = spawnSync(process.execPath, [path.join(ROOT, "build.js")], { encoding: "utf8" });
    if (result.status !== 0) {
        // the "Error: ..." line says what is wrong; show the full output only if there is none
        const output = result.stderr || result.stdout;
        const message = output.split("\n").find((line) => /^\w*Error\b/.test(line));
        console.error(`\n[${new Date().toLocaleTimeString()}] Build failed, the browser keeps the last good version:`);
        console.error(`  ${message || output}\n`);
        return false;
    }
    const summary = result.stdout.trim().split("\n").pop();
    console.log(`[${new Date().toLocaleTimeString()}] ${summary} (${Date.now() - started} ms)`);
    return true;
}

function rebuildAndReload() {
    if (build()) {
        for (const res of clients) {
            res.write("data: reload\n\n");
        }
    }
}

// Several change events arrive for one save: wait until they settle
let timer = null;
function scheduleRebuild() {
    clearTimeout(timer);
    timer = setTimeout(rebuildAndReload, 150);
}

const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);

    if (url === "/__reload") {
        res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
        res.write("\n");
        clients.add(res);
        req.on("close", () => clients.delete(res));
        return;
    }

    // Serve only files inside dist/
    let file = path.join(OUT, url);
    if (file !== OUT && !file.startsWith(OUT + path.sep)) {
        res.writeHead(403);
        res.end();
        return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        file = path.join(file, "index.html");
    }

    fs.readFile(file, (err, data) => {
        if (err) {
            res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
            res.end("404 Not Found");
            return;
        }
        const ext = path.extname(file).toLowerCase();
        res.writeHead(200, { "Content-Type": TYPES[ext] || "application/octet-stream", "Cache-Control": "no-store" });
        if (ext === ".html") {
            res.end(data.toString("utf8").replace("</body>", `${RELOAD_SCRIPT}\n</body>`));
        } else {
            res.end(data);
        }
    });
});

build();
for (const dir of WATCH) {
    fs.watch(dir, { recursive: true }, scheduleRebuild);
}
server.listen(PORT, () => {
    console.log(`\nServing http://localhost:${PORT}/  (watching src/ and static/, Ctrl+C to stop)\n`);
});
