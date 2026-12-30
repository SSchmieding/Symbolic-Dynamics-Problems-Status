import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { entry, directory } from "./content.mjs";
const sample = readFileSync("examples/template.md", "utf8");
test("editor and build read the same collection", () => {
  const config = parse(readFileSync(".pages.yml", "utf8")).content[0];
  assert.equal(config.path, "problems");
  assert.equal(config.fields.find((x) => x.name === "links").list, true);
  assert.equal(
    parse(readFileSync(".github/workflows/pages.yml", "utf8")).jobs.deploy
      .needs,
    "build",
  );
  directory();
});
test("template preserves LaTeX, both proof types, group and contact", () => {
  const r = entry(sample, "demo");
  assert.deepEqual(
    r.links.map((l) => l.type),
    ["AI proof", "Lean"],
  );
  assert.ok(r.statement.includes("\\sqrt"));
  assert.equal(r.members, "Example Reader");
  assert.equal(r.email, "coordinator@example.org");
});
test("incomplete contacts and unsupported URLs fail the build", () => {
  assert.throws(() =>
    entry(sample.replace("https://example.org", "file:///home"), "bad"),
  );
  assert.throws(() =>
    entry(sample.replace("coordinator@example.org", ""), "bad"),
  );
});

import { renderProblem } from "./problem-page.mjs";
test("legacy entries get separate, self-contained problem pages", () => {
  const page = renderProblem(entry(sample, "legacy"), "");
  assert.match(page, /class="katex"/);
  assert.match(page, /mailto:coordinator@example.org/);
  assert.match(page, /https:\/\/example.org\/proof.lean/);
  assert.doesNotMatch(page, /<h2>Documents/);
});
test("uploaded proofs, supporting files, background and status", () => {
  const source = sample.replace(/links:[\s\S]*?\n---/, [
    "status: Review in progress", "background: Earlier work & context",
    "documents:", "  - title: Proof", "    file: /uploads/proof 1.pdf",
    "    kind: AI proof", "  - title: Notes", "    file: /uploads/notes.zip", "---",
  ].join("\n"));
  const page = renderProblem(entry(source, "new"), "");
  assert.match(page, /Review in progress/);
  assert.match(page, /Earlier work &amp; context/);
  assert.match(page, /download href="..\/..\/uploads\/proof%201.pdf"/);
  assert.match(page, /uploads\/notes.zip/);
  assert.throws(() => entry(source.replace("proof 1.pdf", "../private.pdf"), "bad"));
});
