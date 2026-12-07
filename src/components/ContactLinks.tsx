import { stegaClean } from "next-sanity";

const base =
  "inline-flex min-h-12 max-w-full items-center gap-2.5 rounded-xl border-2 border-btn px-5 py-2 font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold";

const MailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

const FacebookIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0">
    <path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" />
  </svg>
);

/* Email + Facebook, both edited in Sanity (home page → contact section). */
export default function ContactLinks({
  email,
  facebook,
  className = "",
}: {
  email?: string;
  facebook?: string;
  className?: string;
}) {
  // stegaClean: hidden preview characters would break the links
  const mail = stegaClean(email)?.trim();
  const fb = stegaClean(facebook)?.trim();
  if (!mail && !fb) return null;

  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {mail && (
        <a href={`mailto:${mail}`} className={`${base} bg-btn text-btn-ink`}>
          <MailIcon />
          <span className="break-all">{email}</span>
        </a>
      )}
      {fb && /^https?:\/\//i.test(fb) && (
        <a href={fb} target="_blank" rel="noopener noreferrer" className={`${base} text-btn hover:bg-btn hover:text-btn-ink`}>
          <FacebookIcon />
          فيسبوك
        </a>
      )}
    </div>
  );
}
