import { useMessages, useTranslations } from "next-intl";
import { ArchiveStack } from "@/components/archive-stack";
import { Arrow } from "@/components/brand";
import { ServiceStory } from "@/components/service-story";
import { Tilt } from "@/components/tilt";
import { Machine3D } from "@/components/hero/machine-3d";
import type { Layer } from "@/components/hero/geometry";
import { services } from "@/content/services";
import { Link } from "@/i18n/navigation";

const tone: Record<Layer, string> = {
  world: "bg-sheet text-ink",
  systems: "bg-cobalt text-white",
  interface: "bg-signal text-ink",
};

export function ServiceList({ heading: Heading = "h3" }: { heading?: "h2" | "h3" }) {
  const t = useTranslations("services");
  const messages = useMessages() as unknown as typeof import("@repo/i18n").messages.en;
  // Small screens and reduced motion keep the plain stacked cards.
  const cards = (
    <ArchiveStack>
      {services.map(({ slug, layer }) => (
        <li key={slug}>
          <div>
          <Tilt>
          <Link href={`/services/${slug}`} className={`ui-grid border-2 border-ink p-6 motion-safe:shadow-[0_-20px_45px_rgb(0_0_0/0.35)] focus-visible:-outline-offset-8 md:min-h-[27rem] md:p-10 ${tone[layer]}`}>
            <div className="col-span-4 flex flex-col md:col-span-6">
              <Heading className="ui-title">{t(`${layer}.title`)}</Heading>
              <p className="ui-lead mt-5">{t(`${layer}.body`)}</p>
              <ul className="mt-6 border-t border-current/40">
                {messages.services[layer].capabilities.map((c) => <li key={c} className="border-b border-current/40 py-2 font-semibold">{c}</li>)}
              </ul>
              <span className="mt-6 flex justify-end"><Arrow /></span>
            </div>
            <div className="ui-blueprint col-span-4 flex items-center justify-center bg-ink p-4 max-md:p-2 md:col-span-5 md:col-start-8">
              <Machine3D focus={layer} solo className="ui-art h-56 w-full md:h-80" />
            </div>
          </Link>
          </Tilt>
          </div>
        </li>
      ))}
    </ArchiveStack>
  );
  return <ServiceStory heading={Heading} fallback={cards} />;
}
