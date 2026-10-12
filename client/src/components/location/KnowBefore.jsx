import { CalendarCheck, Clock, DoorOpen, Ticket } from 'lucide-react';

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function buildTips(config) {
  return [
    {
      icon: CalendarCheck,
      title: 'Book ahead',
      text: `Online bookings need at least ${count(config.minLeadMinutes, 'minute')} of notice, and open up to ${count(config.maxAdvanceDays, 'day')} ahead.`,
    },
    {
      icon: Ticket,
      title: 'Bring your code',
      text: 'Once we confirm your payment, show your booking code at the counter when you arrive.',
    },
    {
      icon: Clock,
      title: 'Be on time',
      text: `Arrive within ${count(config.noShowGraceMinutes, 'minute')} of your start time, or the table may be released. A late start still ends at the booked time.`,
    },
    {
      icon: DoorOpen,
      title: 'Walking in',
      text: 'No booking? Come by or call first. Any table that is not booked is open to walk-ins.',
    },
  ];
}

export default function KnowBefore({ config }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {buildTips(config).map(({ icon: Icon, title, text }) => (
        <li key={title} className="bg-surface p-6">
          <Icon className="h-7 w-7 text-accent" />
          <h3 className="mt-6 text-xl font-bold">{title}</h3>
          <p className="mt-2 text-muted">{text}</p>
        </li>
      ))}
    </ul>
  );
}
