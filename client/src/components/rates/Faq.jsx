import { CalendarClock, Clock, Plus, Smartphone, Timer, Undo2, Wallet } from 'lucide-react';
import { peso } from '../../lib/money.js';

// "1 hour", "3 hours", "1 minute", "14 days": these numbers are settings the owner can change.
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function buildFaqs(config) {
  const payment =
    config.depositPercent >= 100
      ? 'You pay the full amount by GCash when you book.'
      : `You pay a ${config.depositPercent}% deposit by GCash when you book, and the rest at the hall.`;

  return [
    {
      icon: Wallet,
      question: 'How does pricing work?',
      answer: `${peso(config.ratePerHour)} per table, per hour. The price is for the table, not per player, so it stays the same however many of you are playing.`,
    },
    {
      icon: Smartphone,
      question: 'How do I pay?',
      answer: `${payment} Scan our QR code, pay, and upload a screenshot. We check the payment ourselves and then confirm your booking.`,
    },
    {
      icon: Timer,
      question: 'How long is my slot held?',
      answer: `Your slot is held for ${count(config.holdMinutes, 'minute')} while you pay. If no screenshot is uploaded by then, the slot goes back on the board.`,
    },
    {
      icon: CalendarClock,
      question: 'How far ahead can I book?',
      answer: `Up to ${count(config.maxAdvanceDays, 'day')} ahead, and up to ${count(config.maxHoursPerBooking, 'hour')} per booking. Online bookings need at least ${count(config.minLeadMinutes, 'minute')} of notice; for anything sooner, just walk in or call.`,
    },
    {
      icon: Undo2,
      question: 'Can I cancel?',
      answer: `Yes. Cancel at least ${count(config.cancelCutoffHours, 'hour')} before your start time for a full refund by GCash. After that, the booking is non-refundable.`,
    },
    {
      icon: Clock,
      question: 'What if I am late?',
      answer: `Arrive within ${count(config.noShowGraceMinutes, 'minute')} of your start time, or the table may be released without a refund. A late start still ends at the booked time.`,
    },
  ];
}

// Each question is a native <details>, so it opens with a tap, a click, or the keyboard.
export default function Faq({ config }) {
  return (
    <div className="border-t border-line">
      {buildFaqs(config).map(({ icon: Icon, question, answer }) => (
        <details key={question} className="group border-b border-line">
          <summary className="flex min-h-20 cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line text-accent">
              <Icon className="h-5 w-5" />
            </span>
            <span className="flex-1 text-lg font-bold">{question}</span>
            <Plus className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-45" />
          </summary>
          <p className="max-w-2xl pb-6 text-muted">{answer}</p>
        </details>
      ))}
    </div>
  );
}
