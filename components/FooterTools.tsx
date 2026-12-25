// components/FooterTools.tsx
// Search and the light switch in the footer, on All Work and on the
// pages about one piece of work. The older pages have them in their navbar.
"use client";
import { usePathname } from "next/navigation";
import WorkTools from "./WorkTools";
import "@/styles/search.css";

export default function FooterTools() {
  return /^\/(work|(projects|achievements|open-source)\/[^/]+)\/?$/.test(usePathname()) ? <WorkTools /> : null;
}
