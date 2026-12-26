import { Container } from "@repo/ui";
import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/brand";
import { contactChannels, sections } from "@/config/site";
import { Link } from "@/i18n/navigation";

export function SiteFooter() {
  const t = useTranslations();
  return (
    <footer className="ui-footer ui-dark ui-blueprint">
      <Container className="ui-grid py-16">
        <div className="col-span-4 md:col-span-5">
          <BrandMark className="size-14" />
          <p className="ui-heading mt-6 max-w-[16ch]">{t("footer.line")}</p>
          <ul className="mt-6 flex flex-wrap gap-x-8">
            <li><Link href="/contact" className="ui-navlink">Discord {contactChannels.discord.handle}</Link></li>
            <li><a href={contactChannels.tiktok.url} target="_blank" rel="noopener noreferrer" className="ui-navlink">TikTok {contactChannels.tiktok.handle}<span className="sr-only"> {t("contact.newTab")}</span></a></li>
          </ul>
        </div>
        <nav aria-label={t("footer.label")} className="col-span-4 md:col-span-4 md:col-start-8">
          <ul>
            {sections.map(({ id, href }) => (
              <li key={id} className="border-b border-[var(--rule)]"><Link href={href} className="ui-navlink w-full py-2 text-lg">{t(`nav.${id}`)}</Link></li>
            ))}
            <li><a href="#top" className="ui-navlink w-full py-2 text-signal">{t("footer.top")}</a></li>
          </ul>
        </nav>
      </Container>
      <p aria-hidden="true" className="ui-wordmark text-coal">MechaLab</p>
      <Container className="border-t border-[var(--rule)] py-6 text-sm text-mist">
        <p>{t("footer.trademark")}</p>
      </Container>
    </footer>
  );
}
