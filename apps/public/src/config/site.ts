/** Public contact details. Add only real ones; empty values show a "not open yet" note. */
export const contactEmail: string | null = null;
export const socialLinks: readonly { label: string; href: string }[] = [];

/**
 * URL that accepts an inquiry as a JSON POST and answers 2xx only once it is stored.
 * While null, the form validates but clearly reports that nothing was sent.
 */
export const inquiryEndpoint: string | null = null;

export const sections = [
  { id: "about", href: "/about" },
  { id: "services", href: "/services" },
  { id: "work", href: "/work" },
  { id: "contact", href: "/contact" },
] as const;
