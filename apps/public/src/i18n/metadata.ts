import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "./routing";

export async function pageMetadata(locale: string, titleKey: string, descriptionKey: string): Promise<Metadata> {
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale });
  return { title: `${t(titleKey)} | MechaLab`, description: t(descriptionKey) };
}
