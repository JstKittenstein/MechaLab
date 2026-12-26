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
    <ul className="flex rounded-full border border-[var(--rule)] p-0.5" aria-label={t("language")}>
      {routing.locales.map((l) => (
        <li key={l}>
          <Link
            href={pathname}
            locale={l}
            hrefLang={l}
            lang={l}
            aria-current={l === locale ? "true" : undefined}
            className="flex min-h-10 min-w-10 items-center justify-center rounded-full text-sm font-bold aria-[current]:bg-paper aria-[current]:text-ink"
          >
            <span aria-hidden="true">{l.toUpperCase()}</span>
            <span className="sr-only">{l === "id" ? "Bahasa Indonesia" : "English"}</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <header
      className="ui-header"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        close();
        toggle.current?.focus();
      }}
      onBlur={(e) => {
        // Tabbing out of the capsule closes the menu.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      {open && <div aria-hidden="true" className="pointer-events-auto fixed inset-0 touch-none bg-ink/50 lg:hidden" onClick={close} />}
      <div className="ui-capsule ui-dark" data-open={open}>
        <div className="flex h-14 items-center justify-between gap-3 pr-1.5 pl-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <Link href="/" className="flex min-h-11 items-center gap-2 justify-self-start rounded-full text-base font-black tracking-tight uppercase [font-stretch:125%]" onClick={close}>
            <BrandMark className="size-8" />
            MechaLab
          </Link>
          <nav aria-label={t("label")} className="hidden lg:block">
            <ul className="flex gap-1">
              {links.map(({ id, href }) => (
                <li key={id}>
                  <Link href={href} aria-current={pathname.startsWith(href) ? "page" : undefined} className="ui-tab">{t(id)}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden items-center gap-2 justify-self-end lg:flex">
            {language}
            <Link href="/contact" className="ui-pill-cta" aria-current={pathname === "/contact" ? "page" : undefined}>
              {t("cta")}<Arrow />
            </Link>
          </div>
          <button
            ref={toggle}
            type="button"
            className="min-h-11 min-w-20 rounded-full bg-white/10 px-4 font-bold lg:hidden"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            {open ? t("close") : t("menu")}
          </button>
        </div>
        <div id="site-menu" className="ui-menu lg:hidden" inert={!open}>
          <div className="min-h-0 overflow-hidden">
            <div className="max-h-[calc(100svh-6rem)] overflow-y-auto overscroll-contain border-t border-[var(--rule)] px-4 pt-2 pb-4">
              <nav aria-label={t("label")}>
                <ul>
                  {sections.map(({ id, href }) => (
                    <li key={id} className="border-b border-[var(--rule)]">
                      <Link href={href} onClick={close} aria-current={pathname.startsWith(href) ? "page" : undefined} className="ui-heading flex min-h-14 items-center justify-between px-1 aria-[current]:text-signal">
                        {t(id)}<Arrow />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {language}
                <Link href="/contact" className="ui-pill-cta" onClick={close}>{t("cta")}<Arrow /></Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
