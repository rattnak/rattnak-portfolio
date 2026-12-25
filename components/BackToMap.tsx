// The way back to the map: an arrow cut from the same old wood as the search
// sign, with the words burnt into it.
import Link from "next/link";

const ARROW = "M1 22 15 1H146Q149 1 149 4V39Q149 43 145 43H15Z";
const GRAIN = [5, 9.5, 14, 18, 26.5, 31, 35.5, 39.5];

export default function BackToMap() {
  return (
    <Link href="/" className="back-sign">
      <svg viewBox="0 0 150 44" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="old-wood" x2="0" y2="1">
            <stop stopColor="#a98a66" />
            <stop offset="1" stopColor="#9c7d5a" />
          </linearGradient>
          <clipPath id="back-arrow">
            <path d={ARROW} />
          </clipPath>
        </defs>
        <path d={ARROW} fill="url(#old-wood)" />
        <g className="grain" clipPath="url(#back-arrow)">
          {GRAIN.map((y) => (
            <path key={y} d={`M0 ${y - 1.5}L150 ${y + 1.5}`} />
          ))}
          <path className="seam" d="M0 22H150" />
        </g>
        <path className="edge" d={ARROW} />
      </svg>
      <span>
        <i>Back to </i>
        <b>map</b>
      </span>
    </Link>
  );
}
