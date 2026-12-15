"use client";

import {
  MOTORCYCLE_BODY_TYPES,
  MOTORCYCLE_BODY_TYPE_LABELS,
  VEHICLE_BODY_TYPES,
  VEHICLE_BODY_TYPE_LABELS,
  VEHICLE_TYPES,
  type VehicleType,
} from "@/lib/constants";
import { bodyTypesFor, isVehicleType, type AnyBodyType } from "@/lib/vehicle-types";

// "Autos" / "Motos" en plural: es lo que se busca en un catálogo.
const TYPE_FILTER_LABELS: Record<VehicleType, string> = { car: "Autos", motorcycle: "Motos" };

interface VehicleTypeFilterFieldsProps {
  /** Tipos con stock publicado. Con uno solo, el selector de tipo no se muestra. */
  vehicleTypes: string[];
  currentVehicleType: string;
  currentBodyType: string;
  onChange: (changes: Record<string, string>) => void;
  idSuffix: string;
  fieldClass: string;
  labelClass: string;
}

/**
 * Tipo (autos/motos) + carrocería. La lista de carrocerías depende del tipo:
 * elegido uno, se ofrecen las suyas; sin elegir y con los dos en stock, se
 * muestran agrupadas.
 */
export function VehicleTypeFilterFields({
  vehicleTypes,
  currentVehicleType,
  currentBodyType,
  onChange,
  idSuffix,
  fieldClass,
  labelClass,
}: VehicleTypeFilterFieldsProps) {
  const inStock = VEHICLE_TYPES.filter((t) => vehicleTypes.includes(t));
  const selected = isVehicleType(currentVehicleType) ? currentVehicleType : null;
  // El tipo que manda: el elegido o, si hay uno solo en stock, ese.
  const effective = selected ?? (inStock.length === 1 ? inStock[0] : null);

  function handleTypeChange(value: string) {
    const changes: Record<string, string> = { vehicleType: value };
    // Una carrocería de auto no tiene sentido filtrando motos (y al revés).
    if (
      value &&
      isVehicleType(value) &&
      currentBodyType &&
      !bodyTypesFor(value).includes(currentBodyType as AnyBodyType)
    ) {
      changes.bodyType = "";
    }
    onChange(changes);
  }

  const bodyLabel = effective === "motorcycle" ? "Tipo de moto" : "Carrocería";

  return (
    <>
      {inStock.length > 1 && (
        <div>
          <label htmlFor={`filter-vehicleType-${idSuffix}`} className={labelClass}>
            Tipo
          </label>
          <select
            id={`filter-vehicleType-${idSuffix}`}
            value={selected ?? ""}
            onChange={(e) => handleTypeChange(e.target.value)}
            className={fieldClass}
          >
            <option value="">Todos</option>
            {inStock.map((t) => (
              <option key={t} value={t}>
                {TYPE_FILTER_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor={`filter-bodyType-${idSuffix}`} className={labelClass}>
          {bodyLabel}
        </label>
        <select
          id={`filter-bodyType-${idSuffix}`}
          value={currentBodyType}
          onChange={(e) => onChange({ bodyType: e.target.value })}
          className={fieldClass}
        >
          <option value="">Todas</option>
          {effective !== "motorcycle" && (
            <BodyTypeOptions
              grouped={effective === null}
              groupLabel="Autos"
              values={VEHICLE_BODY_TYPES}
              labels={VEHICLE_BODY_TYPE_LABELS}
            />
          )}
          {effective !== "car" && (
            <BodyTypeOptions
              grouped={effective === null}
              groupLabel="Motos"
              values={MOTORCYCLE_BODY_TYPES}
              labels={MOTORCYCLE_BODY_TYPE_LABELS}
            />
          )}
        </select>
      </div>
    </>
  );
}

interface BodyTypeOptionsProps {
  grouped: boolean;
  groupLabel: string;
  values: readonly string[];
  labels: Record<string, string>;
}

function BodyTypeOptions({ grouped, groupLabel, values, labels }: BodyTypeOptionsProps) {
  const options = values.map((v) => (
    <option key={v} value={v}>
      {labels[v]}
    </option>
  ));
  return grouped ? <optgroup label={groupLabel}>{options}</optgroup> : <>{options}</>;
}
