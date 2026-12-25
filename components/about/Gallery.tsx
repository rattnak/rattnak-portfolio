// Photos on the wall. Click a frame to see it large; the arrow keys and the
// two buttons go round, and closing returns to the frame it came from.
"use client";
import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

export type Photo = { src: string; alt: string; width: number; height: number };

const WOODS = ["oak", "walnut", "teak"];

export default function Gallery({ photos }: { photos: Photo[] }) {
  const [at, setAt] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const photo = at === null ? null : photos[at];

  const go = (step: number) => setAt((n) => ((n ?? 0) + step + photos.length) % photos.length);
  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    go(step);
  };
  const onClose = () => {
    if (at !== null) list.current?.querySelectorAll("button")[at]?.focus();
    setAt(null);
  };

  return (
    <>
      <ul className="room-gallery" ref={list}>
        {photos.map((p, i) => (
          <li key={p.src} style={{ "--ratio": (p.width / p.height).toFixed(3) } as CSSProperties}>
            <button
              type="button"
              className="room-frame"
              data-wood={WOODS[i % 3]}
              aria-haspopup="dialog"
              onClick={() => {
                setAt(i);
                dialog.current?.showModal();
              }}
            >
              <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(max-width: 700px) 92vw, 480px" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="room-photo"
        aria-label="Photo"
        onClose={onClose}
        onKeyDown={onKeyDown}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        {photo && (
          <div>
            <Image key={photo.src} src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="92vw" />
            <p>
              <button type="button" onClick={() => go(-1)}>
                Previous
              </button>
              <span aria-live="polite">
                {(at ?? 0) + 1} of {photos.length}
              </span>
              <button type="button" onClick={() => go(1)}>
                Next
              </button>
              <button type="button" onClick={() => dialog.current?.close()}>
                Close
              </button>
            </p>
          </div>
        )}
      </dialog>
    </>
  );
}
