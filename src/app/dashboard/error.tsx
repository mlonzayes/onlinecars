"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Sin esto, un error en cualquier pantalla del panel cae a la página default de Next (en inglés).
export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    // El detalle ya quedó en los logs del server; acá solo el digest para cruzarlo.
    console.error("dashboard.render_error", error.digest);
  }, [error]);

  return (
    <div className="mx-auto max-w-md space-y-4 py-16 text-center">
      <h1 className="text-xl font-semibold">Algo falló al cargar esta pantalla</h1>
      <p className="text-sm text-muted-foreground">
        Probá de nuevo. Si vuelve a pasar, escribinos a soporte con este código:
      </p>
      {error.digest && (
        <p className="font-mono text-xs text-muted-foreground">{error.digest}</p>
      )}
      <Button onClick={reset}>Reintentar</Button>
    </div>
  );
}
