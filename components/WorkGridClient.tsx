// components/WorkGridClient.tsx
// The filters and the shelves. The filters are the paper banners from the
// booths, hung from a beam: click one to filter, click it again, its cross or
// Escape to see everything.
"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { WorkCategory, WorkItem } from "@/lib/database";
import BackToMap from "./BackToMap";
import WorkCard from "./WorkCard";

type Line = "develop" | "design" | "leadership";

const LINES: { key: Line; label: string }[] = [
  { key: "develop", label: "Development" },
  { key: "design", label: "Design" },
  { key: "leadership", label: "Leadership" },
];

// Open source is development too, as it is on the map.
const lineOf = (category: WorkCategory): Line => (category === "opensource" ? "develop" : category);

// Breadcrumbs and older links end in #work-develop, #work-opensource and so
// on. Undefined means the address says nothing about a filter.
function lineFromHash(): Line | null | undefined {
  const name = window.location.hash.replace(/^#work-/, "");
  if (name === "all") return null;
  if (name === "opensource") return "develop";
  return LINES.find((l) => l.key === name)?.key;
}

export default function WorkGridClient({ items }: { items: WorkItem[] }) {
  const [line, setLine] = useState<Line | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLParagraphElement>(null);

  // On arrival, and on every later hashchange: a link to the page you are
  // already on changes the hash without loading it again. Before the first paint, so
  // the shelves do not show everything for a moment.
  useLayoutEffect(() => {
    const sync = () => {
      const next = lineFromHash();
      if (next !== undefined) setLine(next);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  // The choice goes in the address, so a refresh or a shared link keeps it.
  const choose = (next: Line | null) => {
    setLine(next);
    window.history.replaceState(null, "", next ? `#work-${next}` : window.location.pathname);
    // From far down the page, go back up to the first shelf of the new choice.
    requestAnimationFrame(() => {
      const top = count.current?.getBoundingClientRect().top ?? 0;
      if (top < (bar.current?.getBoundingClientRect().bottom ?? 0)) count.current?.scrollIntoView({ behavior: "instant" });
    });
  };
  const clear = () => {
    bar.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    choose(null);
  };

  useEffect(() => {
    if (!line) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]")) choose(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [line]);

  const on = (item: WorkItem, key: Line) => item.categories.some((c) => lineOf(c) === key);
  const shown = line ? items.filter((item) => on(item, line)) : items;

  return (
    <>
      <div className="work-beam">
        <div className="work-back">
          <BackToMap />
        </div>
        <div className="work-lines" role="group" aria-label="Filter the work" ref={bar}>
          {LINES.map(({ key, label }) => (
            <span key={key} data-line={key}>
              <button type="button" aria-pressed={line === key} onClick={() => choose(line === key ? null : key)}>
                {label} <small>{items.filter((item) => on(item, key)).length}</small>
              </button>
              {line === key && (
                <button type="button" className="clear" aria-label="Clear the filter" onClick={clear}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              )}
            </span>
          ))}
        </div>
      </div>
      <p className="work-count" role="status" ref={count}>
        {line ? `${shown.length} of ${items.length} pieces of work` : `${items.length} pieces of work`}
      </p>

      <ul className="work-shelves">
        {shown.map((item) => (
          <li key={item.key}>
            <WorkCard item={item} lines={LINES.filter((l) => on(item, l.key))} />
          </li>
        ))}
      </ul>
    </>
  );
}
