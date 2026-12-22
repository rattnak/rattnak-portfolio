// components/SiteChrome.tsx
// The navbar and footer belong to every page except the painted homepage,
// which fills the screen and carries its own navigation.
"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function SiteChrome({
  navbar,
  footer,
  children,
}: {
  navbar: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const home = usePathname() === "/";
  return (
    <>
      {!home && navbar}
      <main>{children}</main>
      {!home && footer}
    </>
  );
}
