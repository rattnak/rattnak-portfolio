// lib/github.ts
// Server-side GitHub API helpers: cached daily via Next's fetch cache,
// zero client JS, and every failure path degrades to "omit the data"
// so rate limits can never break a page.

export type RepoInfo = {
  stars: number;
  description: string | null;
};

export async function getRepoInfo(repoUrl: string | null): Promise<RepoInfo | null> {
  if (!repoUrl) return null;
  const match = repoUrl.match(/github\.com\/([^/]+)\/([^/#?]+)/);
  if (!match) return null;
  try {
    const res = await fetch(`https://api.github.com/repos/${match[1]}/${match[2]}`, {
      next: { revalidate: 86400 },
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return {
      stars: typeof data.stargazers_count === "number" ? data.stargazers_count : 0,
      description: data.description ?? null,
    };
  } catch {
    return null;
  }
}

export type ActivityItem = {
  repo: string;
  number: number;
  title: string | null;
  url: string;
  date: string;
};

// The events feed gives a pull request's number but not its title, so each
// title is asked for on its own. Without one, the number still tells them apart.
async function getPullTitle(repo: string, number: number): Promise<string | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/pulls/${number}`, {
      next: { revalidate: 86400 },
      headers: { Accept: "application/vnd.github+json" },
    });
    return res.ok ? ((await res.json()).title ?? null) : null;
  } catch {
    return null;
  }
}

export async function getRecentActivity(username = "rattnak"): Promise<ActivityItem[]> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${username}/events/public?per_page=30`,
      {
        next: { revalidate: 86400 },
        headers: { Accept: "application/vnd.github+json" },
      }
    );
    if (!res.ok) return [];
    const events = await res.json();
    if (!Array.isArray(events)) return [];

    const opened = events
      .filter((e) => e?.type === "PullRequestEvent" && e.payload?.action === "opened" && e.payload.number && e.repo?.name)
      .slice(0, 5);
    return Promise.all(
      opened.map(async (e) => {
        const repo: string = e.repo.name;
        const number: number = e.payload.number;
        return {
          repo: repo.replace(`${username}/`, ""),
          number,
          title: await getPullTitle(repo, number),
          url: `https://github.com/${repo}/pull/${number}`,
          date: e.created_at,
        };
      })
    );
  } catch {
    return [];
  }
}

export function formatStars(stars: number): string {
  if (stars >= 1000) return `${(stars / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(stars);
}
