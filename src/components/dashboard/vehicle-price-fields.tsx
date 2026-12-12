"use client";

import { CURRENCIES } from "@/lib/constants";
import { VehicleEnumSelect, VehicleTextField, type VehicleFieldsProps } from "./vehicle-form-field";

// Las monedas se muestran tal cual (ARS, USD).
const CURRENCY_LABELS: Record<string, string> = Object.fromEntries(CURRENCIES.map((c) => [c, c]));

interface VehiclePriceFieldsProps extends VehicleFieldsProps {
  canEditCosts: boolean;
}

/** Precio de venta y, para admins, precio de costo. */
export function VehiclePriceFields({ canEditCosts, ...fieldProps }: VehiclePriceFieldsProps) {
  const { control, disabled } = fieldProps;
  return (
    <>
      <VehicleTextField
        {...fieldProps}
        name="price"
        label="Precio de venta *"
        type="number"
        placeholder="25000000"
        min={0}
        className="sm:col-span-8"
      />
      <VehicleEnumSelect
        control={control}
        name="currency"
        label="Moneda venta"
        options={CURRENCIES}
        labels={CURRENCY_LABELS}
        disabled={disabled}
      />

      {/* Costo: solo admins. Si canEditCosts=false el campo no se renderiza y el
          servicio tampoco lo acepta aunque el cliente lo mande. */}
      {canEditCosts && (
        <>
          <VehicleTextField
            {...fieldProps}
            name="costPrice"
            label="Precio de costo"
            type="number"
            placeholder="8000"
            min={0}
            className="sm:col-span-8"
          />
          <VehicleEnumSelect
            control={control}
            name="costCurrency"
            label="Moneda costo"
            options={CURRENCIES}
            labels={CURRENCY_LABELS}
            disabled={disabled}
            optional
          />
        </>
      )}
    </>
  );
}
