"use client";

import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CURRENCIES } from "@/lib/constants";
import type { VehicleFinancing } from "@/lib/vehicle-financing";
import type { VehicleFormValues } from "./vehicle-form-schema";

const optionalNumber = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
  z.number().positive("Tiene que ser mayor a 0").optional()
);

// Campos del form (inputs HTML → strings). Se suman al schema de vehicle-form.
export const financingFormFields = {
  downPaymentAmount: optionalNumber,
  downPaymentCurrency: z.enum(CURRENCIES),
  installmentAmount: optionalNumber,
  installmentCurrency: z.enum(CURRENCIES),
  installmentCount: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().int("Sin decimales").min(1, "Mínimo 1").max(120, "Máximo 120").optional()
  ),
  financingNote: z.string().max(300, "Máximo 300 caracteres").optional(),
};

type FinancingValues = Pick<VehicleFormValues, keyof typeof financingFormFields>;

export function buildFinancingDefaults(
  vehicle: VehicleFinancing | undefined,
  priceCurrency: VehicleFormValues["currency"]
): FinancingValues {
  const currency = (c: string | null | undefined) =>
    (c as VehicleFormValues["currency"] | null) ?? priceCurrency;
  return {
    downPaymentAmount: vehicle?.downPaymentAmount ? Number(vehicle.downPaymentAmount) : undefined,
    downPaymentCurrency: currency(vehicle?.downPaymentCurrency),
    installmentAmount: vehicle?.installmentAmount ? Number(vehicle.installmentAmount) : undefined,
    installmentCurrency: currency(vehicle?.installmentCurrency),
    installmentCount: vehicle?.installmentCount ?? undefined,
    financingNote: vehicle?.financingNote ?? "",
  };
}

/** Payload para la API. Vacío viaja como null: así se borra lo que había. */
export function financingPayload(data: FinancingValues): Record<string, unknown> {
  const hasDown = data.downPaymentAmount !== undefined;
  const hasInstallment = data.installmentAmount !== undefined;
  return {
    downPaymentAmount: data.downPaymentAmount ?? null,
    downPaymentCurrency: hasDown ? data.downPaymentCurrency : null,
    installmentAmount: data.installmentAmount ?? null,
    installmentCurrency: hasInstallment ? data.installmentCurrency : null,
    installmentCount: hasInstallment ? (data.installmentCount ?? null) : null,
    financingNote: data.financingNote?.trim() || null,
  };
}

interface VehicleFinancingFieldsProps {
  register: UseFormRegister<VehicleFormValues>;
  control: Control<VehicleFormValues>;
  errors: FieldErrors<VehicleFormValues>;
  disabled?: boolean;
  // Para avisar si hay cuota sin letra chica.
  installmentAmount: unknown;
  financingNote: string;
}

function CurrencySelect({
  control,
  name,
  disabled,
}: {
  control: Control<VehicleFormValues>;
  name: "downPaymentCurrency" | "installmentCurrency";
  disabled?: boolean;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Select value={field.value} onValueChange={(v) => v && field.onChange(v)} disabled={disabled}>
          <SelectTrigger id={name} className="w-full">
            <SelectValue>{field.value}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {CURRENCIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  );
}

/**
 * "Anticipo desde" y "Cuotas desde" que se muestran en el sitio, en la portada
 * y en la ficha. Todo opcional: si no se carga nada, se ve solo el precio.
 */
export function VehicleFinancingFields({
  register,
  control,
  errors,
  disabled,
  installmentAmount,
  financingNote,
}: VehicleFinancingFieldsProps) {
  const missingNote = installmentAmount !== "" && installmentAmount != null && !financingNote.trim();

  return (
    <div className="grid gap-4 sm:grid-cols-12">
      <div className="sm:col-span-12">
        <p className="text-sm font-medium">Financiación en el sitio</p>
        <p className="text-xs text-muted-foreground">
          Se muestra junto al precio. Cargá los valores reales de tu financiera: no se calculan solos.
        </p>
      </div>

      <div className="space-y-1.5 sm:col-span-8">
        <Label htmlFor="downPaymentAmount">Anticipo desde</Label>
        <Input id="downPaymentAmount" type="number" min={0} placeholder="8000000" disabled={disabled} {...register("downPaymentAmount")} />
        {errors.downPaymentAmount?.message && <p className="mt-1 text-xs text-red-600">{errors.downPaymentAmount.message}</p>}
      </div>
      <div className="space-y-1.5 sm:col-span-4">
        <Label htmlFor="downPaymentCurrency">Moneda anticipo</Label>
        <CurrencySelect control={control} name="downPaymentCurrency" disabled={disabled} />
      </div>

      <div className="space-y-1.5 sm:col-span-3">
        <Label htmlFor="installmentCount">Cuotas</Label>
        <Input id="installmentCount" type="number" min={1} max={120} placeholder="12" disabled={disabled} {...register("installmentCount")} />
        {errors.installmentCount?.message && <p className="mt-1 text-xs text-red-600">{errors.installmentCount.message}</p>}
      </div>
      <div className="space-y-1.5 sm:col-span-5">
        <Label htmlFor="installmentAmount">Valor de la cuota desde</Label>
        <Input id="installmentAmount" type="number" min={0} placeholder="390000" disabled={disabled} {...register("installmentAmount")} />
        {errors.installmentAmount?.message && <p className="mt-1 text-xs text-red-600">{errors.installmentAmount.message}</p>}
      </div>
      <div className="space-y-1.5 sm:col-span-4">
        <Label htmlFor="installmentCurrency">Moneda cuota</Label>
        <CurrencySelect control={control} name="installmentCurrency" disabled={disabled} />
      </div>

      <div className="space-y-1.5 sm:col-span-12">
        <Label htmlFor="financingNote">Letra chica</Label>
        <Textarea
          id="financingNote"
          rows={2}
          maxLength={300}
          placeholder="Ej: CFT 89,5% · TNA 65% · Financia Banco X · Sujeto a aprobación crediticia"
          disabled={disabled}
          {...register("financingNote")}
        />
        {missingNote ? (
          <p className="text-xs text-amber-700">
            Si publicás cuotas, tenés que informar el costo financiero total (CFT). Cargalo acá.
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Sale en letra chica debajo de la cuota.</p>
        )}
      </div>
    </div>
  );
}
