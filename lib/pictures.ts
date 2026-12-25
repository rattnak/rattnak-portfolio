// lib/pictures.ts
// Every picture of the work, in the order it is shown, each with a description
// for people who cannot see it. The books on the map and the cards on /work
// both read this list. Keys are slugs: the same ones the URLs and the folders
// in public/ use. Work that is not here falls back to its cover in the database.

export type Picture = { src: string; alt: string };

const list = (folder: string, ...pictures: [file: string, alt: string][]): Picture[] =>
  pictures.map(([file, alt]) => ({ src: `/${folder}/${file}`, alt }));

const PICTURES: Record<string, Picture[]> = {
  "ibtss-26-ai-learning-passport": list(
    "projects/ibtss-26-ai-learning-passport",
    ["1.png", "Four phone screens of the passport: the workshop agenda, QR station check-in, a participant toolkit, and resources for after the workshop."],
    ["2.png", "The finished passport on two phones with its stamps collected, next to the public badge page that can be shared on LinkedIn."],
  ),
  syncia: list(
    "projects/syncia",
    ["homepage-email-covered.jpg", "The Syncia home page: three project cards, a focus mode panel, and quick links."],
  ),
  "quickpay-mobile-app": list(
    "projects/quickpay-mobile-app",
    ["1.png", "QuickPay screens: the home page with recent transactions, and a transaction being exported, opened, and split with a group."],
    ["2-email-covered.png", "QuickPay screens for sending money from more than one bank, requesting it with a QR code, and saving a favorite contact."],
    ["3.png", "QuickPay budget screens: an overview, a graph of spending categories, a list of linked bank accounts, and a form for a new category."],
    ["4-email-covered.png", "QuickPay screens for signing in, entering a name, contacting support, and viewing a profile."],
  ),
  "ed2go-modern-campus-etl": list(
    "projects/ed2go-modern-campus-etl",
    ["ed2go.png", "The ed2go and Modern Campus logos with arrows pointing both ways between them."],
  ),
  "lofi-focus-timer": list(
    "projects/lofi-focus-timer",
    ["lofi.png", "The LoFi Focus timer set to 25 minutes in a pink and purple ring, with counts for the day and a task list below."],
  ),
  "modern-cryptography-rsa-aes": list(
    "projects/modern-cryptography-rsa-aes",
    ["RSA.png", "A web form for encrypting text with AES, with tabs for RSA and digital signatures."],
  ),
  "fhsu-blackboard-data-queries": list(
    "projects/fhsu-blackboard-data-queries",
    ["fhsu_illuminate.png", "The welcome page of Anthology Illuminate, with links to its reports and its developer data."],
  ),
  philipbank: list(
    "projects/philipbank",
    ["cover.png", "Two phone screens of an expense tracking board where budget categories branch out like a tree."],
  ),
  foodpanda: list(
    "projects/foodpanda",
    ["cover.png", "A chat bot conversation on a phone that sets up a floor delivery, next to a dashboard of customer orders."],
  ),
  safesora: list(
    "projects/safesora",
    ["cover.png", "Four phone screens of SafeSora: scanning a bottle, a weekly report, reminders, and an account page."],
  ),
  "safesangkum-app": list(
    "projects/safesangkum-app",
    ["cover.png", "The SafeSangkum name and logo on a phone, with the line: Your safe society."],
    ["team-pic.jpg", "Four people in matching startup shirts on stage with a presenter, holding a framed certificate."],
  ),
  medband: list(
    "projects/medband",
    ["cover.png", "Four phone screens of MedBand, from scanning a QR code to seeing an emergency medical ID or unlocking the full one."],
  ),
  wattwise: list(
    "projects/wattwise",
    ["cover.png", "Three phone screens of WattWise: scanning an energy label, the home page, and scanning an electricity bill."],
  ),
  rewind: list(
    "projects/rewind",
    ["cover.jpg", "Four phone screens of Rewind: scanning a bottle of medicine, the suggested card, the cart, and the purchase history."],
  ),
  "ncae-cybergames-2025-west-region": list(
    "achievements/ncae-cybergames-2025-west-region",
    ["scoreboard.jpeg", "The competition scoreboard: a bar chart of team scores above a table of captured flags."],
  ),
  "t4g-yourmedi": list(
    "achievements/t4g-yourmedi",
    ["cover.png", "Three phone screens of YourMedi showing prescriptions, vaccinations, and blood test results."],
  ),
  "handong-unesco-unitwin-top-3-participant": list(
    "achievements/handong-unesco-unitwin-top-3-participant",
    ["top-3.jpg", "Chanrattnak on stage receiving her certificate of completion, with the same certificate on the screen behind her."],
  ),
  "cambodian-seed-delegate-cop28-uae": list(
    "achievements/cambodian-seed-delegate-cop28-uae",
    ["seed-dubai.jpeg", "A large group in front of a screen that reads Talent and Green Summit, Dec 5, 2023, Dubai, UAE."],
    ["cop28-venue.jpg", "A group sitting together in front of a wall covered in English and Arabic lettering."],
  ),
  "harvard-wecode-2026-distinguished-tech-fellow": list(
    "achievements/harvard-wecode-2026-distinguished-tech-fellow",
    ["cover.jpg", "A lecture hall with rows of blue seats, where an audience listens to a speaker beside a Harvard WECode banner."],
    ["distinguished-cert.jpg", "Chanrattnak holding her certificate, standing with four other people in front of a blackboard."],
  ),
  "founder-safesangkum": list(
    "achievements/founder-safesangkum",
    ["cover.jpg", "Four people in matching startup shirts on stage with a presenter, holding a framed certificate."],
    ["present.jpg", "Chanrattnak presenting with a microphone on stage, with a teammate standing beside her."],
    ["demo-day.jpg", "A full conference room facing a screen that reads Demo Day."],
  ),
  "huawei-seeds-for-the-future-global-ambassador-2024": list(
    "achievements/huawei-seeds-for-the-future-global-ambassador-2024",
    ["seed-panelist.jpeg", "A panel of speakers on a Huawei stage, with Chanrattnak's name and portrait on the screen among the panelists."],
  ),
  "student-representative-speaker-dichi-academy-launch": list(
    "achievements/student-representative-speaker-dichi-academy-launch",
    ["techpreneur-speech.jpg", "Chanrattnak speaking at a podium, with her name and the words Student Representative on the screen behind her."],
  ),
  "cambodian-seed-delegate-huawei-seeds-for-the-future-2023": list(
    "achievements/cambodian-seed-delegate-huawei-seeds-for-the-future-2023",
    ["seed-speech.jpeg", "Chanrattnak speaking into a microphone on stage among other participants who are holding their certificates."],
    ["first-china-digital-tour.jpg", "More than a hundred people on a wide staircase under a banner that welcomes APAC Seeds for the Future."],
  ),
  openlibrary: list(
    "open-source/openlibrary",
    ["homepage.png", "The Open Library home page with rows of trending and classic books."],
  ),
  "owasp-nest": list(
    "open-source/owasp-nest",
    ["nest-email-covered.jpg", "Chanrattnak's member page on OWASP Nest, with her contributions and recent issues."],
  ),
  "studio-json-schema": list(
    "open-source/studio-json-schema",
    ["homepage.png", "JSON Schema Studio: a schema in the editor on the left, drawn as a graph of connected boxes on the right."],
  ),
};

// Older pictures that show an email address, and the copies that cover it.
const COVERED: Record<string, string> = {
  "/projects/syncia/homepage.png": "/projects/syncia/homepage-email-covered.jpg",
  "/open-source/owasp-nest/nest.png": "/open-source/owasp-nest/nest-email-covered.jpg",
  "/projects/quickpay-mobile-app/2.png": "/projects/quickpay-mobile-app/2-email-covered.png",
  "/projects/quickpay-mobile-app/4.png": "/projects/quickpay-mobile-app/4-email-covered.png",
};

/**
 * The pictures of one piece of work, cover first. A cover chosen in the
 * database leads, so changing it there still changes the site.
 */
export function picturesFor(slug: string, cover?: string | null, title = ""): Picture[] {
  const listed = PICTURES[slug] ?? [];
  if (!cover) return listed;
  const src = COVERED[cover] ?? cover;
  const first = listed.find((p) => p.src === src) ?? { src, alt: title ? `A picture of ${title}` : "" };
  return [first, ...listed.filter((p) => p !== first)];
}
