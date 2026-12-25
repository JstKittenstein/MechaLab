import { ButtonLink, Container, Section } from "@repo/ui";
import { useTranslations } from "next-intl";
import { contactHref } from "@/config/site";

export function ContactCta() {
  const t = useTranslations("contact");
  return (
    <Section id="contact" aria-labelledby="contact-title" className="bg-cobalt text-white">
      <Container>
        <h2 id="contact-title" className="ui-display max-w-[14ch]">{t("title")}</h2>
        <p className="ui-lead mt-8">{t("lead")}</p>
        {contactHref ? (
          <ButtonLink href={contactHref} variant="secondary" className="mt-8">{t("action")}</ButtonLink>
        ) : (
          <p className="mt-8 inline-block border-l-4 border-signal pl-4 font-semibold">{t("pending")}</p>
        )}
      </Container>
    </Section>
  );
}
