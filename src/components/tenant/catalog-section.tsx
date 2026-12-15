import { Section } from "./section";
import { FeaturedTabs } from "./featured-tabs";
import { DualCTA } from "./dual-cta";
import { CollectionCarousel } from "./collection-carousel";
import { AnimateOnScroll } from "./animate-on-scroll";
import { CATALOG_CAROUSEL_KEY } from "@/lib/tenant";
import type {
  TenantHomeBundle,
  TenantHomeBundleSection,
} from "@/lib/tenant";

interface CatalogSectionProps {
  section: TenantHomeBundleSection;
  bundle: TenantHomeBundle;
  basePath: string;
}

// Sección "catálogo" del home: vehículos destacados → doble CTA → carrusel.
// "Por qué elegirnos" se sacó: eran cuatro promesas fijas (inspección técnica,
// sin costos ocultos...) que ningún concesionario había hecho.
// El título/subtítulo del bloque de destacados sale del DealershipSection.
export function CatalogSection({ section, bundle, basePath }: CatalogSectionProps) {
  const { vehicles } = bundle;
  // Carrusel que va después de la doble CTA (si tiene stock).
  const slotCollection = bundle.collections.find((c) => c.key === CATALOG_CAROUSEL_KEY);

  return (
    <>
      {/* Categorías y Marcas son secciones independientes — ver `categories`
          y `brands` en section-renderer. El dealer las mueve / activa desde
          el sections-builder. Acá solo quedan destacados + CTA.
          Las colecciones (0km, Usados, etc.) se intercalan a nivel page
          (ver tenant/[slug]/page.tsx), NO acá. */}
      {vehicles.length > 0 && (
        <Section
          background="muted"
          padding="tight"
          compactHeader
          eyebrow="Lo último en stock"
          title={section.title}
          description={section.subtitle ?? undefined}
        >
          <FeaturedTabs vehicles={vehicles} basePath={basePath} />
        </Section>
      )}

      {/* Doble CTA: comprar (catálogo) o vender (cotización) */}
      <Section background="white" padding="tight">
        <AnimateOnScroll preset="fadeUp">
          <DualCTA basePath={basePath} stockCount={bundle.stockCount} />
        </AnimateOnScroll>
      </Section>

      {/* Carrusel intercalado después de la doble CTA (si tiene stock propio). */}
      {slotCollection && (
        <CollectionCarousel
          collection={slotCollection}
          basePath={basePath}
          background="muted"
        />
      )}
    </>
  );
}
