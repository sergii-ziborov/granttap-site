import type { Locale } from "../components/Locale";

/** The New Year dress is shown from 23 December until the end of 14 January (UTC), then removes itself. */
export function newYearOf(now: Date): number | null {
  const month = now.getUTCMonth(), day = now.getUTCDate();
  if (month === 11 && day >= 23) return now.getUTCFullYear() + 1;
  if (month === 0 && day <= 14) return now.getUTCFullYear();
  return null;
}

const WIDTH = 1440, SPANS = 6, DROP = 46, BULBS_PER_SPAN = 7;
const tones = ["amber", "coral", "cream", "amber", "mint"] as const;
const spanWidth = WIDTH / SPANS;
const wire = `M0 6 ${Array.from({ length: SPANS }, (_, index) =>
  `Q${index * spanWidth + spanWidth / 2} ${6 + DROP * 2} ${(index + 1) * spanWidth} 6`).join(" ")}`;
const bulbs = Array.from({ length: SPANS * BULBS_PER_SPAN }, (_, index) => {
  const t = (index % BULBS_PER_SPAN + 0.5) / BULBS_PER_SPAN;
  return { x: Math.round((Math.floor(index / BULBS_PER_SPAN) + t) * spanWidth),
    // The same quadratic curve the wire follows, so every bulb hangs on it.
    y: Math.round(6 + 4 * DROP * t * (1 - t)), tone: tones[index % tones.length] };
});
const flakes = Array.from({ length: 22 }, (_, index) => ({ left: (index * 37 + 11) % 100,
  size: 2 + index % 3, delay: -((index * 53) % 190) / 10, duration: 15 + (index * 7) % 11 }));

/** Decorative and silent for screen readers; it never takes a click and stays still for reduced motion. */
export function NewYearGarland({ now = new Date() }: { now?: Date }) {
  if (!newYearOf(now)) return null;
  return <div className="new-year" aria-hidden="true">
    <svg className="new-year-garland" viewBox={`0 0 ${WIDTH} 76`} preserveAspectRatio="xMidYMin slice" focusable="false">
      <path d={wire} />
      {bulbs.map(({ x, y, tone }, index) => <g key={x} className={`bulb ${tone}`} style={{ animationDelay: `${-(index % 5) * 0.7}s` }}>
        <circle className="halo" cx={x} cy={y + 9} r="13" />
        <rect x={x - 2} y={y - 1} width="4" height="5" rx="1" />
        <ellipse cx={x} cy={y + 9} rx="4.2" ry="6" />
      </g>)}
    </svg>
    <div className="new-year-snow">{flakes.map(({ left, size, delay, duration }) =>
      <i key={left} style={{ left: `${left}%`, width: size, height: size, animationDelay: `${delay}s`, animationDuration: `${duration}s` }} />)}</div>
  </div>;
}

export function NewYearGreeting({ locale, now = new Date() }: { locale: Locale; now?: Date }) {
  const year = newYearOf(now);
  if (!year) return null;
  return <p className="new-year-greeting">{locale === "ru" ? `С Новым ${year} годом!` : `Happy New Year ${year}!`}</p>;
}
