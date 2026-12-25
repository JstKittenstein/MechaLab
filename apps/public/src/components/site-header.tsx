"use client";

import { Container } from "@repo/ui";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { sections } from "@/config/site";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function SiteHeader() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  // Tied to the path, so back/forward navigation also closes the menu.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpenOn(null);

  return (
    <header className="ui-header" onKeyDown={(e) => {
      if (e.key !== "Escape" || !open) return;
      close();
      toggle.current?.focus();
    }}>
      <Container className="flex flex-wrap items-center justify-between gap-x-6 py-2">
        <Link href="/" className="ui-navlink text-xl font-extrabold [font-stretch:120%]" onClick={close}>MechaLab</Link>
        <button
          ref={toggle}
          type="button"
          className="ui-navlink md:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? t("close") : t("menu")}
        </button>
        <div
          id="site-menu"
          className={`${open ? "ui-menu-open flex max-h-[calc(100svh-4rem)] overflow-y-auto md:max-h-none md:overflow-visible" : "hidden"} w-full flex-col items-start gap-2 pb-3 md:flex md:w-auto md:flex-row md:items-center md:gap-8 md:pb-0`}
        >
          <nav aria-label={t("label")}>
            <ul className="flex flex-col md:flex-row md:gap-7">
              {sections.filter((s) => s.id !== "contact").map(({ id, href }) => (
                <li key={id}>
                  <Link
                    href={href}
                    onClick={close}
                    aria-current={pathname.startsWith(href) ? "page" : undefined}
                    className="ui-navlink aria-[current]:underline aria-[current]:decoration-[3px]"
                  >
                    {t(id)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="flex gap-1" aria-label={t("language")}>
            {routing.locales.map((l) => (
              <li key={l}>
                <Link
                  href={pathname}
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
          <Link href="/contact" className="ui-button ui-button-primary" onClick={close}>{t("cta")}</Link>
        </div>
      </Container>
    </header>
  );
}
