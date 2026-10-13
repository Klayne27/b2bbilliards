import { formatHourRange } from '../../lib/time.js';
import { peso } from '../../lib/money.js';

// One set of items is narrower than a wide screen, which left a blank stretch before the loop
// restarted. Each row repeats the set this many times so it is always wider than the window.
const REPEATS = 4;

function buildItems(config) {
  const items = ['Book online', 'Pay by GCash', 'No account needed'];
  if (!config) return items;

  return [
    `${peso(config.ratePerHour)} / hour per table`,
    `Open daily ${formatHourRange(config.openHour, config.closeHour)}`,
    `${config.tableCount} tables`,
    ...items,
  ];
}

function Row({ items, hidden }) {
  return (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {items.map((item, index) => (
        // Screen readers hear the list once: only the first set in the first row is announced.
        <li key={index} aria-hidden={index >= items.length / REPEATS || undefined} className="label flex items-center whitespace-nowrap">
          <span className="px-6">{item}</span>
          <span className="text-accent">●</span>
        </li>
      ))}
    </ul>
  );
}

// The row is rendered twice and slides left by half its width, so the loop is seamless.
// Under prefers-reduced-motion the animation is off and it reads as a plain strip.
export default function Marquee({ config }) {
  const items = Array.from({ length: REPEATS }, () => buildItems(config)).flat();

  return (
    <div className="mt-16 overflow-hidden border-y border-line py-4">
      <div className="flex w-max animate-marquee">
        <Row items={items} />
        <Row items={items} hidden />
      </div>
    </div>
  );
}
