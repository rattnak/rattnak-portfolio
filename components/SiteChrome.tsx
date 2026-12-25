// components/SiteChrome.tsx
// The navbar and footer belong to every page except the painted homepage,
// which fills the screen and carries its own navigation. Pages drawn in the
// style of that world keep the footer, under the same header as the map.
"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import PaintedHeader from "./PaintedHeader";
import "@/styles/painted.css";

const ThemeToggle = dynamic(() => import("./ThemeToggle").then((mod) => mod.ThemeToggle), { ssr: false });
const CommandPalette = dynamic(() => import("./CommandPalette"), { ssr: false });

const PAINTED = /^\/(work|about|(projects|achievements|open-source)\/[^/]+)\/?$/;

export default function SiteChrome({
  navbar,
  footer,
  children,
}: {
  navbar: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const path = usePathname();
  if (path === "/") return <main>{children}</main>;
  if (PAINTED.test(path)) {
    return (
      <div className="painted">
        <PaintedHeader />
        <main>{children}</main>
        {/* Search and the light switch live down here on the pages of single works, so the top matches the map. All
            Work has them on its beam. About shows neither; the search shortcut still works there. */}
        {/^\/(work|about)/.test(path) ? (
          <CommandPalette sign={false} />
        ) : (
          <div className="painted-tools">
            <CommandPalette />
            <ThemeToggle />
          </div>
        )}
        {footer}
      </div>
    );
  }
  return (
    <>
      {navbar}
      <main>{children}</main>
      {footer}
    </>
  );
}
