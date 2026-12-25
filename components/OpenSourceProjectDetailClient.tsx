// components/OpenSourceProjectDetailClient.tsx
"use client";
import Tag from "./Tag";
import WorkHead from "./WorkHead";
import { WORK_CATEGORY_META } from "@/lib/database";

type Contribution = {
  id: number;
  description: string;
  prUrl: string | null;
  githubUrl: string | null;
  merged: boolean;
  date: Date | string;
};

type ProjectGroup = {
  projectName: string;
  organization: string | null;
  githubUrl: string | null;
  // Labeled links, absorbed from the old liveUrl column. Rendered in the
  // amber signal; the repo link above stays teal.
  links: { label: string; url: string }[] | null;
  // Union of the group's per-PR skills, assembled in getOpenSource-
  // ContributionsGroupedByProject. Open source had no skills at all before
  // the Work migration added the column.
  skills: string[];
  mergedCount: number;
  totalCount: number;
  contributions: Contribution[];
};

type Props = {
  group: ProjectGroup;
  repoInfo?: { stars: string; description: string | null } | null;
};

export default function OpenSourceProjectDetailClient({ group, repoInfo }: Props) {
  const sortedContributions = [...group.contributions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const links = [
    ...(group.githubUrl ? [{ label: "View on GitHub", url: group.githubUrl }] : []),
    ...(group.links ?? []),
  ];

  return (
    <>
      <WorkHead
        title={group.projectName}
        links={links}
        trail={[{ label: "Work", href: "/work" }, WORK_CATEGORY_META.opensource, { label: group.projectName }]}
        meta={
          <>
            {group.organization && <span>{group.organization}</span>}
            <span className="work-pick">
              {group.mergedCount} of {group.totalCount} merged
            </span>
          </>
        }
      />

      <div className="work-sheet painted-in">
        {/* Same Tag component and palette the project and achievement pages
            use, so a skill is the same colour everywhere it appears. */}
        {group.skills.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.5rem',
              marginBottom: '1.5rem',
            }}
          >
            {group.skills.map((skill) => (
              <Tag key={skill} size="sm">
                {skill}
              </Tag>
            ))}
          </div>
        )}

        {repoInfo && (
          <p
            className="instrument"
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--text-muted)',
              marginBottom: '1rem',
            }}
          >
            &#9733; {repoInfo.stars}
            {repoInfo.description ? <> &middot; {repoInfo.description}</> : null}
          </p>
        )}

        <p style={{
          fontSize: 'var(--text-md)',
          lineHeight: 1.6,
          color: 'var(--text-secondary)',
          marginBottom: '2.5rem'
        }}>
          {group.totalCount} pull request{group.totalCount === 1 ? "" : "s"} submitted to {group.projectName}
          {group.organization ? ` (${group.organization})` : ""}, summarized below.
        </p>

        {/* PR list */}
        <div>
          <h2 className="detail-section-title">
            Pull Requests
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {sortedContributions.map((c) => (
              <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div className="flex items-center flex-wrap" style={{ gap: '0.5rem', fontSize: 'var(--text-xs)' }}>
                  {c.merged && (
                    <span style={{ color: 'var(--accent-primary)', fontWeight: 500 }}>
                      Merged
                    </span>
                  )}
                  <span style={{ color: 'var(--text-muted)' }}>&middot;</span>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                    {new Date(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                <p style={{
                  fontSize: 'var(--text-ui)',
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                  margin: 0
                }}>
                  {c.description}
                </p>

                {c.prUrl && (
                  <a
                    href={c.prUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="project-card-link"
                    style={{ fontSize: 'var(--text-sm)', alignSelf: 'flex-start' }}
                  >
                    View PR &#8594;
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
