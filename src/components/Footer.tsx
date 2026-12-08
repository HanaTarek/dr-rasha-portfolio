import ContactLinks from "./ContactLinks";

export default function Footer({
  text,
  email,
  facebook,
}: {
  text?: string;
  email?: string;
  facebook?: string;
}) {
  if (!text && !email && !facebook) return null;
  return (
    <footer className="border-t border-line py-9 text-center text-muted">
      <div className="mx-auto max-w-[1000px] px-5">
        {/* hidden on the home page (see globals.css): its contact section has these buttons */}
        <div data-footer-contact>
          <ContactLinks email={email} facebook={facebook} className="mb-5 justify-center text-[15px]" />
        </div>
        {text}
      </div>
    </footer>
  );
}
