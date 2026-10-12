import { Link } from 'react-router';

const base =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const variants = {
  primary: 'bg-accent text-accent-ink hover:bg-accent/90',
  ghost: 'border border-line bg-bg/40 text-text hover:bg-surface-2',
  danger: 'bg-danger text-accent-ink hover:bg-danger/90',
};

// Renders a router link (`to`), a plain link (`href`), or a button.
export default function Button({ variant = 'primary', to, href, className = '', ...props }) {
  const classes = `${base} ${variants[variant]} ${className}`;

  if (to) return <Link to={to} className={classes} {...props} />;
  if (href) return <a href={href} className={classes} {...props} />;
  return <button type="button" className={classes} {...props} />;
}
