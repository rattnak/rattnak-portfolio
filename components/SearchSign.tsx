// components/SearchSign.tsx
// A small wooden sign that opens the search box: on the map it stands behind
// the mailbox, on the other pages it is at the bottom. The shortcut is written
// the way the visitor's own keyboard has it.
"use client";
import { useEffect, useState } from "react";
import "@/styles/search.css";

export const OPEN_SEARCH = "open-search";

export default function SearchSign({ id }: { id?: string }) {
  const [keys, setKeys] = useState("");

  useEffect(() => {
    setKeys(/Mac|iPhone|iPad/.test(navigator.platform) ? "\u2318K" : "Ctrl K");
  }, []);

  return (
    <button
      type="button"
      id={id}
      className="search-sign"
      aria-haspopup="dialog"
      aria-keyshortcuts="Meta+K Control+K"
      onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH))}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M20.5 20.5l-5.2-5.2" />
      </svg>
      <span>Search</span>
      {keys && <kbd aria-hidden="true">{keys}</kbd>}
    </button>
  );
}
