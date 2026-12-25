// The wooden arrow from the booths, as a link: three planks, none sawn to
// quite the same length, with the words burnt into them.
import Link from "next/link";

const GRAIN = [
  "M30 9C80 6 120 12 198 8", "M24 15C90 18 150 12 204 16",
  "M12 31C18 29 26 32 34 30", "M196 28C202 27 206 30 210 28",
  "M22 46C90 42 140 50 200 45", "M30 53C80 56 150 50 196 54",
];

export default function BackToMap() {
  return (
    <Link href="/" className="back-sign">
      <svg viewBox="0 0 216 62" preserveAspectRatio="none" aria-hidden="true">
        <path className="edge" d="M2 31 28 2H204V20H214V41H202V60H28Z" />
        <path fill="#e2ab66" d="M27 5H201V21H12Z" />
        <path fill="#cc8f4b" d="M10 23H211V39H10L4 31Z" />
        <path fill="#d9a05b" d="M12 41H199V57H28Z" />
        <g className="grain">
          {GRAIN.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </svg>
      <span>
        <i>Back to </i>
        <b>map</b>
      </span>
    </Link>
  );
}
