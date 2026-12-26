"use client";

import { useTranslations } from "next-intl";
import { useId, useRef } from "react";
import { Arrow } from "@/components/brand";
import { Link } from "@/i18n/navigation";

/** Covers a game card; clicking it offers the Roblox link (when there is one) or the detail page. */
export function GameActions({ slug, title, mapUrl }: { slug: string; title: string; mapUrl?: string }) {
  const t = useTranslations("work");
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t("choose", { title })}
        onClick={() => dialog.current?.showModal()}
        className="absolute inset-0 cursor-pointer focus-visible:-outline-offset-8"
      />
      <dialog
        ref={dialog}
        aria-labelledby={id}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="ui-dark m-auto w-[min(28rem,calc(100vw-2rem))] border-2 border-signal p-0 backdrop:bg-ink/80"
      >
        <div className="grid gap-4 p-6 sm:p-8">
          <h2 id={id} className="ui-heading">{title}</h2>
          {mapUrl ? (
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="ui-button ui-button-signal">
              {t("play")}<span className="sr-only">{t("newTab")}</span><Arrow />
            </a>
          ) : (
            <p className="ui-muted">{t("noLink")}</p>
          )}
          <Link href={`/work/${slug}`} className="ui-button ui-button-primary">{t("details")}<Arrow /></Link>
          <form method="dialog" className="grid">
            <button className="ui-button ui-button-secondary">{t("close")}</button>
          </form>
        </div>
      </dialog>
    </>
  );
}
