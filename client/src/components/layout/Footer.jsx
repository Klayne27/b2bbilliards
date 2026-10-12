import { Link } from 'react-router';
import { content } from '../../lib/content.js';
import { formatHourRange } from '../../lib/time.js';
import { formatMobile } from '../../lib/phone.js';

export default function Footer({ config }) {
  return (
    <footer className="border-t border-line">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="text-2xl font-black uppercase tracking-tight">
            {content.hallName}
            <span className="text-accent">.</span>
          </p>
          <p className="mt-2 text-muted">{content.address[1]}</p>
        </div>

        <div>
          <p className="label text-muted">Visit</p>
          {config && (
            <p className="mt-3">
              Open daily, {formatHourRange(config.openHour, config.closeHour)}
              <br />
              <a href={`tel:${config.contactMobile}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                {formatMobile(config.contactMobile)}
              </a>
            </p>
          )}
        </div>

        <div>
          <p className="label text-muted">Booking</p>
          <ul className="mt-1">
            <li>
              <Link to="/book" className="inline-flex min-h-11 items-center underline underline-offset-4">
                Book a table
              </Link>
            </li>
            <li>
              <Link to="/booking" className="inline-flex min-h-11 items-center underline underline-offset-4">
                Check a booking
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-muted md:flex-row md:justify-between">
          <p>We only use your name and mobile number to manage your booking.</p>
          <p>
            © {new Date().getFullYear()} {content.hallName} ·{' '}
            <Link to="/admin" className="inline-flex min-h-11 items-center hover:text-text">
              Admin
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
