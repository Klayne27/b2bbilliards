const tones = {
  danger: 'border-danger/40 text-danger',
  info: 'border-info/40 text-info',
  ok: 'border-ok/40 text-ok',
};

export default function Alert({ tone = 'danger', className = '', children }) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`rounded-lg border bg-surface px-4 py-3 ${tones[tone]} ${className}`}
    >
      {children}
    </div>
  );
}
