/**
 * Direct contact channels. Inquiries, quotes, payments and progress are all handled there by hand.
 * Set discord.url to a real invite or profile link; while null, visitors copy the username instead.
 */
export const contactChannels: {
  discord: { handle: string; url: string | null };
  tiktok: { handle: string; url: string };
} = {
  discord: { handle: "@muffincilok", url: null },
  tiktok: { handle: "@urmecha", url: "https://www.tiktok.com/@urmecha" },
};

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
