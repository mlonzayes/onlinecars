import Link from "next/link";
import { Banknote, ArrowRight } from "lucide-react";
import { Section } from "./section";
import { AnimateOnScroll } from "./animate-on-scroll";
import type { TenantHomeBundleSection } from "@/lib/tenant";
import type { FinancingConfig } from "@/lib/sections/config-types";

interface FinancingSectionProps {
  section: TenantHomeBundleSection;
}

// Sección "Financiación". Muestra el texto que cargó el dealer. Sin texto, no
// se muestra: antes salía "Estamos preparando los planes" + "Próximamente", y
// un sitio público no debería anunciar lo que todavía no tiene.
export function FinancingSection({ section }: FinancingSectionProps) {
  const config = section.config as FinancingConfig;
  if (!section.content) return null;

  return (
    <Section
      background="white"
      id="financiacion"
      title={section.title}
      description={section.subtitle ?? undefined}
    >
      <AnimateOnScroll
        preset="fadeUp"
        className="mx-auto max-w-3xl rounded-3xl border border-[var(--tenant-border)] bg-[var(--tenant-bg)] p-8 text-center sm:p-12"
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--tenant-primary)]/10 text-[var(--tenant-primary-text)]">
          <Banknote className="h-7 w-7" />
        </div>

        <p className="mx-auto max-w-2xl whitespace-pre-line text-base leading-relaxed text-[var(--tenant-fg)]">
          {section.content}
        </p>

        {/* Antes llevaba a /cotizar, que es el form para VENDER el auto. La
            consulta de financiación va al contacto. */}
        {config.showCalculatorCta && (
          <Link
            href="#contacto"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--tenant-primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
          >
            Consultar financiación
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </AnimateOnScroll>
    </Section>
  );
}
