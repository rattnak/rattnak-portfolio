// components/WorkHead.tsx
// The top of every page about one piece of work: where you are, the title,
// and wooden boards that lead straight to the code, the live site, a deck or an
// article. Once it has scrolled away, a slim strip with the same links stays
// under the menu. The strip is laid over the page, so the text never jumps.
"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { STICKERS, stickerKind, stickerWords } from "@/lib/stickers";
import Breadcrumb, { type Crumb } from "./Breadcrumb";
import Tag from "./Tag";
import "@/styles/stickers.css";
import "@/styles/work-page.css";

type Props = {
  trail: Crumb[];
  title: string;
  links: { label: string; url: string }[];
  /** The small line above the title: categories, dates, results. */
  meta: ReactNode;
  skills?: string[];
};

export default function WorkHead({ trail, title, links, meta, skills = [] }: Props) {
  const [gone, setGone] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!end.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setGone(!entry.isIntersecting && entry.boundingClientRect.top < 100),
      { rootMargin: "-64px 0px 0px 0px" },
    );
    observer.observe(end.current);
    return () => observer.disconnect();
  }, []);

  const stickers = () =>
    links.length > 0 && (
      <div className="stickers">
        {links.map(({ label, url }) => {
          const kind = stickerKind(label, url),
            words = stickerWords(label, url);
          return (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={kind}
              aria-label={`${words}, opens in a new tab`}
              title={words}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={STICKERS[kind]} />
              </svg>
              <span>{words}</span>
            </a>
          );
        })}
      </div>
    );

  return (
    <>
      <div className="work-head painted-in">
        <div className="work-top">
          <Breadcrumb trail={trail} />
          {stickers()}
        </div>
        <h1>{title}</h1>
        <div className="work-meta">{meta}</div>
        {skills.length > 0 && (
          <div className="work-gained">
            <h2>Skills I gained</h2>
            <ul className="work-tags">
              {skills.map((skill) => (
                <li key={skill}>
                  <Tag size="sm">{skill}</Tag>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div ref={end} />
      </div>
      {gone && (
        <div className="work-strip">
          <div className="painted-in">
            <Breadcrumb condensed trail={trail} />
            {stickers()}
          </div>
        </div>
      )}
    </>
  );
}
