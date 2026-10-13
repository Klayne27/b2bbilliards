import { Link } from "react-router";
import { Phone } from "lucide-react";
import SocialIcon from "../ui/SocialIcon.jsx";
import { content } from "../../lib/content.js";
import { formatHourRange } from "../../lib/time.js";
import { formatMobile } from "../../lib/phone.js";

const footerLinks = [
  { to: "/book", label: "Book a table" },
  { to: "/booking", label: "Check a booking" },
  { to: "/rates", label: "Rates" },
  { to: "/location", label: "Location" },
  { to: "/gallery", label: "Gallery" },
  { to: "/reviews", label: "Reviews" },
];

export default function Footer({ config }) {
  return (
    <footer className="border-t border-line ">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="text-2xl font-black uppercase tracking-tight ">
            {content.hallName}
            <span className="text-accent">.</span>
          </p>
          <div className="leading-3.5">

          <p className="mt-2 text-muted">{content.address[0]}</p>
          <p className="mt-2 text-muted">{content.address[1]}</p>
          </div>
          <ul className="-ml-3 mt-3 flex">
            {content.socials.map((social) => (
              <li key={social.name}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${content.hallName} on ${social.name}`}
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-accent"
                >
                  <SocialIcon name={social.icon} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="label text-muted">Visit</p>
          {config && (
            <p className="mt-3">
              Open daily, {formatHourRange(config.openHour, config.closeHour)}
              <br />
              <a
                href={`tel:${config.contactMobile}`}
                className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"
              >
                <Phone className="h-4 w-4 text-muted" />
                {formatMobile(config.contactMobile)}
              </a>
            </p>
          )}
        </div>

        <div>
          <p className="label text-muted">Explore</p>
          <ul className="mt-1 grid grid-cols-2">
            {footerLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-page">
        <div className="border-t border-line ">
          <div className=" flex flex-col gap-2 py-6 text-sm text-muted md:flex-row md:justify-between items-center">
            <p>
              We only use your name and mobile number to manage your booking.
            </p>
            <p>
              <p
                className="inline-flex min-h-11 items-center"
              >
                © {new Date().getFullYear()} {content.hallName}. All rights
                reserved
              </p>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
