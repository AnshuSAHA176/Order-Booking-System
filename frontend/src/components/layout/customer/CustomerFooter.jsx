import { restaurantBrand as restaurant } from "../../../config/restaurant";
import { MapPin, Phone, Mail, MapPinned } from "lucide-react";
import logo from "../../../assets/logo.png";

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function CustomerFooter() {
  return (
    <footer className="border-t border-gray-200 bg-white text-gray-700">
      <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-7 lg:px-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-2 gap-4 sm:gap-8">
          {/* Left: Restaurant Details */}
          <div className="min-w-0 flex flex-col gap-3">
            {/* Logo and Name */}
            <div className="flex items-center gap-2">
              <img
                src={logo}
                alt={`${restaurant.name} logo`}
                className="h-9 w-9 shrink-0 rounded-md border border-gray-200 bg-white object-contain p-1"
              />

              <h2 className="text-sm font-bold text-gray-900 sm:text-lg">
                {restaurant.name}
              </h2>
            </div>

            {/* Contact Details */}
            <div className="flex flex-col gap-2 text-[11px] sm:text-sm">
              <a
                href={`tel:${restaurant.phone}`}
                className="flex min-w-0 items-start gap-1.5 transition-colors hover:text-orange-600"
              >
                <Phone size={13} className="mt-0.5 shrink-0" />
                <span className="break-all">{restaurant.phone}</span>
              </a>

              <a
                href={`mailto:${restaurant.email}`}
                className="flex min-w-0 items-start gap-1.5 transition-colors hover:text-orange-600"
              >
                <Mail size={13} className="mt-0.5 shrink-0" />
                <span className="break-all">{restaurant.email}</span>
              </a>

              {/* Social Links */}
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={restaurant.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit our Facebook page"
                  className="text-gray-600 transition-colors hover:text-orange-600"
                >
                  <FacebookIcon />
                </a>

                <a
                  href={restaurant.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit our Instagram page"
                  className="text-gray-600 transition-colors hover:text-orange-600"
                >
                  <InstagramIcon />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Location and Social Media */}
          <div className="min-w-0 flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-gray-900 sm:text-sm">
              Our Location
            </h3>

            {/* Responsive Map Box */}
            <div className="h-24 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-200 sm:h-32">
              <iframe
                title={`${restaurant.name} location map`}
                src={restaurant.mapEmbed}
                className="block h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            {/* Address
            <div className="flex items-start gap-1.5 text-[10px] leading-4 text-gray-600 sm:text-xs">
              <MapPin
                size={13}
                className="mt-0.5 shrink-0 text-orange-600"
              />

              <p className="break-words">{restaurant.address}</p>
            </div> */}
          </div>
        </div>
      </div>
    </footer>
  );
}
