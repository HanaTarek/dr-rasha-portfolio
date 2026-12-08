import ContactLinks from "./ContactLinks";
import HideOnHome from "./HideOnHome";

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
        {/* the home page already has these buttons in its contact section */}
        <HideOnHome>
          <ContactLinks
            email={email}
            facebook={facebook}
            className="mb-5 justify-center text-[15px]"
          />
        </HideOnHome>
        {text}
      </div>
    </footer>
  );
}
