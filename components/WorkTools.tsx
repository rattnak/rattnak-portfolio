// components/WorkTools.tsx
// Search and the light switch. On All Work they hang from the beam at the far
// right; on phones, where the filters fill the beam, they sit beside the title.
// On the page of one piece of work they stand in the footer (FooterTools).
"use client";
import dynamic from "next/dynamic";
import SearchSign from "./SearchSign";

// It needs to know the visitor's own setting, so it is only drawn in the browser.
const ThemeToggle = dynamic(() => import("./ThemeToggle").then((mod) => mod.ThemeToggle), {
  ssr: false,
  loading: () => <span className="btn-icon" />,
});

export default function WorkTools({ place }: { place: "beam" | "title" | "foot" }) {
  return (
    <div className={`work-tools work-tools-${place}`}>
      <span>
        <SearchSign />
      </span>
      <span>
        <ThemeToggle />
      </span>
    </div>
  );
}
