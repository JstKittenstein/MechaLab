import { Container, Section } from "@repo/ui";
import { useTranslations } from "next-intl";
import { Arrow } from "@/components/brand";
import { Link } from "@/i18n/navigation";

export function ContactCta() {
  const t = useTranslations("contact");
  return (
    <Section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-cobalt text-white">
      <div aria-hidden="true" className="absolute -top-24 -right-24 aspect-square w-[min(34rem,70vw)] rounded-full border-[4rem] border-white/10" />
      <Container className="ui-grid relative items-end">
        <h2 id="contact-title" className="ui-reveal ui-mega col-span-4 md:col-span-12">{t("title")}</h2>
        <p className="ui-lead col-span-4 md:col-span-6">{t("lead")}</p>
        <div className="col-span-4 md:col-span-5 md:col-start-8 md:justify-self-end">
          <Link href="/contact" className="ui-button ui-button-signal min-h-20 px-10 text-lg">{t("action")}<Arrow /></Link>
        </div>
      </Container>
    </Section>
  );
}
