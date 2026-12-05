"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MousePointerClick } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlanLockedNotice } from "./plan-locked-notice";

interface ClarityCardProps {
  projectId: string | null;
  // Plan gating — viene del server
  allowClarity: boolean;
  currentPlan: string;
}

const PROJECT_ID_PATTERN = /^[a-z0-9]{6,20}$/i;

export function ClarityCard({ projectId, allowClarity, currentPlan }: ClarityCardProps) {
  const [localProjectId, setLocalProjectId] = useState(projectId ?? "");
  const [loading, setLoading] = useState(false);

  const isLocked = !allowClarity;
  const trimmed = localProjectId.trim();
  const projectIdInvalid = trimmed !== "" && !PROJECT_ID_PATTERN.test(trimmed);

  async function handleSave() {
    if (isLocked || projectIdInvalid) return;
    setLoading(true);
    try {
      const res = await fetch("/api/concesionario", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clarityProjectId: trimmed || null }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? "No se pudo guardar. Probá de nuevo.");
        return;
      }
      toast.success(trimmed ? "Clarity conectado" : "Clarity desconectado");
    } catch {
      toast.error("No se pudo conectar. Revisá tu conexión y probá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <MousePointerClick className="h-4 w-4 text-muted-foreground" />
              Microsoft Clarity
            </CardTitle>
            <CardDescription>
              Mapas de calor y grabaciones de cómo navegan tu sitio, para ver en
              qué parte se van sin consultarte. Es gratis y los datos quedan en
              tu cuenta de Clarity.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {isLocked && (
          <PlanLockedNotice currentPlan={currentPlan} reason="Mirá cómo usan tu sitio los visitantes que llegan de tus publicidades." />
        )}

        <div className="space-y-2">
          <Label htmlFor="clarity-project-id">ID del proyecto</Label>
          <Input
            id="clarity-project-id"
            value={localProjectId}
            onChange={(e) => setLocalProjectId(e.target.value)}
            placeholder="abc123xyz0"
            disabled={isLocked}
            autoComplete="off"
            aria-invalid={projectIdInvalid}
          />
          {projectIdInvalid ? (
            <p className="text-xs text-destructive">
              El ID son letras y números, sin espacios. Copialo de Clarity →
              Settings → Overview.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Creá un proyecto gratis en clarity.microsoft.com con la dirección
              de tu sitio y copiá el &ldquo;Project ID&rdquo; desde Settings →
              Overview. Dejalo vacío para desconectarlo.
            </p>
          )}
        </div>

        <div className="flex justify-end pt-1">
          <Button onClick={handleSave} disabled={loading || isLocked || projectIdInvalid}>
            {loading ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
