"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { HeroConfig, HeroMode } from "@/lib/sections/config-types";
import type { LaunchCandidate } from "@/lib/sections/launch-vehicle";

interface LaunchHeroControlsProps {
  config: HeroConfig;
  candidates: LaunchCandidate[];
  onChange: (next: HeroConfig) => void;
}

const MODE_OPTIONS: { value: HeroMode; label: string; hint: string }[] = [
  { value: "search", label: "Buscador", hint: "Imagen o video de portada con el buscador de stock." },
  {
    value: "launch",
    label: "Lanzamiento",
    hint: "Un auto ocupa la portada y el resto del stock queda abajo.",
  },
];

/**
 * Elige qué muestra la portada del sitio. En "Lanzamiento" el dealer elige un
 * auto publicado y con foto; si se vende, se despublica o pasa la fecha de fin,
 * la portada vuelve sola al buscador.
 */
export function LaunchHeroControls({ config, candidates, onChange }: LaunchHeroControlsProps) {
  const set = <K extends keyof HeroConfig>(key: K, value: HeroConfig[K]) =>
    onChange({ ...config, [key]: value });

  const selected = candidates.find((c) => c.id === config.launchVehicleId) ?? null;
  const activeHint = MODE_OPTIONS.find((o) => o.value === config.mode)?.hint;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Portada</Label>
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
            <Label htmlFor="launch-vehicle">Vehículo *</Label>
            {candidates.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No hay vehículos publicados con fotos. Publicá uno y volvé acá.
              </p>
            ) : (
              <Select
                value={config.launchVehicleId ?? ""}
                onValueChange={(v) => v && set("launchVehicleId", String(v))}
              >
                <SelectTrigger id="launch-vehicle" className="w-full">
                  <SelectValue placeholder="Elegí un vehículo">
                    {selected ? `${selected.title} · ${selected.year}` : "Elegí un vehículo"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {candidates.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.title} · {c.year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="launch-label">Texto sobre el nombre</Label>
            <Input
              id="launch-label"
              maxLength={40}
              placeholder="Recién ingresado / Nuevo 0 km"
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
