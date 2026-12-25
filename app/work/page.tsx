// app/work/page.tsx
// Everything on one page, for anyone who would rather scan than explore the
// map: the same work as the booths, as paper cards standing on wooden shelves.
import BlogSection from "@/components/BlogSection";
import WorkGrid from "@/components/WorkGrid";
import WorkTools from "@/components/WorkTools";

export const revalidate = 60;

export const metadata = {
  title: "All Work",
  description: "Every project, competition, program, and open source contribution by Chanrattnak Mong, on one page.",
};

export default function WorkPage() {
  return (
    <>
      <div className="painted-in painted-title">
        <h1>All Work</h1>
        <WorkTools place="title" />
      </div>
      <WorkGrid />
      <BlogSection />
    </>
  );
}
