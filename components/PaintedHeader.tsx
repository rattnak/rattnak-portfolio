// The top of the pages that belong to the painted world: her name and the menu
// sit where they do on the map, on a sky with a bank of clouds under them. The
// sky scrolls away; the name and the menu stay, on a slim strip of it.
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/work", label: "All Work" },
  { href: "/about", label: "About" },
];

export default function PaintedHeader() {
  const path = usePathname();
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const look = () => setStuck(window.scrollY > 24);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);

  return (
    <>
      <header className="painted-header" data-stuck={stuck}>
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
      <div className="painted-sky" aria-hidden="true" />
    </>
  );
}
