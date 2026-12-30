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
      configureServer(server) {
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
