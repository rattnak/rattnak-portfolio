// The top of the pages that belong to the painted world: her name and the menu
// sit where they do on the map, on a sky with a bank of clouds under them.
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/work", label: "All Work" },
  { href: "/about", label: "About" },
];

export default function PaintedHeader() {
  const path = usePathname();
  return (
    <header className="painted-header">
      <div className="painted-name">
        <Link href="/">Chanrattnak Mong</Link>
        <p>Software engineer</p>
      </div>
      <nav aria-label="Main">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
