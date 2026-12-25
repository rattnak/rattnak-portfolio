// The desk beside the contact form. The laptop on it is open on my GitHub and
// LinkedIn: the screen is real text and real links, the rest is a drawing.
import { GITHUB, LINKEDIN } from "@/lib/social";
import Mailbox from "./Mailbox";

const PAGES = [
  {
    name: "LinkedIn",
    href: LINKEDIN,
    icon: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
  {
    name: "GitHub",
    href: GITHUB,
    icon: "M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z",
  },
];

// Four rows of keys on a base that comes toward the visitor, wider at the front
const KEYS = [0, 1, 2, 3].flatMap((row) => {
  const half = 176 + row * 6;
  const step = (half * 2) / 13;
  return Array.from({ length: 13 }, (_, i) => ({ x: 230 - half + i * step + 1.5, y: 7 + row * 8.5, w: step - 3 }));
});

export default function Laptop() {
  return (
    <div className="room-desk">
      <Mailbox hung />
      <div className="laptop">
        <div className="laptop-lid">
          <div className="laptop-screen">
            <h2>Find me online</h2>
            <ul>
              {PAGES.map(({ name, href, icon }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={icon} />
                    </svg>
                    <span>
                      <b>{name}</b>
                      <small>{href.split("/").pop()}</small>
                    </span>
                    <i aria-hidden="true">&rarr;</i>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <svg className="laptop-base" viewBox="0 0 460 64" aria-hidden="true">
          <path fill="#c9bfae" stroke="#5a3b2a" strokeWidth="2" strokeLinejoin="round" d="M28 1H432L458 54H2Z" />
          <path
            fill="#a89c88"
            stroke="#5a3b2a"
            strokeWidth="2"
            strokeLinejoin="round"
            d="M2 54H458V59Q458 63 453 63H7Q2 63 2 59Z"
          />
          <path fill="#4b4a50" d="M50 4H410L428 42H32Z" />
          {KEYS.map(({ x, y, w }) => (
            <rect key={`${x} ${y}`} x={x} y={y} width={w} height="6.5" rx="1.5" fill="#e9dfc8" />
          ))}
          <path fill="#b5a994" d="M186 45H274L277 52H183Z" />
        </svg>
      </div>
      <div className="desk-top" />
      <div className="desk-legs" />
    </div>
  );
}
