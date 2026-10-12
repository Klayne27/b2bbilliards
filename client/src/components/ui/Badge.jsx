const tones = {
  ok: 'border-ok/40 text-ok',
  info: 'border-info/40 text-info',
  danger: 'border-danger/40 text-danger',
  accent: 'border-accent/50 text-accent',
  muted: 'border-line text-muted',
};

// A pill with a text label. Colour is never the only signal; the label says the state.
export default function Badge({ tone = 'muted', className = '', children }) {
  return (
    <span className={`label inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
