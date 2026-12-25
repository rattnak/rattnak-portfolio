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
  // When Vercel rebuilds the homepage in the background, Next.js calls it "/index".
  if (path === "/" || path === "/index") return <main>{children}</main>;
  if (PAINTED.test(path)) {
    return (
      <div className="painted">
        <PaintedHeader />
        <main>{children}</main>
        {/* The search sign and the light switch are in the footer of All Work and of the pages about one piece
            of work. About shows neither; the search shortcut still works there. */}
        <CommandPalette sign={false} />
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
