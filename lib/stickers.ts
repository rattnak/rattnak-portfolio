// lib/stickers.ts
// The stickers that lead to the thing itself, in the books on the map and on the
// page of each piece of work: which picture a link gets, and the pictures.
export type StickerKind = "code" | "site" | "deck" | "link" | "project";

export function stickerKind(label: string, url: string): StickerKind {
  if (/^https?:\/\/(www\.)?github\.com\//.test(url)) return "code";
  if (/deck|slides|presentation/i.test(label)) return "deck";
  if (/site|live|demo/i.test(label)) return "site";
  return "link";
}

/** What the sticker says. A link only called "Link" shows where it goes. */
export function stickerWords(label: string, url: string): string {
  return /^link$/i.test(label) ? new URL(url).hostname.replace(/^www\./, "") : label;
}

export const STICKERS: Record<StickerKind, string> = {
  code: "M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.9 1.2 1.9 1.2 1 1.9 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.3 1.3-3.2-.2-.3-.6-1.5.1-3.1 0 0 1-.4 3.3 1.2a11 11 0 0 1 6 0c2.3-1.6 3.3-1.2 3.3-1.2.7 1.6.2 2.8.1 3.1.8.9 1.3 1.9 1.3 3.2 0 4.7-2.8 5.7-5.5 6 .5.4.9 1.1.9 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z",
  site: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18",
  deck: "M3 4h18M5 4v11h14V4M12 15v3M8 21l4-3 4 3",
  link: "M8 16L17 7M9 7h8v8",
  project: "M12 6v14M12 6C10 4.5 7 4 3 4v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2z",
};
