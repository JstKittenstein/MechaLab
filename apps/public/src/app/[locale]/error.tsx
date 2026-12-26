"use client";

import { Button } from "@repo/ui";
import { useTranslations } from "next-intl";
import { PageIntro } from "@/components/page-intro";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("error");
  return (
    <PageIntro title={t("title")} lead={t("lead")}>
      <Button variant="signal" className="mt-8" onClick={reset}>{t("retry")}</Button>
    </PageIntro>
  );
}
