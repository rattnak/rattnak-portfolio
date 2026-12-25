// components/WorkTools.tsx
// Search and the light switch, side by side in the footer. FooterTools says on
// which pages.
"use client";
import dynamic from "next/dynamic";
import SearchSign from "./SearchSign";

// It needs to know the visitor's own setting, so it is only drawn in the browser.
const ThemeToggle = dynamic(() => import("./ThemeToggle").then((mod) => mod.ThemeToggle), {
  ssr: false,
  loading: () => <span className="btn-icon" />,
});

export default function WorkTools() {
  return (
    <div className="work-tools-foot">
      <span>
        <SearchSign />
      </span>
      <span>
        <ThemeToggle />
      </span>
    </div>
  );
}
