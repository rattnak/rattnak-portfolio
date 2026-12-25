// The wooden arrow from the booths, as a link: three planks, none sawn to
// quite the same length, with the words burnt into them.
import Link from "next/link";

const ARROW = "M2 31 28 2H204V14.5H214V47.5H202V60H28Z";
const GRAIN = [
  "M30 10C80 7 120 12 198 9",
  "M12 31C18 29 26 32 34 30", "M196 28C202 27 206 30 210 28",
  "M28 52C80 55 150 49 196 53",
];

export default function BackToMap() {
  return (
    <Link href="/" className="back-sign">
      <svg viewBox="0 0 216 62" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#d0944f" d={ARROW} />
        <path fill="#e2ab66" d="M28 2H204V14.5H17Z" />
        <path fill="#dca35e" d="M17 47.5H202V60H28Z" />
        <g className="grain">
          {GRAIN.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <path className="seam" d="M17 14.5H204M17 47.5H202" />
        <path className="edge" d={ARROW} />
      </svg>
      <span>
        <i>Back to </i>
        <b>map</b>
      </span>
    </Link>
  );
}
