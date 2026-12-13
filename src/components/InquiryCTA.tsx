import TrackedLink from "@/components/TrackedLink";
import { FACTS } from "@/lib/facts";

// Primary "Apply / Begin your inquiry" button. It is a plain mailto: link so it
// works before hydration, with JavaScript off, and in in-app browsers. The
// address is also printed next to it (selectable) for guests whose device has
// no mail app configured and so does nothing when the link is tapped.
export default function InquiryCTA({
  label = "Begin Your Application",
  subject = "Dreamglade retreat inquiry",
  className,
  trackLocation = "hero",
  tone = "dark",
}: {
  label?: string;
  subject?: string;
  className?: string;
  trackLocation?: string;
  /** "light" for cream/beige sections; default suits forest, hero and photo sections. */
  tone?: "dark" | "light";
}) {
  const email = FACTS.contact.email;
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}`;

  return (
    <div className={`inquiry-cta inquiry-cta--${tone}`}>
      <TrackedLink
        href={href}
        className={className ?? "cta-button"}
        event="Email Click"
        properties={{ location: trackLocation, destination: "booking" }}
      >
        {label}
        <span className="arrow" aria-hidden="true" />
      </TrackedLink>
      <p className="inquiry-cta__note">
        Button not opening an email?{" "}
        <span className="inquiry-cta__write">Write to <span className="inquiry-cta__email">{email}</span></span>
        <br />
        Please read our{" "}
        <a href="/terms-and-conditions" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</a>{" "}
        before you write.
      </p>
    </div>
  );
}
