"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Arrow, BrandMark } from "@/components/brand";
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

  const links = sections.filter((s) => s.id !== "contact");
  const language = (
    <ul className="flex border border-[var(--rule)] p-1" aria-label={t("language")}>
      {routing.locales.map((l) => (
        <li key={l}>
          <Link
            href={pathname}
            locale={l}
            hrefLang={l}
            lang={l}
            aria-current={l === locale ? "true" : undefined}
            className="flex min-h-11 min-w-11 items-center justify-center text-sm font-bold aria-[current]:bg-paper aria-[current]:text-ink"
          >
            <span aria-hidden="true">{l.toUpperCase()}</span>
            <span className="sr-only">{l === "id" ? "Bahasa Indonesia" : "English"}</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <header className="ui-header ui-dark" onKeyDown={(e) => {
      if (e.key !== "Escape" || !open) return;
      close();
      toggle.current?.focus();
    }}>
      <div className="flex min-h-[var(--header)] items-stretch justify-between">
        <Link href="/" className="flex items-center gap-2 border-r border-[var(--rule)] px-[var(--gutter)] text-base sm:gap-3 sm:text-xl font-black tracking-tight uppercase [font-stretch:125%]" onClick={close}>
          <BrandMark />
          MechaLab
        </Link>
        <nav aria-label={t("label")} className="hidden flex-1 lg:block">
          <ul className="flex">
            {links.map(({ id, href }) => (
              <li key={id} className="border-r border-[var(--rule)]">
                <Link href={href} aria-current={pathname.startsWith(href) ? "page" : undefined} className="ui-tab">{t(id)}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-4 lg:flex">
          {language}
          <Link href="/contact" className="ui-button ui-button-signal self-stretch px-8" aria-current={pathname === "/contact" ? "page" : undefined}>
            {t("cta")}<Arrow />
          </Link>
        </div>
        <button
          ref={toggle}
          type="button"
          className="flex min-w-20 items-center justify-center border-l border-[var(--rule)] px-4 font-bold lg:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? t("close") : t("menu")}
        </button>
      </div>
      {open && (
        <div id="site-menu" className="ui-menu-open ui-blueprint flex max-h-[calc(100svh-var(--header))] min-h-[calc(100svh-var(--header))] flex-col justify-between gap-8 overflow-y-auto border-t border-[var(--rule)] px-[var(--gutter)] py-6 lg:hidden">
          <nav aria-label={t("label")}>
            <ul>
              {sections.map(({ id, href }) => (
                <li key={id} className="border-b border-[var(--rule)]">
                  <Link href={href} onClick={close} aria-current={pathname.startsWith(href) ? "page" : undefined} className="ui-title flex items-center justify-between py-4 aria-[current]:text-signal">
                    {t(id)}<Arrow />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap items-center justify-between gap-4">
            {language}
            <Link href="/contact" className="ui-button ui-button-signal" onClick={close}>{t("cta")}<Arrow /></Link>
          </div>
        </div>
      )}
    </header>
  );
}
