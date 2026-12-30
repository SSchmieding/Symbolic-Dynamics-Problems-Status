import { useState, useEffect, useRef } from "react";
import { Search, Mail, Code, Sparkles, X } from "lucide-react";
import { MathText, type Item } from "./math";
import { pattern } from "./pattern";
const types = (v: Item) =>
  v.links.length ? [...new Set(v.links.map((l) => l.type))] : ["AI proof"];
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
  const dialog = useRef<HTMLDialogElement>(null);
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
    if (v) {
      dialog.current?.showModal();
      if (dialog.current) dialog.current.scrollTop = 0;
    } else dialog.current?.close();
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
      [x.title, x.topic, x.statement, ...names(x)]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const close = () => {
    location.hash = hash.endsWith("/groups") ? "groups" : "problems";
  };
  const badges = (x: Item) => (
    <div className="badges">
      {types(x).map((t) => (
        <a
          key={t}
          className="badge"
          href={"#proof/" + encodeURIComponent(x.id)}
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
            A list of AI-solved problems in symbolic dynamics, with links to
            proofs and contacts for working groups.
          </p>
        </div>
      </section>
      <main className="wrap">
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
                <h2>{groups ? "Working groups" : "Solved problems"}</h2>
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
                      join =
                        "#join/" +
                        encodeURIComponent(x.id) +
                        (groups ? "/groups" : "");
                    return (
                      <div key={x.id} className="row">
                        <div>
                          {
                            <a
                              className="title"
                              href={
                                "#problem/" +
                                encodeURIComponent(x.id) +
                                (groups ? "/groups" : "")
                              }
                            >
                              {x.title}
                            </a>
                          }
                          <div className="topic">{x.topic}</div>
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
      <dialog
        ref={dialog}
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <div>
          <button className="close" aria-label="Close" onClick={close}>
            <X />
          </button>
          {v && (
            <>
              <span className="topic">{v.topic}</span>
              <h2>{v.title}</h2>
              {view !== "join" && (
                <>
                  <MathText value={v.statement} />
                  <h3>Proofs</h3>
                  {v.links.map((l, i) => (
                    <p key={i}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer">
                        {l.label}
                      </a>{" "}
                      · {l.type}
                    </p>
                  ))}
                  {v.notes && <MathText value={v.notes} />}
                </>
              )}
              <h3>Working group</h3>
              {!names(v).length && "No group yet."}
              {names(v).map((n) => (
                <div className="line" key={n}>
                  {avatar(n)}
                  {n}
                  {n === v.contact && " · Coordinator"}
                </div>
              ))}
              {v.email && (
                <p className="note">
                  {v.email.endsWith("@example.org") ? (
                    "Fictional sample contact · " + v.email
                  ) : (
                    <a
                      href={
                        "mailto:" +
                        v.email +
                        "?subject=" +
                        encodeURIComponent("Working group: " + v.title) +
                        "&body=" +
                        encodeURIComponent(
                          "Hello " +
                            v.contact +
                            ",\n\nI’d like to join the working group for “" +
                            v.title +
                            "”. How can I contribute?",
                        )
                      }
                    >
                      Email {v.contact} · {v.email}
                    </a>
                  )}
                </p>
              )}
              {view === "join" && badges(v)}
            </>
          )}
        </div>
      </dialog>
      <footer className="wrap">
        <span>Symbolic Dynamics Proof Index</span>
        <a href="#about">About the index</a>
      </footer>
    </>
  );
}
