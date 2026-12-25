// components/WorkTools.tsx
// Search and the light switch on All Work. They hang from the beam at the far
// right; on phones, where the filters fill the beam, they sit beside the title.
"use client";
import dynamic from "next/dynamic";
import SearchSign from "./SearchSign";

// It needs to know the visitor's own setting, so it is only drawn in the browser.
const ThemeToggle = dynamic(() => import("./ThemeToggle").then((mod) => mod.ThemeToggle), {
  ssr: false,
  loading: () => <span className="btn-icon" />,
});

export default function WorkTools({ place }: { place: "beam" | "title" }) {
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
