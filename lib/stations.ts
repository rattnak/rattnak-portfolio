// lib/stations.ts
// The six stations of the painted homepage and the books on their shelves.
//
// The database stays the source of truth for the work itself. This file holds
// what the database does not know: which shelf a piece of work belongs on, a
// title short enough for a book spine, and which pictures to show first.
// Anything new in the database appears on its own, on a sensible shelf.
import {
  getOpenSourceContributionsGroupedByProject,
  getWorkItems,
  type OpenSourceProjectGroup,
  type WorkItem,
} from "@/lib/database";

export type LineId = "develop" | "design" | "leadership";
export type StationId = "education" | "internships" | "projects" | "competitions" | "programs" | "opensource";

export type Book = {
  id: string;
  title: string;
  /** Year, month, then day and order when they are known. Null when undated. */
  date: number[] | null;
  where?: string;
  text: string;
  url?: string;
  images: string[];
  lines: LineId[];
};

export type Station = {
  id: StationId;
  name: string;
  khmer: string;
  /** How the shelf sorts itself. Shelves with a book or two have nothing to sort. */
  algorithm?: "insertion" | "selection" | "quick" | "merge";
  books: Book[];
};

const LINE_IDS: LineId[] = ["develop", "design", "leadership"];

export const CURATED: Station[] = [
  {
    id: "education",
    name: "Education",
    khmer: "ការអប់រំ",
    books: [
      {
        id: "fhsu",
        title: "Fort Hays State",
        date: [2025, 12],
        where: "Computer Science degree, Magna Cum Laude",
        text: "Finished one semester early with a 3.89 GPA.",
        url: "https://www.fhsu.edu/",
        images: [],
        lines: [],
      },
    ],
  },
  {
    id: "internships",
    name: "Work experience",
    khmer: "បទពិសោធន៍ការងារ",
    books: [
      {
        id: "txt",
        title: "TXT e-tech",
        date: null,
        where: "Milan, Italy",
        text: "Backend engineering with FastAPI and PostgreSQL.",
        images: [],
        lines: [],
      },
      {
        id: "human",
        title: "Human Managed",
        date: null,
        where: "Singapore",
        text: "Cybersecurity automation.",
        images: [],
        lines: [],
      },
    ],
  },
  {
    id: "projects",
    name: "Projects",
    khmer: "គម្រោង",
    algorithm: "merge",
    books: [
      {
        id: "passport",
        title: "AI Learning Passport",
        date: [2026, 6],
        text: "Digital passport web app for an FHSU AI-in-education conference workshop with QR stamp collection.",
        url: "/projects/ibtss-26-ai-learning-passport",
        images: [
          "/projects/ibtss-26-ai-learning-passport/1.png",
          "/projects/ibtss-26-ai-learning-passport/2.png",
        ],
        lines: ["develop", "design"],
      },
      {
        id: "syncia",
        title: "Syncia",
        date: [2026, 4],
        text: "Project coordination platform for FHSU student teams with Azure AD SSO and Microsoft Graph integration.",
        url: "/projects/syncia",
        images: ["/projects/syncia/homepage-email-covered.jpg"],
        lines: ["develop", "design"],
      },
      {
        id: "quickpay",
        title: "QuickPay",
        date: [2025, 8],
        text: "A mobile banking app that links real bank accounts, pays by QR code, and shows where the money actually went.",
        url: "/projects/quickpay-mobile-app",
        images: [
          "/projects/quickpay-mobile-app/1.png",
          "/projects/quickpay-mobile-app/2.png",
          "/projects/quickpay-mobile-app/3.png",
          "/projects/quickpay-mobile-app/4.png",
        ],
        lines: ["develop", "design"],
      },
      {
        id: "ed2go",
        title: "Ed2Go ETL",
        date: [2026, 5],
        text: "Python ETL pipeline syncing course catalog data between Ed2Go and Modern Campus for FHSU's PCE department.",
        url: "/projects/ed2go-modern-campus-etl",
        images: ["/projects/ed2go-modern-campus-etl/ed2go.png"],
        lines: ["develop"],
      },
      {
        id: "gamepulse",
        title: "GamePulse",
        date: [2025, 11],
        text: "A mobile app that turns a stadium crowd into one synchronized light show, flashing thousands of phones in time.",
        url: "/projects/fhsu-gamepulse",
        images: [],
        lines: ["develop", "design"],
      },
      {
        id: "lofi",
        title: "LoFi Focus Timer",
        date: [2025, 9],
        text: "A Pomodoro timer that keeps working offline and syncs your sessions back up the moment you reconnect.",
        url: "/projects/lofi-focus-timer",
        images: ["/projects/lofi-focus-timer/lofi.png"],
        lines: ["develop", "design"],
      },
      {
        id: "crypto",
        title: "RSA and AES",
        date: [2025, 8],
        text: "RSA and AES cryptographic algorithms implemented from scratch in Python with a React frontend.",
        url: "/projects/modern-cryptography-rsa-aes",
        images: ["/projects/modern-cryptography-rsa-aes/RSA.png"],
        lines: ["develop"],
      },
      {
        id: "blackboard",
        title: "Blackboard Queries",
        date: [2025, 2],
        text: "Fifty SQL queries that turn Blackboard course data into answers about engagement, tool adoption, and due dates.",
        url: "/projects/fhsu-blackboard-data-queries",
        images: ["/projects/fhsu-blackboard-data-queries/fhsu_illuminate.png"],
        lines: ["develop"],
      },
      {
        id: "philipbank",
        title: "PhilipBank",
        date: [2024, 12],
        text: "A budget board where the categories are yours, drawn as a tree instead of another list of buckets.",
        url: "/projects/philipbank",
        images: ["/projects/philipbank/cover.png"],
        lines: ["design"],
      },
      {
        id: "foodpanda",
        title: "foodpanda FloorExpress",
        date: [2024, 9],
        text: "A chat bot that solves the last hundred metres of a high-rise delivery, with no app for rider or customer.",
        url: "/projects/foodpanda",
        images: ["/projects/foodpanda/cover.png"],
        lines: ["design"],
      },
      {
        id: "safesora",
        title: "SafeSora",
        date: [2024, 3],
        text: "An app that logs drinks by scanning the bottle and shows the week back as a number, not a lecture.",
        url: "/projects/safesora",
        images: ["/projects/safesora/cover.png"],
        lines: ["design"],
      },
      {
        id: "safesangkum",
        title: "SafeSangkum",
        date: [2024, 2],
        text: "Shake your phone three times to alert police and your trusted circle at once, built for late-night travel.",
        url: "/projects/safesangkum-app",
        images: ["/projects/safesangkum-app/cover.png", "/projects/safesangkum-app/team-pic.jpg"],
        lines: ["develop", "design", "leadership"],
      },
      {
        id: "medband",
        title: "MedBand",
        date: [2023, 11],
        text: "A scannable medical ID that gives a bystander what saves a life and a clinician the rest, behind a code.",
        url: "/projects/medband",
        images: ["/projects/medband/cover.png"],
        lines: ["design"],
      },
    ],
  },
  {
    id: "competitions",
    name: "Competitions",
    khmer: "ការប្រកួត",
    algorithm: "selection",
    books: [
      {
        id: "wattwise",
        title: "WattWise",
        date: [2023, 11],
        where: "1st place, FHSU Entrepreneurial Challenge",
        text: "First place at the FHSU Entrepreneurial Challenge: an app that audits household electricity use by camera.",
        url: "/projects/wattwise",
        images: ["/projects/wattwise/cover.png"],
        lines: ["design", "leadership"],
      },
      {
        id: "ncae",
        title: "NCAE CyberGames",
        date: [2025, 3],
        where: "West Region, 1,450 points",
        text: "Represented FHSU in a regional CTF, scoring 1,450 points across exploitation, crypto, and OSINT.",
        url: "/achievements/ncae-cybergames-2025-west-region",
        images: ["/achievements/ncae-cybergames-2025-west-region/scoreboard.jpeg"],
        lines: ["leadership"],
      },
      {
        id: "yourmedi",
        title: "YourMedi",
        date: [2023, 8],
        where: "2nd place, Asia-Pacific",
        text: "Led 7 students to 2nd place in Asia-Pacific with a digital medical records app for Cambodia.",
        url: "/achievements/t4g-yourmedi",
        images: ["/achievements/t4g-yourmedi/cover.png"],
        lines: ["develop", "design", "leadership"],
      },
      {
        id: "unitwin",
        title: "UNESCO UNITWIN",
        date: [2024, 1],
        where: "Top 3, Data Science Camp",
        text: "Top 3 of the 2024 UNESCO UNITWIN Data Science Camp, five days across the full pipeline.",
        url: "/achievements/handong-unesco-unitwin-top-3-participant",
        images: ["/achievements/handong-unesco-unitwin-top-3-participant/top-3.jpg"],
        lines: ["leadership"],
      },
    ],
  },
  {
    id: "programs",
    name: "Programs",
    khmer: "កម្មវិធី",
    algorithm: "insertion",
    books: [
      {
        id: "cop28",
        title: "COP28 Dubai",
        date: [2023, 12],
        where: "Cambodian Seed Delegate",
        text: "Cambodia's delegate to COP28 in Dubai, representing the country at the UN climate conference.",
        url: "/achievements/cambodian-seed-delegate-cop28-uae",
        images: ["/achievements/cambodian-seed-delegate-cop28-uae/cop28-venue.jpg"],
        lines: ["leadership"],
      },
      {
        id: "wecode",
        title: "Harvard WECode",
        date: [2025, 10],
        where: "Distinguished Tech Fellow",
        text: "Selected as a Tech Fellow for Harvard WECode 2026, a leading student-led women-in-tech conference.",
        url: "/achievements/harvard-wecode-2026-distinguished-tech-fellow",
        images: [
          "/achievements/harvard-wecode-2026-distinguished-tech-fellow/cover.jpg",
          "/achievements/harvard-wecode-2026-distinguished-tech-fellow/distinguished-cert.jpg",
        ],
        lines: ["leadership"],
      },
      {
        id: "founder",
        title: "Startup Founder",
        date: [2022, 11],
        where: "Techo Startup Center",
        text: "Founded a startup through the Techo Startup Center incubation track, from model to go-to-market.",
        url: "/achievements/founder-safesangkum",
        images: [
          "/achievements/founder-safesangkum/present.jpg",
          "/achievements/founder-safesangkum/demo-day.jpg",
        ],
        lines: ["design", "leadership"],
      },
      {
        id: "seeds24",
        title: "Huawei Seeds Ambassador",
        date: [2024, 3],
        where: "Global Ambassador 2024",
        text: "One of 10 Global Ambassadors worldwide and Asia-Pacific's Top 1 Seed for the 2024 program.",
        url: "/achievements/huawei-seeds-for-the-future-global-ambassador-2024",
        images: ["/achievements/huawei-seeds-for-the-future-global-ambassador-2024/seed-panelist.jpeg"],
        lines: ["leadership"],
      },
      {
        id: "techpreneur",
        title: "Techpreneur",
        date: [2024, 6],
        where: "Founding cohort",
        text: "Founding cohort of a 9-month full-stack bootcamp, shipping finance and delivery applications.",
        url: "/work",
        images: ["/achievements/student-representative-speaker-dichi-academy-launch/techpreneur-speech.jpg"],
        lines: ["develop", "design", "leadership"],
      },
      {
        id: "seeds23",
        title: "Huawei Seeds 2023",
        date: [2023, 8],
        where: "Cambodian Seed Delegate",
        text: "Cambodia's delegate to the 2023 program, representing the country on stage at the Shanghai summit.",
        url: "/achievements/cambodian-seed-delegate-huawei-seeds-for-the-future-2023",
        images: [
          "/achievements/cambodian-seed-delegate-huawei-seeds-for-the-future-2023/seed-speech.jpeg",
          "/achievements/cambodian-seed-delegate-huawei-seeds-for-the-future-2023/first-china-digital-tour.jpg",
        ],
        lines: ["leadership"],
      },
    ],
  },
  {
    id: "opensource",
    name: "Open source",
    khmer: "កូដបើកចំហ",
    algorithm: "quick",
    books: [
      {
        id: "pr-263",
        title: "Mobile editor drawer",
        date: [2026, 4, 25],
        where: "JSON Schema Studio pull request #263, merged",
        text: "Improved the mobile layout of the editor drawer.",
        url: "https://github.com/ioflux-org/studio-json-schema/pull/263",
        images: ["/open-source/studio-json-schema/homepage.png"],
        lines: [],
      },
      {
        id: "pr-13237",
        title: "Bookdash importer",
        date: [2026, 8, 6],
        where: "Open Library pull request #13237, merged",
        text: "An import scraper that brings Bookdash titles into Open Library.",
        url: "https://github.com/internetarchive/openlibrary/pull/13237",
        images: ["/open-source/openlibrary/homepage.png"],
        lines: [],
      },
      {
        id: "pr-187",
        title: "SEO meta tags",
        date: [2026, 3, 19],
        where: "JSON Schema Studio pull request #187, merged",
        text: "Added search and social sharing tags to the site.",
        url: "https://github.com/ioflux-org/studio-json-schema/pull/187",
        images: ["/open-source/studio-json-schema/homepage.png"],
        lines: [],
      },
      {
        id: "pr-4409",
        title: "Dynamic GSoC years",
        date: [2026, 3, 28, 1],
        where: "OWASP Nest pull request #4409, merged",
        text: "Made the year guidance on the GSoC page fully dynamic.",
        url: "https://github.com/OWASP/Nest/pull/4409",
        images: ["/open-source/owasp-nest/nest-email-covered.jpg"],
        lines: [],
      },
      {
        id: "pr-13497",
        title: "Fix ITAN template",
        date: [2026, 12, 2],
        where: "Open Library pull request #13497, merged",
        text: "Dropped an unusable URL template from the ITAN identifier.",
        url: "https://github.com/internetarchive/openlibrary/pull/13497",
        images: ["/open-source/openlibrary/homepage.png"],
        lines: [],
      },
      {
        id: "pr-245",
        title: "Unified search bar",
        date: [2026, 4, 5],
        where: "JSON Schema Studio pull request #245, merged",
        text: "One search bar with synchronized editor and graph view navigation.",
        url: "https://github.com/ioflux-org/studio-json-schema/pull/245",
        images: ["/open-source/studio-json-schema/homepage.png"],
        lines: [],
      },
      {
        id: "pr-4395",
        title: "Remove unused router",
        date: [2026, 3, 27],
        where: "OWASP Nest pull request #4395, merged",
        text: "Removed an unused routing dependency from the frontend.",
        url: "https://github.com/OWASP/Nest/pull/4395",
        images: ["/open-source/owasp-nest/nest-email-covered.jpg"],
        lines: [],
      },
      {
        id: "pr-13413",
        title: "ITAN importer",
        date: [2026, 9, 1],
        where: "Open Library pull request #13413, merged",
        text: "An import script for the ITAN Global Publishing catalog.",
        url: "https://github.com/internetarchive/openlibrary/pull/13413",
        images: ["/open-source/openlibrary/homepage.png"],
        lines: [],
      },
      {
        id: "pr-200",
        title: "Node popup layout",
        date: [2026, 3, 22, 1],
        where: "JSON Schema Studio pull request #200, merged",
        text: "Fixed the node details popup breaking on small windows.",
        url: "https://github.com/ioflux-org/studio-json-schema/pull/200",
        images: ["/open-source/studio-json-schema/homepage.png"],
        lines: [],
      },
      {
        id: "pr-4410",
        title: "Mentorship smoke tests",
        date: [2026, 3, 28, 2],
        where: "OWASP Nest pull request #4410, merged",
        text: "Added smoke tests for the public mentorship programs page.",
        url: "https://github.com/OWASP/Nest/pull/4410",
        images: ["/open-source/owasp-nest/nest-email-covered.jpg"],
        lines: [],
      },
      {
        id: "pr-196",
        title: "Clearer $ref labels",
        date: [2026, 3, 31],
        where: "JSON Schema Studio pull request #196, merged",
        text: "Showed a meaningful label for reference targets in graph view.",
        url: "https://github.com/ioflux-org/studio-json-schema/pull/196",
        images: ["/open-source/studio-json-schema/homepage.png"],
        lines: [],
      },
      {
        id: "pr-12411",
        title: "Welcome page cleanup",
        date: [2026, 4, 23],
        where: "Open Library pull request #12411, merged",
        text: "Removed an unused parameter from the welcome page.",
        url: "https://github.com/internetarchive/openlibrary/pull/12411",
        images: ["/open-source/openlibrary/homepage.png"],
        lines: [],
      },
      {
        id: "pr-157",
        title: "Hoist keyword sets",
        date: [2026, 3, 22, 0],
        where: "JSON Schema Studio pull request #157, merged",
        text: "Moved keyword sets to module scope in schema type inference.",
        url: "https://github.com/ioflux-org/studio-json-schema/pull/157",
        images: ["/open-source/studio-json-schema/homepage.png"],
        lines: [],
      },
      {
        id: "pr-209",
        title: "Move format toggle",
        date: [2026, 3, 28, 0],
        where: "JSON Schema Studio pull request #209, merged",
        text: "Moved the format toggle into the editor panel.",
        url: "https://github.com/ioflux-org/studio-json-schema/pull/209",
        images: ["/open-source/studio-json-schema/homepage.png"],
        lines: [],
      },
    ],
  },
];

