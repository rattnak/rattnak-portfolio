// The shelf in the room. Each object is a button that opens its story on a
// sheet of paper; one is open at a time. The laptop is a link instead.
"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Thing = { id: string; name: string; picture: string; width: number; height: number } & (
  { story: ReactNode; href?: undefined } | { href: string; story?: undefined }
);

export default function Shelf({ things, first }: { things: Thing[]; first: string }) {
  const [open, setOpen] = useState<string | null>(first);
  const row = useRef<HTMLDivElement>(null);

  const close = () => {
    row.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus({ preventScroll: true });
    setOpen(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && row.current?.contains(document.activeElement)) close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="room-shelf" ref={row}>
      {things.map(({ id, name, picture, width, height, story, href }, i) => {
        const object = (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={picture} alt="" width={width} height={height} />
            <span className="room-tag">{name}</span>
          </>
        );
        const place = { "--place": i + 1 } as CSSProperties;
        if (href)
          return (
            <div key={id} className="spot" style={place}>
              <a href={href} className="thing">
                {object}
              </a>
            </div>
          );
        return (
          <div key={id} className="spot" style={place}>
            <button
              type="button"
              className="thing"
              aria-expanded={open === id}
              aria-controls={`story-${id}`}
              onClick={() => setOpen(open === id ? null : id)}
            >
              {object}
            </button>
            <article id={`story-${id}`} className="room-paper story" data-open={open === id}>
              <button type="button" className="shut" aria-label={`Close ${name}`} onClick={close}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
              <h2>{name}</h2>
              {story}
            </article>
          </div>
        );
      })}
    </div>
  );
}
