// components/FooterTools.tsx
// Search and the light switch in the footer, only on the pages about one piece
// of work. All Work has them on its beam, and the older pages in their navbar.
"use client";
import { usePathname } from "next/navigation";
import WorkTools from "./WorkTools";
import "@/styles/search.css";

export default function FooterTools() {
  return /^\/(projects|achievements|open-source)\/[^/]+\/?$/.test(usePathname()) ? <WorkTools place="foot" /> : null;
}
