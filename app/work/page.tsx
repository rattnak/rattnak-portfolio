// app/work/page.tsx
// Everything on one page: the filterable grid from version 2. It is the
// quick way in for anyone who would rather scan than explore the map.
import BlogSection from "@/components/BlogSection";
import WorkGrid from "@/components/WorkGrid";

export const revalidate = 60;

export const metadata = {
  title: "Work",
  description: "Every project, competition, program, and open source contribution by Chanrattnak Mong, in one list.",
};

export default function WorkPage() {
  return (
    <>
      <div className="container page-container" style={{ paddingBottom: "1.5rem" }}>
        <h1 style={{ fontSize: "var(--text-3xl)" }}>Work</h1>
      </div>
      <WorkGrid />
      <BlogSection />
    </>
  );
}
