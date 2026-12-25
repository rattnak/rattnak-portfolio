"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import SearchSign, { OPEN_SEARCH } from "./SearchSign";
import { GITHUB, LINKEDIN } from "@/lib/social";
import { useTheme } from "./ThemeProvider";
import type { SearchItem } from "@/app/api/search-index/route";

// Hand-built command palette, no dependencies. Opened by Cmd/Ctrl+K or
// the navbar button. Native <dialog> gives us a free focus trap and
// backdrop; a simple subsequence fuzzy match ranks results; the active
// row is tracked via aria-activedescendant rather than moving DOM focus,
// so the input stays focused throughout arrow-key navigation.

type Action = {
  id: string;
  label: string;
  sublabel?: string;
  /** Other words that should find it. */
  keywords?: string;
  run: () => void;
};

function fuzzyScore(query: string, target: string): number | null {
  if (!query) return 0;
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  let qi = 0;
  let score = 0;
  let streak = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      qi++;
      streak++;
      score += streak; // reward consecutive matches
    } else {
      streak = 0;
    }
  }
  return qi === q.length ? score : null;
}

/** On the map the sign stands in the scenery, so the palette brings no button of its own there.
    All Work and the pages about one piece of work have their own sign, in the footer. */
export default function CommandPalette({ onMap = false, sign = !onMap }: { onMap?: boolean; sign?: boolean }) {
  const router = useRouter();
  const { toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fetchedRef = useRef(false);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
    dialogRef.current?.close();
  }, []);

  const openPalette = useCallback(() => {
    setOpen(true);
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      fetch("/api/search-index")
        .then((res) => res.json())
        .then((data) => setItems(data.items || []))
        .catch(() => {});
    }
  }, []);

  // Global shortcut: Cmd/Ctrl+K.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          if (prev) return prev;
          openPalette();
          return true;
        });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_SEARCH, openPalette);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_SEARCH, openPalette);
    };
  }, [openPalette]);

  useEffect(() => {
    if (open) {
      dialogRef.current?.showModal();
      // Defer focus until after the dialog paints.
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  // Moving down a long list with the arrow keys keeps the chosen row in sight.
  useEffect(() => {
    if (open) dialogRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const copyEmail = useCallback(async () => {
    try {
      const res = await fetch("/api/reveal-email", { method: "POST" });
      const { email } = await res.json();
      await navigator.clipboard.writeText(email);
      setAnnouncement("Email copied");
    } catch {
      setAnnouncement("Could not copy email");
    }
  }, []);

  const staticActions: Action[] = [
    // the map has its own clock for day and night
    ...(onMap ? [] : [{ id: "theme", label: "Toggle theme", run: toggleTheme }]),
    { id: "email", label: "Copy email", run: copyEmail },
    {
      id: "github",
      label: "Open GitHub",
      run: () => window.open(GITHUB, "_blank", "noopener,noreferrer"),
    },
    {
      id: "linkedin",
      label: "Open LinkedIn",
      run: () => window.open(LINKEDIN, "_blank", "noopener,noreferrer"),
    },
    // The resume is not a download: people ask for it, by email or on LinkedIn.
    {
      id: "resume-email",
      label: "Resume: ask me by email",
      sublabel: "Contact me",
      keywords: "download resume cv",
      run: () => router.push("/about#contact"),
    },
    {
      id: "resume-linkedin",
      label: "Resume: message me on LinkedIn",
      sublabel: "LinkedIn",
      keywords: "download resume cv",
      run: () => window.open(LINKEDIN, "_blank", "noopener,noreferrer"),
    },
    {
      id: "simplify",
      label: document.documentElement.hasAttribute("data-simplified")
        ? "Restore full design"
        : "Simplify this site",
      run: () => {
        const next = !document.documentElement.hasAttribute("data-simplified");
        document.documentElement.toggleAttribute("data-simplified", next);
        localStorage.setItem("simplified", String(next));
      },
    },
  ];

  const navActions: Action[] = items.map((item) => ({
    id: item.id,
    label: item.label,
    sublabel: item.sublabel,
    run: () => router.push(item.href),
  }));

  const allActions = [...staticActions, ...navActions];

  const filtered = query
    ? allActions
        .map((action) => {
          const scores = [action.label, action.keywords ?? ""].map((words) => fuzzyScore(query, words));
          return { action, score: scores.some((n) => n !== null) ? Math.max(...scores.map((n) => n ?? 0)) : null };
        })
        .filter((r): r is { action: Action; score: number } => r.score !== null)
        .sort((a, b) => b.score - a.score)
        .map((r) => r.action)
    : allActions;

  const runAction = (action: Action) => {
    action.run();
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[activeIndex]) runAction(filtered[activeIndex]);
    } else if (e.key === "Escape") {
      close();
    }
  };

  return (
    <>
      {/* One small trigger design at every width: icon + "Search" always,
          the ⌘K hint hides itself below a breakpoint via CSS rather than
          swapping to a different, separately-styled mobile variant. */}
      {sign && <SearchSign />}

      <dialog
        ref={dialogRef}
        className="command-palette-dialog"
        onClose={close}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
        aria-label="Command palette"
      >
        <div className="command-palette-inner">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search pages, projects, actions..."
            role="combobox"
            aria-expanded={open}
            aria-controls="command-palette-list"
            aria-activedescendant={filtered[activeIndex] ? `cmd-${filtered[activeIndex].id}` : undefined}
            className="command-palette-input"
            autoComplete="off"
          />
          <ul id="command-palette-list" role="listbox" className="command-palette-list">
            {filtered.length === 0 && <li className="command-palette-empty">No matches.</li>}
            {filtered.map((action, i) => (
              <li
                key={action.id}
                id={`cmd-${action.id}`}
                role="option"
                aria-selected={i === activeIndex}
                className={`command-palette-item ${i === activeIndex ? "command-palette-item-active" : ""}`}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => runAction(action)}
              >
                <span>{action.label}</span>
                {action.sublabel && <span className="command-palette-sublabel">{action.sublabel}</span>}
              </li>
            ))}
          </ul>
        </div>
      </dialog>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
