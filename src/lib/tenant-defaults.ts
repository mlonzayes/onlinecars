import type { SectionType } from "./constants";
import type { SectionConfigByType } from "./sections/config-types";

// Defaults aplicados al crear un Dealership (onboarding) o al "resetear" una sección.
// Mantener acá la fuente de verdad — los handlers leen de acá para sembrar registros.

export interface SectionDefaultCopy {
  title: string;
  subtitle: string | null;
  content: string | null;
}

export const DEFAULT_SECTION_ORDER: Record<SectionType, number> = {
  hero: 1,
  categories: 2,
  catalog: 3,
  brands: 4,
  gallery: 5,
  about: 6,
  financing: 7,
  reviews: 8,
  contact: 9,
};

export const DEFAULT_SECTION_COPY: Record<SectionType, SectionDefaultCopy> = {
  hero: {
    title: "Encontrá tu próximo auto",
    subtitle: "Buscá en nuestro stock por marca, condición o precio.",
    content: null,
  },
  categories: {
    title: "Categorías",
    subtitle: "Elegí el tipo de vehículo que buscás.",
    content: null,
  },
  about: {
    title: "Sobre nosotros",
    subtitle: null,
    // Sin texto por default: si el dealer no lo completa, la sección no se muestra.
    content: null,
  },
  catalog: {
    title: "Nuestros vehículos",
    subtitle: null,
    content: null,
  },
  brands: {
    title: "Marcas",
    subtitle: null,
    content: null,
  },
  gallery: {
    title: "Nuestras instalaciones",
    subtitle: null,
    content: null,
  },
  financing: {
    title: "Financiación",
    subtitle: "Consultanos por los planes disponibles.",
    content: null,
  },
  reviews: {
    title: "Lo que dicen nuestros clientes",
    subtitle: null,
    content: null,
  },
  contact: {
    title: "¿Tenés alguna consulta?",
    subtitle: null,
    content: "Escribinos y te respondemos.",
  },
};

export const DEFAULT_SECTION_CONFIG: SectionConfigByType = {
  hero: {
    overlay: 70,
    align: "center",
    showSearch: true,
    showQuickActions: false,
    mode: "search",
    launchVehicleId: null,
    launchUntil: null,
    launchLabel: null,
  },
  categories: {},
  about: { layout: "image-right" },
  catalog: { showFilters: true, pageSize: 12, emphasis: "featured" },
  brands: {},
  gallery: { layout: "grid", columns: 3 },
  financing: { showCalculatorCta: true },
  reviews: { showCta: true, maxItems: 6 },
  contact: { showMap: false, showWhatsapp: true },
};
