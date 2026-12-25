// components/WorkGrid.tsx
// The one list on the site: projects, curated open source, and
// achievements merged into featured-first shelves of cards, with recent
// GitHub activity on a sheet of paper below them.
import { getWorkItems } from "@/lib/database";
import { getRecentActivity } from "@/lib/github";
import WorkGridClient from "./WorkGridClient";

function relativeTime(date: string): string {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "1d ago";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1mo ago" : `${months}mo ago`;
}

export default async function WorkGrid() {
  const items = await getWorkItems();
  const activity = await getRecentActivity();

  if (items.length === 0) return null;

  return (
    <section id="work" className="painted-in">
      <WorkGridClient items={items} />

      {activity.length > 0 && (
        <div className="work-recent">
          <h2>Recent activity on GitHub</h2>
          <ul>
            {activity.map((item, i) => (
              <li key={i}>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.kind === "pr" ? "Pull request" : "Push"}, {item.repo}: {item.title}
                </a>
                <span>{relativeTime(item.date)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
