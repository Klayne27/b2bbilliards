import Skeleton from '../ui/Skeleton.jsx';
import { peso } from '../../lib/money.js';

function buildStats(config) {
  return [
    { value: config?.tableCount, label: 'Pool tables' },
    { value: config && peso(config.ratePerHour), label: 'Per table, per hour' },
    { value: config && config.closeHour - config.openHour, label: 'Hours open daily' },
    { value: '60s', label: 'To book online' },
  ];
}

export default function StatStrip({ config }) {
  return (
    <section aria-label="At a glance" className="border-b border-line">
      <dl className="container-page grid grid-cols-2 md:grid-cols-4">
        {buildStats(config).map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse gap-2 py-10 md:py-14">
            <dt className="label text-muted">{stat.label}</dt>
            <dd className="font-mono text-5xl font-medium md:text-6xl">
              {stat.value ?? <Skeleton className="h-12 w-20" />}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
