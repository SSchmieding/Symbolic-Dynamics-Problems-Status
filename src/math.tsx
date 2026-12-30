"use client";
import { Fragment } from "react";
import katex from "katex";
export type Item = {
  id: string;
  title: string;
  statement: string;
  topic: string;
  notes: string;
  links: { url: string; type: string; label: string }[];
  members: string;
  email: string;
  contact: string;
};
export function MathText({ value }: { value: string }) {
  return (
    <div className="math">
      {value
        .split(
          /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/g,
        )
        .map((s, i) => {
          if (i % 2 === 0) return <Fragment key={i}>{s}</Fragment>;
          const display = s.startsWith("$$") || s.startsWith("\\["),
            n = display || s.startsWith("\\") ? 2 : 1;
          try {
            return (
              <span
                key={i}
                dangerouslySetInnerHTML={{
                  __html: katex.renderToString(s.slice(n, -n), {
                    displayMode: display,
                    trust: false,
                    maxSize: 12,
                    throwOnError: true,
                  }),
                }}
              />
            );
          } catch {
            return <mark key={i}>{s}</mark>;
          }
        })}
    </div>
  );
}
