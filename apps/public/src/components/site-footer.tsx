import { Container } from "@repo/ui";
import { useTranslations } from "next-intl";
import { sections } from "@/config/site";
import { Link } from "@/i18n/navigation";

export function SiteFooter() {
  const t = useTranslations();
  return (
    <footer className="ui-footer">
      <Container className="flex flex-col gap-8 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="ui-title">MechaLab</p>
          <p className="mt-3 text-line">{t("footer.line")}</p>
        </div>
        <nav aria-label={t("footer.label")}>
          <ul className="flex flex-wrap gap-x-7">
            {sections.map(({ id, href }) => (
              <li key={id}><Link href={href} className="ui-navlink">{t(`nav.${id}`)}</Link></li>
            ))}
            <li><a href="#top" className="ui-navlink">{t("footer.top")}</a></li>
          </ul>
        </nav>
      </Container>
      <Container className="pb-8 text-sm text-line">
        <p>{t("footer.trademark")}</p>
      </Container>
    </footer>
  );
}
