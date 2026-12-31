import { useState, useEffect } from "react";
import { Search, Mail, Code, Sparkles } from "lucide-react";
import { type Item } from "./math";
import { pattern } from "./pattern";
const page = (x: Item) => "./problems/" + encodeURIComponent(x.id) + "/";
const types = (v: Item) => {
  const found = new Set(v.links.map(link => link.type));
  v.documents.forEach(d => { if (d.kind !== "Supporting material") found.add(d.kind); });
  return found.size ? [...found] : ["AI proof"];
};
const names = (v: Item) => [
  ...new Set(
    [v.contact, ...v.members.split("\n")].map((n) => n.trim()).filter(Boolean),
  ),
];
const avatar = (n: string) => (
  <span className="avatar" key={n} title={n}>
    {n
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0])
      .join("")}
  </span>
);
export default function Directory({ entries }: { entries: Item[] }) {
  const [hash, setHash] = useState(""),
    [q, query] = useState(""),
    [topic, filter] = useState(""),
    [kind, choose] = useState("");

  useEffect(() => {
    const update = () => setHash(location.hash.slice(1));
    update();
    window.addEventListener("hashchange", update);
    {
      pattern();
      window.addEventListener("resize", pattern);
    }
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("resize", pattern);
    };
  }, []);
  const [view, id] = hash.split("/"),
    v = entries.find((x) => encodeURIComponent(x.id) === id),
    groups = view === "groups";
  useEffect(() => {
    if (v && ["problem", "proof", "join"].includes(view))
      location.replace(page(v) + (view === "join" ? "#group" : view === "proof" ? "#proofs" : ""));
  }, [v, view]);
  const reset = () => {
    query("");
    filter("");
    choose("");
  };
  const list = entries.filter(
    (x) =>
      (!topic || x.topic === topic) &&
      (!kind || types(x).includes(kind)) &&
      [x.title, x.topic, x.statement, x.status, ...names(x)]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const badges = (x: Item) => (
    <div className="badges">
      {types(x).map((t) => (
        <a
          key={t}
          className="badge"
          href={page(x) + "#proofs"}
        >
          {t === "Lean" ? <Code size={16} /> : <Sparkles size={16} />}
          {t}
        </a>
      ))}
    </div>
  );
  return (
    <>
      <header>
        <div className="wrap">
          <a className="brand" href="#problems">
            <svg width="27" height="27" viewBox="0 0 34 34" fill="#2258d1">
              <path d="M12 0h10v10H12zM0 12h10v10H0zm24 0h10v10H24zM0 24h10v10H0zm12 0h10v10H12zm12 0h10v10H24z" />
              <path fill="#83abff" d="M12 12h10v10H12z" />
            </svg>
            Proof Index
          </a>
          <nav>
            {["problems", "groups", "about"].map((a, i) => (
              <a
                key={a}
                onClick={reset}
                className={
                  view === a || (!groups && view !== "about" && !i)
                    ? "active"
                    : ""
                }
                href={"#" + a}
              >
                {["Problems", "Working groups", "About"][i]}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <section className="hero">
        <div className="wrap">
          <canvas aria-hidden="true" />
          <h1>Symbolic Dynamics</h1>
          <p>
            A list of problems in symbolic dynamics with AI-produced proofs, with links to these proofs and contacts for working groups.
          </p>
        </div>
      </section>
      <main className="wrap">
        {!groups && view !== "about" && (
          <p className="index-contact">
            To join a working group reviewing one or more proofs or to add a new
            problem, contact Scott Schmieding at{" "}
            <a href="mailto:sks72747@psu.edu">sks72747@psu.edu</a>.
          </p>
        )}
        {view === "about" ? (
          <article>
            <h2>About the index</h2>
            <p>
              Each entry pairs a mathematical problem with proof materials and a
              working group. Groups check definitions, reconstruct arguments and
              prepare explanations for other researchers.
            </p>
            <h3>Proofs</h3>
            <p>
              Lean links point to formalizations. AI proofs may be generated or
              assisted by AI. Inclusion does not certify correctness or
              establish priority.
            </p>
            <a href="#problems">Browse problems</a>
          </article>
        ) : (
          <>
            <div className="top">
              <div className="line">
                <h2>{groups ? "Working groups" : "Problems with AI-produced proofs"}</h2>
                <span className="count">{list.length}</span>
              </div>
            </div>
            {!!entries.length && (
              <div className="tools">
                <label className="search">
                  <Search size={20} />
                  <input
                    type="search"
                    aria-label="Search"
                    placeholder="Search problems, topics, or people"
                    value={q}
                    onChange={(e) => query(e.target.value)}
                  />
                </label>
                <div className="filters">
                  <select
                    aria-label="Topic"
                    value={topic}
                    onChange={(e) => filter(e.target.value)}
                  >
                    <option value="">All topics</option>
                    {[...new Set(entries.map((x) => x.topic))]
                      .sort()
                      .map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                  </select>
                  <select
                    aria-label="Proof type"
                    value={kind}
                    onChange={(e) => choose(e.target.value)}
                  >
                    <option value="">All proof types</option>
                    <option>Lean</option>
                    <option>AI proof</option>
                  </select>
                </div>
              </div>
            )}
            <div className={"table " + (groups ? "groups" : "")}>
              {!list.length ? (
                <div className="empty">
                  {entries.length ? (
                    <>
                      No matches found.
                      <button onClick={reset}>Clear filters</button>
                    </>
                  ) : (
                    "No problems have been published yet."
                  )}
                </div>
              ) : (
                <>
                  <div className="row head">
                    <span>Problem</span>
                    {!groups && <span>Proof</span>}
                    <span>Working group</span>
                    <span>{"Contact"}</span>
                  </div>
                  {list.map((x) => {
                    const ns = names(x),
                      join = page(x) + "#group";
                    return (
                      <div key={x.id} className="row">
                        <div>
                          {
                            <a
                              className="title"
                              href={page(x)}
                            >
                              {x.title}
                            </a>
                          }
                          <div className="topic">{x.topic}{x.status && " · " + x.status}</div>
                        </div>
                        {!groups && badges(x)}
                        {groups ? (
                          <a href={join} className="names">
                            {ns.join(", ") || "No group yet"}
                          </a>
                        ) : (
                          <a
                            href={join}
                            className="people"
                            aria-label={ns.join(", ") || "No group yet"}
                          >
                            {ns.slice(0, 3).map(avatar)}
                            {ns.length ? (
                              <small>
                                {ns.length}{" "}
                                {ns.length === 1 ? "reader" : "readers"}
                              </small>
                            ) : (
                              "No group yet"
                            )}
                          </a>
                        )}
                        {!x.email ? (
                          <span className="topic">No contact yet</span>
                        ) : groups ? (
                          <a href={join} className="contact">
                            {x.contact}
                            <br />
                            {x.email}
                          </a>
                        ) : (
                          <a href={join} className="join">
                            <Mail size={16} />
                            Join group
                          </a>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </>
        )}
      </main>
      <footer className="wrap">
        <span>Symbolic Dynamics Proof Index</span>
        <a href="#about">About the index</a>
      </footer>
    </>
  );
}
