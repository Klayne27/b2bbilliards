// How each booking status is shown to the customer. Statuses are defined in BLUEPRINT.md section 5.2.
export const STATUS_INFO = {
  pending_payment: {
    label: 'Waiting for payment',
    tone: 'info',
    title: 'Pay to keep your slot',
    text: 'Your table is held for you until the timer runs out.',
  },
  payment_review: {
    label: 'Checking payment',
    tone: 'info',
    title: 'We are checking your payment',
    text: 'This usually takes a few minutes. This page updates by itself. If your game is soon, give us a call.',
  },
  confirmed: {
    label: 'Confirmed',
    tone: 'ok',
    title: "You're booked",
    text: 'Show this code when you arrive. Please be on time; your booking ends at the booked time.',
  },
  completed: {
    label: 'Completed',
    tone: 'muted',
    title: 'Thanks for playing',
    text: 'This booking is finished. See you again soon.',
  },
  expired: {
    label: 'Expired',
    tone: 'danger',
    title: 'This hold ran out',
    text: 'We did not receive payment proof in time, so the table was released. If you already paid, call us. Otherwise you can book again.',
  },
  rejected: {
    label: 'Payment not accepted',
    tone: 'danger',
    title: 'We could not confirm your payment',
    text: 'The table was released. If you did pay, please call us and we will sort it out.',
  },
  cancelled: {
    label: 'Cancelled',
    tone: 'muted',
    title: 'This booking was cancelled',
    text: 'The table was released.',
  },
  no_show: {
    label: 'No-show',
    tone: 'danger',
    title: 'Marked as a no-show',
    text: 'The table was released after the grace period.',
  },
};

// Statuses where something is still expected to happen, so the page keeps polling.
export const isWaiting = (status) => status === 'pending_payment' || status === 'payment_review';

// Statuses where the customer may want to start over.
export const canBookAgain = (status) => ['expired', 'rejected', 'cancelled', 'no_show', 'completed'].includes(status);
