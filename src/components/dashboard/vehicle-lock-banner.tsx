import Link from "next/link";
import { Lock } from "lucide-react";
import type { BlockingSale } from "@/lib/sale-guards";

const BLOCKING_SALE_LABELS: Record<BlockingSale["status"], string> = {
  reserved: "Reservada",
  in_progress: "En curso",
  completed: "Completada",
};

/** Aviso de que el vehículo no se puede editar porque tiene una venta activa. */
export function VehicleLockBanner({ blockingSale }: { blockingSale: BlockingSale }) {
  return (
    <div className="mb-4 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <Lock className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">
        <p className="font-semibold">Vehículo bloqueado</p>
        <p className="mt-1">
          Este vehículo tiene una venta{" "}
          <span className="font-semibold">{BLOCKING_SALE_LABELS[blockingSale.status]}</span>. No se
          pueden modificar sus datos hasta que la venta se cancele.
        </p>
        <Link
          href={`/dashboard/ventas/${blockingSale.id}`}
          className="mt-2 inline-block text-amber-900 underline underline-offset-2 hover:text-amber-700"
        >
          Ver venta →
        </Link>
      </div>
    </div>
  );
}
