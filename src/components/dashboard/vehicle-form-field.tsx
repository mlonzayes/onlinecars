"use client";

import {
  Controller,
  type Control,
  type FieldErrors,
  type Path,
  type UseFormRegister,
} from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { VehicleFormValues } from "./vehicle-form-schema";

/** Props que reciben todos los bloques del form de vehículo. */
export interface VehicleFieldsProps {
  register: UseFormRegister<VehicleFormValues>;
  control: Control<VehicleFormValues>;
  errors: FieldErrors<VehicleFormValues>;
  disabled?: boolean;
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-red-600 mt-1">{message}</p>;
}

interface TextFieldProps extends VehicleFieldsProps {
  name: Path<VehicleFormValues>;
  label: string;
  placeholder?: string;
  type?: "text" | "number";
  min?: number;
  max?: number;
  className?: string;
}

/** Input con label y error, registrado en el form. */
export function VehicleTextField({
  register,
  errors,
  disabled,
  name,
  label,
  placeholder,
  type = "text",
  min,
  max,
  className = "sm:col-span-4",
}: TextFieldProps) {
  const error = errors[name as keyof VehicleFormValues]?.message;
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        type={type}
        placeholder={placeholder}
        min={min}
        max={max}
        disabled={disabled}
        aria-invalid={!!error}
        {...register(name)}
      />
      <FieldError message={error} />
    </div>
  );
}

interface EnumSelectProps {
  control: Control<VehicleFormValues>;
  name: Path<VehicleFormValues>;
  label: string;
  options: readonly string[];
  labels: Record<string, string>;
  disabled?: boolean;
  /** Con `true` se puede dejar sin elegir ("" = no seleccionado). */
  optional?: boolean;
  className?: string;
}

/**
 * Select de un enum. El label del trigger sale del mapa `labels`: Base UI no
 * copia el children del item elegido (ver CLAUDE.md, "Base UI Select").
 */
export function VehicleEnumSelect({
  control,
  name,
  label,
  options,
  labels,
  disabled,
  optional = false,
  className = "sm:col-span-4",
}: EnumSelectProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label htmlFor={name}>{label}</Label>
      <Controller
        control={control}
        name={name}
        render={({ field }) => {
          const value = typeof field.value === "string" ? field.value : "";
          return (
            <Select
              value={value}
              onValueChange={(v) => v !== null && field.onChange(v ?? "")}
              disabled={disabled}
            >
              <SelectTrigger id={name} className="w-full">
                <SelectValue placeholder="Seleccionar">
                  {value ? (labels[value] ?? value) : "Seleccionar"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {optional && <SelectItem value="">Sin definir</SelectItem>}
                {options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {labels[option] ?? option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        }}
      />
    </div>
  );
}
