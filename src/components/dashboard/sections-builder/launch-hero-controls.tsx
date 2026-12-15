"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { LaunchVehiclePicker } from "./launch-vehicle-picker";
import type { HeroConfig, HeroMode } from "@/lib/sections/config-types";
import type { LaunchCandidate } from "@/lib/sections/launch-vehicle";

interface LaunchHeroControlsProps {
  config: HeroConfig;
  candidates: LaunchCandidate[];
  onChange: (next: HeroConfig) => void;
}

const MODE_OPTIONS: { value: HeroMode; label: string; hint: string }[] = [
  { value: "search", label: "No", hint: "Debajo de la portada arranca el resto de las secciones." },
  {
    value: "launch",
    label: "Sí",
    hint: "Justo debajo de la portada aparecen los autos que elijas, grandes y con su financiación.",
  },
];

/**
 * Autos destacados debajo de la portada (mode "launch", nombre que quedó de
 * cuando reemplazaban a la portada). El dealer elige hasta 5 autos publicados y
 * disponibles; el que se vende o se despublica sale solo, y si no queda ninguno o
 * pasa la fecha de fin, la sección desaparece.
 */
export function LaunchHeroControls({ config, candidates, onChange }: LaunchHeroControlsProps) {
  const set = <K extends keyof HeroConfig>(key: K, value: HeroConfig[K]) =>
    onChange({ ...config, [key]: value });

  const activeHint = MODE_OPTIONS.find((o) => o.value === config.mode)?.hint;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Autos destacados debajo de la portada</Label>
        <div className="flex flex-wrap gap-2">
          {MODE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => set("mode", opt.value)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-sm transition-colors",
                config.mode === opt.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:bg-muted"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {activeHint && <p className="text-xs text-muted-foreground">{activeHint}</p>}
      </div>

      {config.mode === "launch" && (
        <div className="space-y-4 rounded-lg border border-border p-3">
          <div className="space-y-2">
            <Label htmlFor="launch-vehicle">Vehículos *</Label>
            <LaunchVehiclePicker
              value={config.launchVehicleIds}
              candidates={candidates}
              onChange={(ids) => set("launchVehicleIds", ids)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="launch-label">Título de la sección</Label>
            <Input
              id="launch-label"
              maxLength={40}
              placeholder="Recién ingresados"
              value={config.launchLabel ?? ""}
              onChange={(e) => set("launchLabel", e.target.value || null)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="launch-until">Mostrar hasta</Label>
            <Input
              id="launch-until"
              type="date"
              value={config.launchUntil ?? ""}
              onChange={(e) => set("launchUntil", e.target.value || null)}
            />
            <p className="text-xs text-muted-foreground">
              Vacío: queda hasta que lo cambies o se venda el auto.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
