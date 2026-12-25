"use client";

import { Button, Field, Select, TextArea } from "@repo/ui";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { inquiryEndpoint } from "@/config/site";
import { services } from "@/content/services";
import { limits, submitInquiry, validateInquiry, type InquiryErrors, type InquiryResult } from "@/lib/inquiry";

const subscribe = () => () => {};

export function InquiryForm() {
  const t = useTranslations();
  const locale = useLocale();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [state, setState] = useState<"idle" | "loading" | InquiryResult>("idle");
  // Keeps the button disabled until scripts run, so details never end up in a URL.
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("service");
    const select = form.current?.elements.namedItem("service") as HTMLSelectElement | null;
    if (select && services.some((s) => s.slug === slug)) select.value = slug!;
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const target = e.currentTarget;
    const data = new FormData(target);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const inquiry = { name: get("name"), email: get("email"), service: get("service"), message: get("message"), locale };
    const found = validateInquiry(inquiry);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setState("idle");
      (target.elements.namedItem(first) as HTMLElement).focus();
      return;
    }
    setState("loading");
    const result = await submitInquiry(inquiry);
    if (result === "sent") target.reset();
    setState(result);
  }

  const error = (key: keyof InquiryErrors) => (errors[key] ? t(`form.errors.${errors[key]}`) : undefined);

  return (
    <form ref={form} onSubmit={onSubmit} method="post" noValidate className="grid gap-5">
      {!inquiryEndpoint && <p className="border-l-4 border-signal pl-4 font-semibold">{t("form.offline")}</p>}
      <Field id="name" name="name" label={t("form.name")} autoComplete="name" required maxLength={limits.name} error={error("name")} />
      <Field id="email" name="email" type="email" label={t("form.email")} autoComplete="email" required maxLength={limits.email} error={error("email")} />
      <Select id="service" name="service" label={t("form.service")} required defaultValue="" error={error("service")}>
        <option value="" disabled>{t("form.choose")}</option>
        {services.map((s) => <option key={s.slug} value={s.slug}>{t(`services.${s.layer}.title`)}</option>)}
        <option value="other">{t("form.other")}</option>
      </Select>
      <TextArea id="message" name="message" label={t("form.message")} hint={t("form.hint")} required maxLength={limits.message} error={error("message")} />
      <Button type="submit" disabled={!ready || state === "loading"} aria-busy={state === "loading"} className="justify-self-start">
        {state === "loading" ? t("form.sending") : t("form.send")}
      </Button>
      <div role="status" aria-live="polite">
        {(state === "sent" || state === "failed" || state === "not_connected") && (
          <p className="border-2 border-ink bg-sheet p-4 font-semibold">{t(`form.result.${state}`)}</p>
        )}
      </div>
    </form>
  );
}
