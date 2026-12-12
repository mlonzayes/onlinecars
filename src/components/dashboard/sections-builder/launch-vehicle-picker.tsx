"use client";

import { ArrowDown, ArrowUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MAX_LAUNCH_VEHICLES } from "@/lib/sections/config-types";
import type { LaunchCandidate } from "@/lib/sections/launch-vehicle";

interface LaunchVehiclePickerProps {
  value: string[];
  candidates: LaunchCandidate[];
  onChange: (next: string[]) => void;
}

/**
 * Lista ordenada de autos para la portada. El orden de la lista es el orden de
 * la pila en el sitio: el primero es el que se ve al entrar.
 */
export function LaunchVehiclePicker({ value, candidates, onChange }: LaunchVehiclePickerProps) {
  const byId = new Map(candidates.map((c) => [c.id, c]));
  const available = candidates.filter((c) => !value.includes(c.id));
  const canAdd = value.length < MAX_LAUNCH_VEHICLES && available.length > 0;

  function move(index: number, delta: -1 | 1) {
    const next = [...value];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    onChange(next);
  }

  if (candidates.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        No hay vehículos publicados con fotos. Publicá uno y volvé acá.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {value.length > 0 && (
        <ol className="divide-y divide-border rounded-lg border border-border">
          {value.map((id, i) => {
            const c = byId.get(id);
            return (
              <li key={id} className="flex items-center gap-2 px-3 py-2 text-sm">
                <span className="w-4 shrink-0 text-xs tabular-nums text-muted-foreground">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate">
                  {/* Un auto que se vendió o despublicó ya no está entre los candidatos. */}
                  {c ? `${c.title} · ${c.year}` : "Vehículo no disponible (no se muestra)"}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Subir"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Bajar"
                  disabled={i === value.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Quitar"
                  onClick={() => onChange(value.filter((v) => v !== id))}
                >
                  <X />
                </Button>
              </li>
            );
          })}
        </ol>
      )}

      {canAdd && (
        <Select value="" onValueChange={(v) => v && onChange([...value, String(v)])}>
          <SelectTrigger id="launch-vehicle" className="w-full">
            <SelectValue placeholder="Agregar vehículo">{() => "Agregar vehículo"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {available.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.title} · {c.year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <p className="text-xs text-muted-foreground">
        Hasta {MAX_LAUNCH_VEHICLES}. Con más de uno, se apilan: al bajar, cada auto tapa al anterior.
      </p>
    </div>
  );
}
