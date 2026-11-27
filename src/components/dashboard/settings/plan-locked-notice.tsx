import Link from "next/link";
import { Lock } from "lucide-react";
import { getPlanLabel } from "@/lib/plan-features";

interface PlanLockedNoticeProps {
  /** Id del plan actual (`base`, `trial`...). Se muestra con su nombre legible. */
  currentPlan: string;
  /** Una oración concreta: qué gana el dealer si sube de plan. */
  reason: string;
  /** Plan mínimo que incluye la función. */
  requiredPlan?: string;
}

export function PlanLockedNotice({ currentPlan, reason, requiredPlan = "Media" }: PlanLockedNoticeProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
      <div className="space-y-1">
        <p className="font-medium">
          Disponible desde el plan {requiredPlan}. Hoy tenés el plan {getPlanLabel(currentPlan)}.
        </p>
        <p className="text-xs text-amber-800 dark:text-amber-300">{reason}</p>
        <Link
          href="/dashboard/configuracion?tab=suscripcion"
          className="inline-block text-xs font-medium underline"
        >
          Ver planes
        </Link>
      </div>
    </div>
  );
}
