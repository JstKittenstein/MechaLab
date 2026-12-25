"use client";

import { ButtonLink, Container } from "@repo/ui";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { sectionIds } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function SiteHeader() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="ui-header" onKeyDown={(e) => e.key === "Escape" && close()}>
      <Container className="flex flex-wrap items-center justify-between gap-x-6 py-2">
        <a href="#top" className="ui-navlink text-xl font-extrabold [font-stretch:120%]">MechaLab</a>
        <button
          type="button"
          className="ui-navlink md:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? t("close") : t("menu")}
        </button>
        <div
          id="site-menu"
          className={`${open ? "flex" : "hidden"} w-full flex-col items-start gap-2 pb-3 md:flex md:w-auto md:flex-row md:items-center md:gap-8 md:pb-0`}
        >
          <nav aria-label={t("label")}>
            <ul className="flex flex-col md:flex-row md:gap-7">
              {sectionIds.map((id) => (
                <li key={id}><a href={`#${id}`} className="ui-navlink" onClick={close}>{t(id)}</a></li>
              ))}
            </ul>
          </nav>
          <ul className="flex gap-1" aria-label={t("language")}>
            {routing.locales.map((l) => (
              <li key={l}>
                <Link
                  href="/"
                  locale={l}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === locale ? "true" : undefined}
                  className="ui-navlink min-w-11 justify-center aria-[current]:underline aria-[current]:decoration-[3px]"
                >
                  <span aria-hidden="true">{l.toUpperCase()}</span>
                  <span className="sr-only">{l === "id" ? "Bahasa Indonesia" : "English"}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink href="#contact" onClick={close}>{t("cta")}</ButtonLink>
        </div>
      </Container>
    </header>
  );
}
