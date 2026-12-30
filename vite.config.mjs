import { renderProblem } from "./problem-page.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { directory } from "./content.mjs";
import { resolve } from "node:path";
export default {
  base: "./",
  plugins: [
    {
      name: "directory",
      resolveId(id) {
        if (id === "virtual:problems") return "\0" + id;
      },
      load(id) {
        if (id === "\0virtual:problems")
          return "export default " + JSON.stringify(directory());
      },
      writeBundle(options) {
        const out = resolve(options.dir || "dist");
        const home = readFileSync(resolve(out, "index.html"), "utf8");
        const styles = [...home.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)]
          .map(([tag]) => tag.replace('href="./', 'href="../../')).join("");
        if (!styles) throw Error("Missing site stylesheet");
        for (const problem of directory()) {
          const folder = resolve(out, "problems", problem.id);
          mkdirSync(folder, { recursive: true });
          writeFileSync(resolve(folder, "index.html"), renderProblem(problem, styles));
        }
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const path = req.url.split("?")[0];
          if (!path.startsWith("/problems/") || !path.endsWith("/")) return next();
          const problem = directory().find(x => path === "/problems/" + encodeURIComponent(x.id) + "/");
          if (!problem) return next();
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(renderProblem(problem, '<link rel="stylesheet" href="/src/globals.css"><link rel="stylesheet" href="/node_modules/katex/dist/katex.min.css">'));
        });
        server.watcher.on("all", (_, file) => {
          if (
            file.startsWith(resolve("problems") + "/") &&
            file.endsWith(".md")
          ) {
            const mod = server.moduleGraph.getModuleById("\0virtual:problems");
            if (mod) server.moduleGraph.invalidateModule(mod);
            server.ws.send({ type: "full-reload" });
          }
        });
      },
    },
  ],
};
