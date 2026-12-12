import { buildFinancingLines, hasFinancing, type VehicleFinancing } from "@/lib/vehicle-financing";
import { cn } from "@/lib/utils";

interface FinancingHighlightProps {
  financing: VehicleFinancing;
  // Moneda del precio: se usa si el dealer no eligió una para la cuota/anticipo.
  currency: string;
  // Cards del home: en mobile solo la cuota y una línea de letra chica.
  compact?: boolean;
  className?: string;
}

/**
 * "12 cuotas de $ 390.000 · Anticipo desde $ 8.000.000" + la letra chica.
 * Va pegado al precio en la portada y en la ficha. Si el dealer no cargó
 * financiación no renderiza nada: nunca se calcula una cuota por las nuestras.
 */
export function FinancingHighlight({ financing, currency, compact = false, className }: FinancingHighlightProps) {
  if (!hasFinancing(financing)) return null;
  const { installment, downPayment, note } = buildFinancingLines(financing, currency);
  // La cuota es el gancho; si no hay cuota, el anticipo pasa a ser el principal.
  const [main, secondary] = installment ? [installment, downPayment] : [downPayment, null];

  return (
    <div className={cn(compact ? "space-y-0.5" : "space-y-1", className)}>
      <p data-numeric className="text-base font-semibold text-[var(--tenant-primary-text)] sm:text-lg">
        <span className="whitespace-nowrap">{main}</span>
        {/* El espacio queda afuera del nowrap: si no entra, el anticipo baja
            entero a la línea siguiente en vez de cortarse por la mitad. */}
        {secondary && (
          <>
            {" "}
            <span
              className={cn(
                "whitespace-nowrap font-medium text-[var(--tenant-fg-muted)]",
                compact && "hidden sm:inline"
              )}
            >
              · {secondary}
            </span>
          </>
        )}
      </p>
      {note && (
        <p
          className={cn(
            "text-[11px] leading-snug text-[var(--tenant-fg-subtle)]",
            compact ? "line-clamp-1" : "line-clamp-2"
          )}
        >
          {note}
        </p>
      )}
    </div>
  );
}
