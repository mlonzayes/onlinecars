/**
 * Cliente mínimo del catálogo de MercadoLibre para el import de versiones.
 *
 * - Marcas: GET público de los atributos de la categoría MLA1744.
 * - Modelos / años / versiones: `catalog_domains/.../top_values`, que exige un
 *   token. Alcanza con el token de APLICACIÓN (client_credentials con
 *   ML_CLIENT_ID / ML_CLIENT_SECRET): no hace falta la cuenta de ningún dealer.
 */
const API = "https://api.mercadolibre.com";
const CATEGORY = "MLA1744"; // Autos y camionetas
const DOMAIN = "MLA-CARS_AND_VANS";
const MAX_RETRIES = 4;

export interface MlValue {
  id: string;
  name: string;
  /** Publicaciones con ese valor. 0 = el valor existe pero nadie lo usa. */
  metric: number;
}

export interface KnownAttribute {
  id: "BRAND" | "MODEL" | "VEHICLE_YEAR";
  value_id: string;
}

export async function getAppToken(): Promise<string> {
  const clientId = process.env.ML_CLIENT_ID;
  const clientSecret = process.env.ML_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Faltan ML_CLIENT_ID y ML_CLIENT_SECRET en el entorno.");
  }
  const res = await fetch(`${API}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  const body = (await res.json()) as { access_token?: string; error?: string };
  if (!res.ok || !body.access_token) {
    throw new Error(`ML rechazó el token de aplicación (HTTP ${res.status}: ${body.error ?? "sin detalle"})`);
  }
  return body.access_token;
}

export async function getBrands(): Promise<Array<{ id: string; name: string }>> {
  const res = await fetch(`${API}/categories/${CATEGORY}/attributes`);
  if (!res.ok) throw new Error(`No se pudieron leer las marcas de ML (HTTP ${res.status})`);
  const attributes = (await res.json()) as Array<{ id: string; values?: Array<{ id: string; name: string }> }>;
  return attributes.find((a) => a.id === "BRAND")?.values ?? [];
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Valores de `attribute` dado lo ya conocido. Reintenta 429 y 5xx con backoff. */
export async function getTopValues(
  token: string,
  attribute: "MODEL" | "VEHICLE_YEAR" | "TRIM",
  known: KnownAttribute[],
): Promise<MlValue[]> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${API}/catalog_domains/${DOMAIN}/attributes/${attribute}/top_values`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ known_attributes: known }),
    });
    if (res.ok) {
      const body = (await res.json()) as MlValue[];
      return Array.isArray(body) ? body : [];
    }
    const retryable = res.status === 429 || res.status >= 500;
    if (!retryable || attempt >= MAX_RETRIES) {
      throw new Error(`top_values ${attribute} falló (HTTP ${res.status})`);
    }
    await sleep(1000 * 2 ** attempt);
  }
}

/** Corre `fn` sobre `items` con a lo sumo `limit` en vuelo. Mantiene el orden. */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
