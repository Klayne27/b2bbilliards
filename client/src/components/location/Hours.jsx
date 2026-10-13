import { Clock } from 'lucide-react';
import Skeleton from '../ui/Skeleton.jsx';
import ColumnHeading from './ColumnHeading.jsx';
import { formatDateKey, formatHour, formatHourRange, manilaDateKey, manilaWeekday } from '../../lib/time.js';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// The hall keeps the same hours every day (one setting), so each row shows the same range.
export default function Hours({ config }) {
  if (!config) return <Skeleton className="h-96 w-full" />;

  const todayName = manilaWeekday();
  const today = manilaDateKey();
  const upcomingClosed = config.closedDates.filter((d) => d >= today).sort();
  const range = formatHourRange(config.openHour, config.closeHour);

  return (
    <div>
      <ColumnHeading icon={Clock} label="Hours" title="Open" />

      <dl className="mt-10 divide-y divide-line">
        {DAYS.map((day) => (
          <div key={day} className="flex items-center justify-between gap-4 py-4">
            <dt className={`font-bold uppercase tracking-tight ${day === todayName ? 'text-accent' : ''}`}>
              {day}
              {day === todayName && <span className="label ml-3 font-medium">Today</span>}
            </dt>
            <dd className="font-mono text-muted">{range}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 rounded-lg border border-accent/50 bg-surface px-5 py-4">
        <p className="label text-accent">Note</p>
        <p className="mt-2">The last booking of the day starts at {formatHour(config.closeHour - 1)}.</p>
        {upcomingClosed.length > 0 && (
          <p className="mt-1">Closed on {upcomingClosed.map((d) => formatDateKey(d)).join(', ')}.</p>
        )}
      </div>
    </div>
  );
}
