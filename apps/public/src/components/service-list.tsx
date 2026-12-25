import { useTranslations } from "next-intl";
import { IsoAssembly } from "@/components/hero/iso";
import { services } from "@/content/services";
import { Link } from "@/i18n/navigation";

export function ServiceList({ heading: Heading = "h3" }: { heading?: "h2" | "h3" }) {
  const t = useTranslations("services");
  return (
    <ul className="border-t-2 border-ink">
      {services.map(({ slug, layer }) => (
        <li key={slug} className="ui-reveal border-b border-line">
          <Link href={`/services/${slug}`} className="ui-row ui-grid group items-center py-8">
            <IsoAssembly focus={layer} spread={0.7} className="col-span-1 h-28 w-full md:col-span-2 md:h-40" />
            <Heading className="ui-heading col-span-3 underline-offset-4 group-hover:underline md:col-span-4">{t(`${layer}.title`)}</Heading>
            <p className="ui-muted col-span-4 md:col-span-5 md:col-start-8">{t(`${layer}.body`)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
