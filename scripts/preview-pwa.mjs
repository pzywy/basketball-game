import {createReadStream, existsSync, statSync} from "node:fs";
import {createServer} from "node:http";
import {networkInterfaces} from "node:os";
import {extname, join, normalize, resolve} from "node:path";

const root =
    resolve("pwa-dist");

const host =
    process.env.HOST ?? "0.0.0.0";

const port =
    Number(process.env.PORT ?? 4173);

const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".css": "text/css; charset=utf-8"
};

if (!existsSync(root)) {
    console.error("Missing pwa-dist. Run npm run build:pwa first.");
    process.exit(1);
}

const server =
    createServer((request, response) => {
        const requestedPath =
            decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);

        const safePath =
            normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");

        let filePath =
            join(root, safePath);

        if (!filePath.startsWith(root)) {
            response.writeHead(403);
            response.end("Forbidden");
            return;
        }

        if (!existsSync(filePath)) {
            filePath = join(root, "index.html");
        }

        if (statSync(filePath).isDirectory()) {
            filePath = join(filePath, "index.html");
        }

        const extension =
            extname(filePath);

        response.writeHead(200, {
            "Content-Type": contentTypes[extension] ?? "application/octet-stream",
            "Cache-Control": extension === ".html" ? "no-store" : "public, max-age=3600"
        });

        createReadStream(filePath).pipe(response);
    });

server.listen(port, host, () => {
    console.log(`PWA preview: http://localhost:${port}`);
    console.log(`Network: http://${getNetworkHost()}:${port}`);
});

function getNetworkHost() {
    if (process.env.HOST_IP) {
        return process.env.HOST_IP;
    }

    for (const values of Object.values(networkInterfaces())) {
        for (const value of values ?? []) {
            if (value.family === "IPv4" && !value.internal) {
                return value.address;
            }
        }
    }

    return "your-local-ip";
}
