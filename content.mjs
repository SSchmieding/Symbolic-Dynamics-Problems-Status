import { parse } from "yaml";
import { readFileSync, readdirSync, statSync } from "node:fs";
export function entry(source, id) {
  const parts = /^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/.exec(
    source.replaceAll("\r\n", "\n"),
  );
  if (!parts) throw Error("Missing YAML front matter");
  const data = parse(parts[1], { maxAliasCount: 0 });
  function field(value, key, required = false) {
    if (typeof (value ?? "") !== "string" || (required && !value?.trim()))
      throw Error("Check " + key);
    return (value ?? "").trim();
  }
  const links = (data.links ?? []).map((link) => {
    const url = field(link.url, "proof URL", true);
    if (!/^https?:\/\//i.test(url) || !URL.canParse(url))
      throw Error("Invalid proof URL");
    if (!["Lean", "AI proof"].includes(link.type))
      throw Error("Choose Lean or AI proof");
    return {
      url,
      type: link.type,
      label: field(link.label, "link label", true),
    };
  });
  const email = field(data.email, "email"),
    contact = field(data.contact, "contact");
  if (
    !!contact !== !!email ||
    (email && !/^[^\s@?&#,]+@[a-z0-9.-]+\.[a-z]+$/i.test(email))
  )
    throw Error(
      "Supply both a coordinator and a valid email, or leave both empty",
    );
  const notes = field(data.notes, "notes");
  const documents = (data.documents ?? []).map((doc) => {
    const file = field(doc.file, "document file", true);
    const path = file.replace(/^\/?uploads\//, "");
    if (file === path || /[\\\x00-\x1f]/.test(path) ||
        path.split("/").some(part => !part || part.startsWith(".")) ||
        !/\.(pdf|zip|lean|tex|txt)$/i.test(path))
      throw Error("Invalid document path: " + file);
    const kind = doc.kind || "Supporting material";
    if (!["Supporting material", "Lean", "AI proof"].includes(kind))
      throw Error("Unknown document type");
    return { title: field(doc.title, "document title", true), path, kind };
  });
  if (!links.length && !notes && !documents.some(d => d.kind !== "Supporting material"))
    throw Error("Provide a link, written proof or document marked AI proof or Lean");
  return {
    id,
    title: field(data.title, "title", true),
    topic: field(data.topic, "topic", true),
    statement: field(parts[2], "statement", true),
    notes,
    documents,
    background: field(data.background, "background"),
    status: field(data.status, "status"),
    links,
    contact,
    email,
    members: field(data.members, "members"),
  };
}
export function directory(folder = "problems") {
  return readdirSync(folder)
    .filter((f) => f.endsWith(".md") && !f.startsWith("."))
    .map((file) => {
      try {
        const problem = entry(
          readFileSync(folder + "/" + file, "utf8"),
          file.slice(0, -3),
        );
        for (const doc of problem.documents) {
          if (!statSync("public/uploads/" + doc.path, { throwIfNoEntry: false })?.isFile())
            throw Error("Missing document in public/uploads: " + doc.path);
        }
        return problem;
      } catch (e) {
        throw Error(file + " — " + e.message);
      }
    })
    .sort((a, b) => a.title.localeCompare(b.title, "en"));
}
