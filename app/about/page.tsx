// app/about/page.tsx
import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import RevealEmail from "@/components/RevealEmail";
import Gallery, { type Photo } from "@/components/about/Gallery";
import Laptop from "@/components/about/Laptop";
import RoomWindow from "@/components/about/RoomWindow";
import Shelf, { type Thing } from "@/components/about/Shelf";
import "@/styles/about.css";

export const metadata = {
  title: "About",
  description:
    "Chanrattnak Mong is a full-stack software engineer who likes making complicated things simpler, across fintech, education, and cybersecurity.",
};

type ExperienceEntry = {
  dates: string;
  role: string;
  company: string;
  bullets: string[];
  outcome: string;
};

// CONTENT REQUIRED FROM CHANRATTNAK: real roles, dates, and outcomes.
// Until supplied, this stays empty and the section hides rather than
// show placeholder data as if it were real.
const EXPERIENCE: ExperienceEntry[] = [];

const SKILLS = [
  "Python",
  "Node.js",
  "TypeScript",
  "React",
  "Next.js",
  "PostgreSQL",
  "AWS",
  "Docker",
  "REST APIs",
  "Event-driven systems",
];

const THINGS: Thing[] = [
  {
    id: "railway",
    name: "Why a railway?",
    picture: "/world/norry.webp",
    width: 341,
    height: 193,
    story: (
      <p>
        The little cart on the map is a norry, a bamboo train. Each stop on the line is a part of my work, and each
        book is one thing I made or took part in.
      </p>
    ),
  },
  {
    id: "education",
    name: "Education",
    picture: "/world/books.webp",
    width: 254,
    height: 147,
    story: (
      <>
        <p>
          <a href="https://www.fhsu.edu/">Fort Hays State University</a>
        </p>
        <p>Computer Science degree, Magna Cum Laude. Finished one semester early with a 3.89 GPA.</p>
        <p className="when">Dec 2025</p>
      </>
    ),
  },
  {
    id: "skills",
    name: "Skills",
    picture: "/world/toolbox.webp",
    width: 308,
    height: 222,
    story: (
      <ul className="room-skills">
        {SKILLS.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
    ),
  },
  { id: "laptop", name: "Contact me", picture: "/world/laptop.webp", width: 342, height: 237, href: "#contact" },
];

// The descriptions say only what can be seen, never who somebody is.
const PHOTOS: Photo[] = [
  { src: "/about/snowflake-founder.jpeg", alt: "Four people standing together outdoors beside tall grass and flowers.", width: 2924, height: 1817 },
  { src: "/about/seed-panelist.jpeg", alt: "Six people seated on a stage under a large screen that introduces the panelists.", width: 1060, height: 706 },
  { src: "/about/dubai.jpeg", alt: "Chanrattnak jumping with her arms raised in the desert.", width: 768, height: 1024 },
  { src: "/about/seed-speech.jpeg", alt: "A row of people on a stage holding certificates, in front of a screen that says 2023 Certificate of Completion.", width: 1086, height: 724 },
  { src: "/about/techpreneur-speech.JPG", alt: "Chanrattnak speaking at a podium in front of a screen that reads Student Representative.", width: 2048, height: 1366 },
  { src: "/about/huawei-speech.jpeg", alt: "Chanrattnak speaking at a podium beside a screen of photos.", width: 1086, height: 724 },
  { src: "/about/seed-dubai.jpeg", alt: "A large group outdoors in front of a screen that says Talent & Green Summit.", width: 1086, height: 725 },
];

export default function AboutPage() {
  return (
    <div className="room">
      <div className="room-top">
        <div className="room-frame portrait" data-wood="oak">
          <Image
            src="/about/Chanrattnak_Mong.jpg"
            alt="Chanrattnak Mong"
            width={1280}
            height={1220}
            sizes="(max-width: 700px) 250px, 300px"
            priority
          />
        </div>

        <div className="room-paper">
          <h1>I build software that takes the busywork off people.</h1>
          <p>
            I&apos;m drawn to the parts of a system that are repetitive, fragmented, or held together by habit rather
            than design. Most of my work sits in that space: full stack products, APIs, integrations, automation, and
            lately, agentic AI that takes over the parts of a job that shouldn&apos;t need a human every time.
          </p>
          <p>
            Not every problem needs an AI solution. I&apos;d rather write a clear script or fix the underlying process
            than bolt a model onto something that just needed better plumbing. I care about accessibility and open
            source because good tools should work for the people who actually use them, not just the people who built
            them.
          </p>
          <p>
            <strong>Humans come first. Technology should make their work better.</strong>
          </p>
        </div>

        <div className="room-side">
          <RoomWindow />
        </div>
      </div>

      <Shelf things={THINGS} first="education" />

      {EXPERIENCE.length > 0 && (
        <section>
          <h2 className="room-board">Experience</h2>
          <div className="room-paper about-experience-table">
            {EXPERIENCE.map((entry, i) => (
              <div key={i} className="about-experience-row">
                <div className="instrument about-experience-dates">{entry.dates}</div>
                <div className="about-experience-body">
                  <h3>
                    {entry.role} &middot; {entry.company}
                  </h3>
                  <ul>
                    {entry.bullets.map((b, j) => (
                      <li key={j}>{b}</li>
                    ))}
                  </ul>
                </div>
                <div className="instrument about-experience-outcome">{entry.outcome}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="room-board">People I have met</h2>
        <Gallery photos={PHOTOS} />
      </section>

      {/* /contact, the laptop on the shelf and the mailbox on the map all lead here. */}
      <section id="contact" className="room-contact">
        <Laptop />
        {/* The form is the letter in an open envelope. */}
        <div className="envelope">
          <svg className="envelope-flap" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true">
            <path className="outside" d="M1 70 188 6Q200 1 212 6L399 70Z" />
            <path className="lining" d="M34 70 190 15Q200 11 210 15L366 70Z" />
          </svg>
          <span className="envelope-seal" aria-hidden="true" />
          <div className="room-paper">
            <h2>Think we&apos;d work well together?</h2>
            <p>
              I&apos;m open to software engineering roles, and always happy to talk about a project or an idea. Message me
              on LinkedIn, or send me an email with the form here.
            </p>
            <ContactForm />
            <RevealEmail />
            <p className="contact-signoff">
              Thanks for stopping by. If something here is broken, I&apos;d genuinely like to know.
            </p>
          </div>
          <svg className="envelope-pocket" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M1 0 190 62Q200 66 210 62L399 0V99H1Z" />
            <path className="fold" d="M1 99 184 57M399 99 216 57" />
          </svg>
        </div>
      </section>
    </div>
  );
}
