// components/ProjectDetailClient.tsx
"use client";
import Image from "next/image";
import DeckEmbed from "./DeckEmbed";
import Tag from "./Tag";
import WorkHead from "./WorkHead";
import { WORK_CATEGORY_META, projectCategories, type ProjectType } from "@/lib/database";

type TagType = {
  id: number;
  name: string;
  slug: string;
  type: 'TECHNICAL' | 'NON_TECHNICAL';
  color: string | null;
};

type Project = {
  id: number;
  name: string;
  excerpt?: string | null;
  description: string;
  overview?: string | null;
  url: string | null;
  type: ProjectType[];
  tags?: string[];
  tagList?: TagType[];
  imageUrl?: string | null;
  githubUrl?: string | null;
  liveUrl?: string | null;
  // Additional labeled links beyond the repo and the live site: press
  // coverage, a certificate, a write-up. Rendered one button each, the same
  // way the open source detail page renders its links.
  links?: { label: string; url: string }[] | null;
  // A slide deck to embed under the write-up. Kept as its own field rather
  // than an entry in `links`, because a deck renders inline as a viewer, not
  // as a button that navigates away.
  deckUrl?: string | null;
  featured?: boolean;
  startDate: Date | string;
  endDate?: Date | string | null;
};

type Props = {
  project: Project;
};

// The code, the live site, the case study, then every other labeled link.
function projectLinks(project: Project) {
  // A project can carry several types, so each link asks whether its category
  // is among them. projectCategories also reads rows from before that change.
  const categories = projectCategories(project.type);
  const isCode = categories.includes("develop") || categories.includes("opensource");
  const links: { label: string; url: string }[] = [];
  if (isCode && project.githubUrl) links.push({ label: "View on GitHub", url: project.githubUrl });
  if (project.liveUrl) links.push({ label: "Live Website", url: project.liveUrl });
  const rest = (project.links ?? []).filter((l) => l.url !== project.liveUrl);
  // A pitch deck is kept out of `links`, so it needs a name here. Anything else keeps its own.
  if (categories.includes("design") && project.url && !rest.some((l) => l.url === project.url))
    links.push({ label: "View Case Study", url: project.url });
  links.push(...rest);
  return links;
}

export default function ProjectDetailClient({ project }: Props) {
  const tagsWithColors = project.tagList || [];
  const dateLabel = new Date(project.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const endLabel = project.endDate
    ? new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : "Ongoing";
  const categories = projectCategories(project.type);
  // Code-shaped work shows an "-> Ongoing" end even with no endDate, since
  // a repo keeps moving; a finished design piece does not.
  const isOngoingKind = categories.includes("develop") || categories.includes("opensource");
  return (
    <>
      <WorkHead
        title={project.name}
        links={projectLinks(project)}
        // The middle step uses the first category; the line below the title lists them all.
        trail={[{ label: "Work", href: "/work" }, WORK_CATEGORY_META[categories[0]], { label: project.name }]}
        meta={
          <>
            <span>{categories.map((c) => WORK_CATEGORY_META[c].label).join(", ")}</span>
            <span>
              {dateLabel}
              {project.endDate || isOngoingKind ? ` → ${endLabel}` : null}
            </span>
            {project.featured && <span className="work-pick">Featured</span>}
          </>
        }
      >
        {tagsWithColors.length > 0 && (
          <div className="work-tags">
            {tagsWithColors.map((tag) => (
              <Tag key={tag.id} size="sm" color={tag.color}>{tag.name}</Tag>
            ))}
          </div>
        )}
      </WorkHead>

      <div className="work-sheet painted-in">
        {/* TLDR: a distinct callout, not just the first paragraph of body copy.
            The label sits on the box's top border like a fieldset legend,
            rather than as its own line of text inside. */}
        {/* The card already showed `excerpt`, so repeating it here tells a
            reader who just clicked through nothing new. `description` is the
            longer summary and is what belongs on the detail page; the callout
            is dropped entirely on rows where the two are the same text, rather
            than rendering a duplicate of the card line. */}
        {project.description && project.description !== project.excerpt && (
          <div className="project-detail-tldr" style={{ marginBottom: '2.5rem' }}>
            <span className="instrument-label project-detail-tldr-mark">TL;DR</span>
            <p style={{ margin: 0 }}>{project.description}</p>
          </div>
        )}

        {project.imageUrl && (
          <div style={{ marginBottom: '2.5rem', borderRadius: '0.75rem', overflow: 'hidden', backgroundColor: 'var(--background-secondary)' }}>
            <div className="w-full aspect-[16/9] relative">
              <Image src={project.imageUrl} alt={project.name} fill className="object-cover" priority />
            </div>
          </div>
        )}

        {project.overview && (
          <section>
            <h2 className="project-detail-section-title">Overview</h2>
            <div
              className="project-overview-content"
              style={{ fontSize: 'var(--text-base)', lineHeight: 1.7, color: 'var(--text-secondary)' }}
              dangerouslySetInnerHTML={{ __html: project.overview }}
            />
          </section>
        )}

        {/* The deck sits after the write-up: the prose says what the work was,
            the slides show it. `overview` is injected as raw HTML, so the
            embed cannot live inside it and is rendered as a component here. */}
        {project.deckUrl && (
          <section style={{ marginTop: '2.5rem' }}>
            <h2 className="project-detail-section-title">Presentation</h2>
            <DeckEmbed url={project.deckUrl} label={`${project.name} deck`} />
          </section>
        )}
      </div>
    </>
  );
}
