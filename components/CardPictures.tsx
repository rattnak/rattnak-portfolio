// components/CardPictures.tsx
// The pictures on a card, one at a time: arrows, dots, swipe and arrow keys,
// round and round, and never moving on their own. The frame keeps its size
// whatever is in it. Only the first picture loads until the card is near.
"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import type { Picture } from "@/lib/pictures";

const SIZES = "(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 380px";

export default function CardPictures({ pictures, title }: { pictures: Picture[]; title: string }) {
  const [at, setAt] = useState(0);
  const [near, setNear] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const from = useRef<number | null>(null);
  const many = pictures.length > 1;

  useEffect(() => {
    if (!many || !box.current) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        seen.disconnect();
      },
      { rootMargin: "150px" },
    );
    seen.observe(box.current);
    return () => seen.disconnect();
  }, [many]);

  // The picture lies above the card's link so it can be swiped; a plain click on it still opens the work.
  const swiped = useRef(false);
  const open = (e: MouseEvent) => {
    if (swiped.current || (e.target as HTMLElement).closest("button")) {
      swiped.current = false;
      return;
    }
    e.currentTarget.closest("article")?.querySelector<HTMLElement>("h2 a")?.click();
  };

  if (pictures.length === 0) {
    return (
      <div className="card-pictures" onClick={open}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/world/no-picture.svg" alt="" />
      </div>
    );
  }

  const go = (step: number) => setAt((n) => (n + step + pictures.length) % pictures.length);
  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!many || !step) return;
    e.preventDefault();
    go(step);
  };
  const onPointerUp = (e: PointerEvent) => {
    const moved = from.current === null ? 0 : e.clientX - from.current;
    from.current = null;
    if (Math.abs(moved) < 35) return;
    swiped.current = true;
    setTimeout(() => (swiped.current = false), 80);
    go(moved < 0 ? 1 : -1);
  };

  return (
    <div
      className="card-pictures"
      ref={box}
      onClick={open}
      {...(many && {
        role: "group",
        "aria-label": `Pictures of ${title}`,
        onKeyDown,
        onPointerDown: (e: PointerEvent) => {
          if (e.pointerType !== "mouse") from.current = e.clientX;
        },
        onPointerUp,
        onPointerCancel: () => {
          from.current = null;
        },
      })}
    >
      {pictures.map((p, i) =>
        i === 0 || near ? (
          <Image key={p.src} src={p.src} alt={i === at ? p.alt : ""} fill sizes={SIZES} draggable={false} data-shown={i === at} aria-hidden={i !== at} />
        ) : null,
      )}
      {many && (
        <>
          <button type="button" className="prev" aria-label="Previous picture" onClick={() => go(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="next" aria-label="Next picture" onClick={() => go(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <p className="where">
            <span aria-hidden="true">
              {pictures.map((p, i) => (
                <i key={p.src} data-on={i === at} />
              ))}
            </span>
            <span aria-live="polite">
              {at + 1} of {pictures.length}
            </span>
          </p>
        </>
      )}
    </div>
  );
}
