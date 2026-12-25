// components/WorkCard.tsx
// One paper card for every kind of work. The title is the link and stretches
// over the whole card; the picture's arrows lie on top of it, outside the link.
import Link from "next/link";
import type { WorkItem } from "@/lib/database";
import CardPictures from "./CardPictures";

const MAX_SKILLS = 3;

// Puts the note right above the pointer, or above the button for keyboard and
// touch, and keeps it inside the card.
function placeNote(button: HTMLElement, x?: number) {
  const note = button.nextElementSibling as HTMLElement;
  const list = button.closest("ul")!.getBoundingClientRect();
  const b = button.getBoundingClientRect();
  const middle = (x ?? b.left + b.width / 2) - list.left - note.offsetWidth / 2;
  note.style.left = `${Math.max(0, Math.min(middle, list.width - note.offsetWidth))}px`;
  note.style.bottom = `${list.bottom - b.top + 4}px`;
}

export default function WorkCard({ item, lines }: { item: WorkItem; lines: { key: string; label: string }[] }) {
  const more = item.skills.length - MAX_SKILLS;
  return (
    <article className="work-paper">
      <CardPictures pictures={item.pictures} title={item.title} />
      {item.featured && <span className="work-featured">Featured</span>}
      <h2>
        {!item.href ? (
          item.title
        ) : item.external ? (
          <a href={item.href} target="_blank" rel="noreferrer">
            {item.title}
          </a>
        ) : (
          <Link href={item.href}>{item.title}</Link>
        )}
      </h2>
      {item.pitch && <p className="work-pitch">{item.pitch}</p>}
      {item.skills.length > 0 && (
        <ul className="work-skills" aria-label="Skills">
          {item.skills.slice(0, MAX_SKILLS).map((skill) => (
            <li key={skill}>
              <mark>{skill}</mark>
            </li>
          ))}
          {more > 0 && (
            <li>
              <button
                type="button"
                className="work-more"
                aria-describedby={`skills-${item.key}`}
                onPointerEnter={(e) => placeNote(e.currentTarget, e.clientX)}
                onFocus={(e) => !e.currentTarget.matches(":hover") && placeNote(e.currentTarget)}
                onKeyDown={(e) => e.key === "Escape" && e.currentTarget.blur()}
              >
                {more} more
              </button>
              <span role="tooltip" id={`skills-${item.key}`} className="work-note">
                {item.skills.slice(MAX_SKILLS).join(", ")}
              </span>
            </li>
          )}
        </ul>
      )}
      <p className="work-foot">
        <span className="work-ribbons">
          {lines.map((l) => (
            <span key={l.key} data-line={l.key}>
              {l.label}
            </span>
          ))}
        </span>
        {item.dateLabel && <span className="work-date">{item.dateLabel}</span>}
      </p>
    </article>
  );
}
