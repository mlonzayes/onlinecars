import type { Prisma } from "@prisma/client";
import { formatVehiclePrice } from "./tenant-format";

/**
 * Financiación que el dealer muestra en el sitio ("Anticipo desde", "Cuotas
 * desde"). Los números los carga él a mano: nunca se calculan, porque no
 * sabemos con qué financiera trabaja ni a qué tasa.
 */

interface FinancingColumns {
  downPaymentAmount: Prisma.Decimal | null;
  downPaymentCurrency: string | null;
  installmentAmount: Prisma.Decimal | null;
  installmentCurrency: string | null;
  installmentCount: number | null;
  financingNote: string | null;
}

/** Versión plana (Decimal → string) para pasar a Client Components y al bundle. */
export interface VehicleFinancing {
  downPaymentAmount: string | null;
  downPaymentCurrency: string | null;
  installmentAmount: string | null;
  installmentCurrency: string | null;
  installmentCount: number | null;
  financingNote: string | null;
}

export function serializeFinancing(v: FinancingColumns): VehicleFinancing {
  return {
    downPaymentAmount: v.downPaymentAmount?.toString() ?? null,
    downPaymentCurrency: v.downPaymentCurrency,
    installmentAmount: v.installmentAmount?.toString() ?? null,
    installmentCurrency: v.installmentCurrency,
    installmentCount: v.installmentCount,
    financingNote: v.financingNote,
  };
}

export interface FinancingLines {
  // "12 cuotas de $ 390.000" / "Cuotas desde $ 390.000"
  installment: string | null;
  // "Anticipo desde $ 8.000.000"
  downPayment: string | null;
  // Letra chica tal cual la cargó el dealer (CFT, TNA, entidad).
  note: string | null;
}

/**
 * Textos de financiación para el sitio. `fallbackCurrency` es la del precio del
 * auto: si el dealer no eligió moneda para la cuota, se asume la misma.
 */
export function buildFinancingLines(f: VehicleFinancing, fallbackCurrency: string): FinancingLines {
  const installment = f.installmentAmount
    ? f.installmentCount
      ? `${f.installmentCount} cuotas de ${formatVehiclePrice(f.installmentAmount, f.installmentCurrency ?? fallbackCurrency)}`
      : `Cuotas desde ${formatVehiclePrice(f.installmentAmount, f.installmentCurrency ?? fallbackCurrency)}`
    : null;
  const downPayment = f.downPaymentAmount
    ? `Anticipo desde ${formatVehiclePrice(f.downPaymentAmount, f.downPaymentCurrency ?? fallbackCurrency)}`
    : null;
  const note = f.financingNote?.trim() || null;
  return { installment, downPayment, note };
}

export function hasFinancing(f: VehicleFinancing): boolean {
  return Boolean(f.installmentAmount || f.downPaymentAmount);
}