const slugOf = (url?: string) => url?.split("/").pop() ?? "";
const dateOf = (iso: string) => {
  const d = new Date(iso);
  return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
};

/** Cut a long title at a word so it fits on a spine. */
export function shorten(title: string, max = 24): string {
  if (title.length <= max) return title;
  const cut = title.slice(0, max + 1);
  const at = cut.lastIndexOf(" ");
  return (at > 8 ? cut.slice(0, at) : cut.slice(0, max)).replace(/[\s,;:.&(-]+$/, "");
}

function fromWork(item: WorkItem, known?: Book): Book {
  const slug = item.key.replace(/^work-/, "");
  const [year, month] = dateOf(item.sortDate);
  return {
    id: known?.id ?? slug,
    title: known?.title ?? shorten(item.title),
    date: [year, month],
    where: known?.where ?? item.outcome ?? undefined,
    text: item.pitch || known?.text || "",
    url: item.href ?? known?.url,
    images: known?.images.length ? known.images : item.cover ? [item.cover] : [],
    lines: LINE_IDS.filter((l) => item.categories.includes(l)),
  };
}

function shelfWork(items: WorkItem[]): Map<StationId, Book[]> {
  const shelves = new Map<StationId, Book[]>();
  const known = CURATED.filter((s) => ["projects", "competitions", "programs"].includes(s.id));
  for (const item of items) {
    if (!item.key.startsWith("work-")) continue;
    const slug = item.key.replace(/^work-/, "");
    let home: StationId = item.href?.startsWith("/projects/") ? "projects" : "programs";
    let match: Book | undefined;
    for (const s of known) {
      const found = s.books.find(
        (b) => slugOf(b.url) === slug || (b.id === "techpreneur" && /^techpre/i.test(item.title)),
      );
      if (found) {
        home = s.id;
        match = found;
      }
    }
    shelves.set(home, [...(shelves.get(home) ?? []), fromWork(item, match)]);
  }
  return shelves;
}

function shelfPullRequests(groups: OpenSourceProjectGroup[]): Book[] {
  const known = new Map(CURATED.find((s) => s.id === "opensource")!.books.map((b) => [b.url, b]));
  return groups.flatMap((g) =>
    g.contributions
      .filter((c) => c.merged)
      .map((c) => {
        const match = c.prUrl ? known.get(c.prUrl) : undefined;
        const number = c.prUrl?.match(/\/pull\/(\d+)/)?.[1];
        return {
          id: `pr-${c.id}`,
          title: match?.title ?? shorten(c.description),
          date: match?.date ?? dateOf(c.date),
          where: match?.where ?? `${g.projectName}${number ? ` pull request #${number}` : ""}, merged`,
          text: match?.text ?? c.description,
          url: c.prUrl ?? `/open-source/${g.slug}`,
          images: match?.images ?? (g.imageUrl ? [g.imageUrl] : []),
          lines: [],
        };
      }),
  );
}

/** Every shelf, filled from the database, with the curated books as the fallback. */
export async function getStations(): Promise<Station[]> {
  const [items, groups] = await Promise.all([
    getWorkItems().catch((error) => {
      console.error("Stations: using the curated books.", error);
      return [] as WorkItem[];
    }),
    getOpenSourceContributionsGroupedByProject().catch(() => [] as OpenSourceProjectGroup[]),
  ]);
  const shelves = shelfWork(items);
  const pulls = shelfPullRequests(groups);
  return CURATED.map((s) => {
    const live = s.id === "opensource" ? pulls : shelves.get(s.id);
    return live?.length ? { ...s, books: live } : s;
  });
}
