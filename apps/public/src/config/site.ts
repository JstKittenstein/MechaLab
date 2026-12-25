/**
 * Set to a real "mailto:" or https contact link when one exists.
 * While null, the closing section says the channel is not open yet.
 */
export const contactHref: string | null = null;

export const sections = [
  { id: "studio", href: "/#studio" },
  { id: "services", href: "/services" },
  { id: "work", href: "/work" },
] as const;
