// app/page.tsx
import World from "@/components/world/World";
import { getStations } from "@/lib/stations";

// 60s, matching /projects/[slug]: a content edit shows on the shelves within
// a minute. The Supabase webhook to /api/revalidate makes it appear sooner.
export const revalidate = 60;

const description =
  "Chanrattnak Mong, a software engineer from Battambang, now in Boston. Ride a small painted railway through her projects, competitions, programs, and open source work.";

export const metadata = {
  description,
  openGraph: {
    title: "Chanrattnak Mong - Software Engineer",
    description,
    url: "https://rattnak.com",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Chanrattnak Mong - Software Engineer", description },
};

export default async function Home() {
  return <World stations={await getStations()} />;
}
