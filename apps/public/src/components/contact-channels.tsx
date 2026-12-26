"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Arrow } from "@/components/brand";
import { contactChannels } from "@/config/site";

export function ContactChannels() {
  const t = useTranslations("contact");
  const [copy, setCopy] = useState<"idle" | "copied" | "copyFailed">("idle");
  const { discord, tiktok } = contactChannels;

  async function copyUsername() {
    try {
      await navigator.clipboard.writeText(discord.handle.replace(/^@/, ""));
      setCopy("copied");
    } catch {
      setCopy("copyFailed");
    }
  }

  const external = (href: string, label: string, className: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`ui-button ${className}`}>
      {label}<span className="sr-only">{t("newTab")}</span><Arrow />
    </a>
  );

  return (
    <ul className="grid gap-5 md:grid-cols-2">
      <li className="flex flex-col items-start gap-6 bg-cobalt p-6 text-white md:p-8">
        <h3 className="ui-heading">Discord</h3>
        <p className="ui-title select-all break-all">{discord.handle}</p>
        <div className="mt-auto flex flex-wrap gap-4">
          {discord.url && external(discord.url, t("openDiscord"), "ui-button-signal")}
          <button type="button" onClick={copyUsername} className={`ui-button ${discord.url ? "ui-button-secondary" : "ui-button-signal"}`}>
            {t("copy")}
          </button>
        </div>
        <p role="status" className="font-semibold empty:hidden">{copy === "idle" ? "" : t(copy)}</p>
      </li>
      <li className="ui-dark ui-blueprint flex flex-col items-start gap-6 p-6 md:p-8">
        <h3 className="ui-heading">TikTok</h3>
        <p className="ui-title select-all break-all">{tiktok.handle}</p>
        <div className="mt-auto">{external(tiktok.url, t("openTiktok"), "ui-button-signal")}</div>
      </li>
    </ul>
  );
}
