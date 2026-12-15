"use client";

import { Controller, useWatch } from "react-hook-form";
import { Switch } from "@/components/ui/switch";
import {
  VEHICLE_CONDITIONS,
  VEHICLE_CONDITION_LABELS,
  VEHICLE_STATUSES,
  VEHICLE_STATUS_LABELS,
  type VehicleType,
} from "@/lib/constants";
import { VehicleCatalogSearch, type VehicleCatalogResult } from "./vehicle-catalog-search";
import { VehicleEnumSelect, VehicleTextField, type VehicleFieldsProps } from "./vehicle-form-field";

interface VehicleBasicInfoFieldsProps extends VehicleFieldsProps {
  vehicleType: VehicleType;
  /** Autocompletado desde el catálogo. Hoy el catálogo es solo de autos. */
  onCatalogSelect?: (result: VehicleCatalogResult) => void;
}

const PLACEHOLDERS: Record<VehicleType, { title: string; brand: string; model: string; plate: string }> = {
  car: {
    title: "Ej: Toyota Corolla XEI 2.0 2023",
    brand: "Toyota",
    model: "Corolla",
    plate: "Ej: AC123BD (Mercosur) o ABC123 (vieja)",
  },
  motorcycle: {
    title: "Ej: Honda XR 150L 2024",
    brand: "Honda",
    model: "XR 150L",
    plate: "Ej: A123BCD (Mercosur) o 123ABC (vieja)",
  },
};

export function VehicleBasicInfoFields({
  vehicleType,
  onCatalogSelect,
  ...fieldProps
}: VehicleBasicInfoFieldsProps) {
  const { control, disabled } = fieldProps;
  const placeholders = PLACEHOLDERS[vehicleType];
  const yearValue = useWatch({ control, name: "year" });
  const catalogYear = toCatalogYear(yearValue);

  return (
    <div className="grid gap-4 sm:grid-cols-12">
      {/* Si el dealer prefiere cargarlo a mano, ignora el buscador: los campos
          de abajo siguen siendo editables. */}
      {onCatalogSelect && vehicleType === "car" && (
        <div className="sm:col-span-12">
          <VehicleCatalogSearch onSelect={onCatalogSelect} disabled={disabled} year={catalogYear} />
          <p className="mt-1.5 text-xs text-muted-foreground">
            {catalogYear
              ? `Mostrando versiones de ${catalogYear}. Si el auto es de otro año, cambialo en el campo Año.`
              : "Con el año cargado, el buscador muestra solo las versiones de ese año."}
          </p>
        </div>
      )}
      <VehicleTextField
        {...fieldProps}
        name="title"
        label="Título *"
        placeholder={placeholders.title}
        className="sm:col-span-12"
      />
      <VehicleTextField
        {...fieldProps}
        name="brand"
        label="Marca *"
        placeholder={placeholders.brand}
        className="sm:col-span-6"
      />
      <VehicleTextField
        {...fieldProps}
        name="model"
        label="Modelo *"
        placeholder={placeholders.model}
        className="sm:col-span-6"
      />
      <VehicleTextField
        {...fieldProps}
        name="year"
        label="Año *"
        type="number"
        placeholder="2023"
        min={1900}
        max={new Date().getFullYear() + 1}
      />
      <VehicleEnumSelect
        control={control}
        name="condition"
        label="Condición"
        options={VEHICLE_CONDITIONS}
        labels={VEHICLE_CONDITION_LABELS}
        disabled={disabled}
      />
      <div className="sm:col-span-8">
        <Controller
          control={control}
          name="unlimitedStock"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2.5">
              <div>
                <p className="text-sm font-medium">Stock ilimitado</p>
                <p className="text-xs text-muted-foreground">
                  Para 0 km: al registrar una venta, la publicación sigue activa y no
                  se marca como vendida. Podés venderla las veces que quieras.
                </p>
              </div>
              <Switch
                checked={field.value}
                onCheckedChange={field.onChange}
                disabled={disabled}
                aria-label="Stock ilimitado"
              />
            </div>
          )}
        />
      </div>
      <VehicleEnumSelect
        control={control}
        name="status"
        label="Estado"
        options={VEHICLE_STATUSES}
        labels={VEHICLE_STATUS_LABELS}
        disabled={disabled}
      />
      <div className="sm:col-span-12">
        <VehicleTextField
          {...fieldProps}
          name="licensePlate"
          label="Patente"
          placeholder={placeholders.plate}
          className=""
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          En 0 km dejala vacía si todavía no se patentó.
        </p>
      </div>
    </div>
  );
}

// El año del form puede estar a medio tipear ("20") o vacío: solo filtramos
// con un año de 4 cifras.
function toCatalogYear(value: unknown): number | null {
  const year = Number(value);
  return Number.isInteger(year) && year >= 1900 && year <= 2100 ? year : null;
}
