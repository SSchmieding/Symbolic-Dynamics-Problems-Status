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
