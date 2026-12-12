type SaveResult = { ok: true; id?: string } | { ok: false; error: string };

/**
 * Crea (sin `vehicleId`) o actualiza un vehículo. Nunca tira: un error de red
 * o del server vuelve como `{ ok: false }` con un mensaje mostrable.
 */
export async function saveVehicle(
  payload: Record<string, unknown>,
  vehicleId?: string
): Promise<SaveResult> {
  try {
    const res = await fetch(vehicleId ? `/api/vehiculos/${vehicleId}` : "/api/vehiculos", {
      method: vehicleId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = (await res.json().catch(() => ({}))) as { data?: { id?: string }; error?: string };
    if (!res.ok) return { ok: false, error: body.error ?? "No se pudo guardar. Probá de nuevo." };
    return { ok: true, id: body.data?.id };
  } catch {
    return { ok: false, error: "No se pudo conectar. Revisá tu conexión y probá de nuevo." };
  }
}
