import Skeleton from '../ui/Skeleton.jsx';
import { formatDateKey, formatHour, formatHourRange, manilaDateKey } from '../../lib/time.js';

export default function Hours({ config }) {
  if (!config) return <Skeleton className="h-40 w-full" />;

  const today = manilaDateKey();
  const upcomingClosed = config.closedDates.filter((d) => d >= today).sort();

  return (
    <div>
      <h3 className="label text-muted">Hours</h3>
      <dl className="mt-3 divide-y divide-line border-y border-line">
        <div className="flex justify-between gap-4 py-3">
          <dt>Monday to Sunday</dt>
          <dd className="font-mono">{formatHourRange(config.openHour, config.closeHour)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <dt>Last booking starts</dt>
          <dd className="font-mono">{formatHour(config.closeHour - 1)}</dd>
        </div>
        {upcomingClosed.length > 0 && (
          <div className="flex justify-between gap-4 py-3">
            <dt>Closed on</dt>
            <dd className="text-right font-mono">
              {upcomingClosed.map((d) => (
                <span key={d} className="block">
                  {formatDateKey(d)}
                </span>
              ))}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
