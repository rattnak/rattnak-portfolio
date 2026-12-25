// components/world/World.tsx
// The painted homepage: a map of sections drawn as a small transit system,
// with a shiba who rides a norry between them. React renders the frame;
// start.js draws the world and fills the frame in.
"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Station } from "@/lib/stations";
import "@/styles/stickers.css";
import SearchSign from "@/components/SearchSign";
import "@/styles/world.css";
import "@/styles/search.css";

const CommandPalette = dynamic(() => import("@/components/CommandPalette"), { ssr: false });

const QUARTERS = [
  { id: "morning", label: "Morning", icon: "M3 17h18M7 17a5 5 0 0 1 10 0M12 5v3M5 9l2 2M19 9l-2 2" },
  {
    id: "afternoon",
    label: "Afternoon",
    icon: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M5.6 18.4l1.5-1.5M16.9 7.1l1.5-1.5",
  },
  { id: "night", label: "Night", icon: "M19 14.5A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.5z" },
  { id: "evening", label: "Evening", icon: "M3 15h18M7 15a5 5 0 0 1 10 0M6 19h12" },
];

export default function World({ stations }: { stations: Station[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Links from version 2 (/#work, /#work-design) now live on the list page.
    // Only those: /#work-experience is a booth.
    if (/^#work(-(all|develop|design|opensource|leadership))?$/.test(window.location.hash)) {
      window.location.replace(`/work${window.location.hash}`);
      return;
    }
    router.prefetch("/about");
    const stop = new AbortController();
    import("./start")
      .then(({ start }) => start(root.current!, { stations, signal: stop.signal, visit: (path: string) => router.push(path) }))
      .catch((error) => {
        if (stop.signal.aborted) return;
        console.error("The painted map could not start.", error);
        setFailed(true);
      });
    return () => stop.abort();
  }, [stations, router]);

  return (
    <>
      <div className="world" ref={root}>
        <canvas
          id="world-gl"
          role="img"
          aria-label="A painted countryside with small wooden stations joined by colored lines, and a shiba in glasses riding a bamboo cart between them"
        />
        <header>
          <h1>
            <a id="world-name" href="/">
              Chanrattnak Mong
            </a>
          </h1>
          <p>Software engineer</p>
        </header>
        <nav id="world-nav" aria-label="Main" />
        <div id="world-stops" />
        <p id="world-post">Each book is one piece of work</p>
        <a id="world-mailbox" href="/about#contact" hidden>
          <span>Contact me</span>
        </a>
        <i id="world-seek-pole" aria-hidden="true" />
        <SearchSign id="world-seek" />
        <button id="world-shiba" type="button" aria-label="Say hello to the shiba" />
        <div id="world-books" />
        <a id="world-mail" href="/about#contact" aria-label="Contact me" hidden />
        <button id="world-prev" type="button" aria-label="Earlier books" hidden>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button id="world-next" type="button" aria-label="More books" hidden>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <button id="world-back" type="button" hidden>
          <span>
            Back to map
          </span>
        </button>
        <div id="world-lines" role="group" aria-label="Lines" />
        <div id="world-clock" role="group" aria-label="Time of day">
          <div id="world-dial">
            {QUARTERS.map((q) => (
              <button key={q.id} type="button" data-q={q.id} aria-label={q.label}>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d={q.icon} />
                </svg>
              </button>
            ))}
          </div>
          <i id="world-hand" />
          <p id="world-hour" aria-live="polite" />
        </div>
        <div id="world-veil" aria-hidden>
          <p id="world-title" />
        </div>
        <svg id="world-puffs" aria-hidden>
          <circle />
          <circle />
          <circle />
          <circle />
          <circle />
        </svg>
        <div id="world-cloud" aria-live="polite">
          <svg aria-hidden />
          <p />
          <div />
        </div>
        <div id="world-peek" className="print" hidden />
        <div id="world-shade" hidden />
        <div id="world-page" role="dialog" aria-modal="true" aria-labelledby="world-book-title" hidden tabIndex={-1} />
        <div id="world-wait">
          <p>Mixing the paints</p>
          <noscript>
            <a href="/work">See the list of work</a>
          </noscript>
        </div>
        {failed && (
          <div id="world-failed" role="alert">
            <p>This browser could not paint the map.</p>
            <Link href="/work">See everything as a list</Link>
          </div>
        )}
      </div>
      <div className="search-paper">
        <CommandPalette onMap />
      </div>
    </>
  );
}
