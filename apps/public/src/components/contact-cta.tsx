import { Container, Section } from "@repo/ui";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function ContactCta() {
  const t = useTranslations("contact");
  return (
    <Section id="contact" aria-labelledby="contact-title" className="bg-cobalt text-white">
      <Container>
        <h2 id="contact-title" className="ui-display max-w-[14ch]">{t("title")}</h2>
        <p className="ui-lead mt-8">{t("lead")}</p>
        <Link href="/contact" className="ui-button ui-button-secondary mt-8">{t("action")}</Link>
      </Container>
    </Section>
  );
}
