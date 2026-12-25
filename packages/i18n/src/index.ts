import en from "./messages/en.json";
import id from "./messages/id.json";

export const locales = ["id", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "id";
export const messages = { id, en } satisfies Record<Locale, typeof en>;
