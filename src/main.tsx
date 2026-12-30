import { createRoot } from "react-dom/client";
import Directory from "./directory";
import "katex/dist/katex.min.css";
import "./globals.css";
import entries from "virtual:problems";
createRoot(document.getElementById("root")!).render(
  <Directory entries={entries} />,
);
