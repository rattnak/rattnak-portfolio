// lib/workDates.ts
// One rule for the date a piece of work shows, shared by the books and the
// cards: finished work shows when it ended, ongoing work shows when it began.

// Work Chanrattnak has confirmed is still going, by slug. A missing end date
// alone does not prove it, so work outside this list shows its plain date.
const ONGOING = new Set<string>(["fhsu-curriculum-mapping"]);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export type ShownDate = { iso: string; ongoing: boolean; label: string };

export function shownDate(slug: string, start: string, end: string | null = null): ShownDate {
  const ongoing = !end && ONGOING.has(slug);
  const iso = end ?? start;
  // Dates are stored as days in UTC. Reading them in local time would move the first of a month back.
  const d = new Date(iso);
  const month = `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  return { iso, ongoing, label: ongoing ? `Since ${month}` : month };
}

type Dated = { ongoing: boolean; sortDate: string };

/** Ongoing work first, then the newest date shown. */
export const byDateShown = (a: Dated, b: Dated) =>
  Number(b.ongoing) - Number(a.ongoing) || new Date(b.sortDate).getTime() - new Date(a.sortDate).getTime();
