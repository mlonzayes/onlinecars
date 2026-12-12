// Helpers de los campos de precio libres del sitio del tenant (catálogo y
// buscador del home): el input guarda solo dígitos y muestra separadores.

const MAX_DIGITS = 12;

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "").replace(/^0+/, "").slice(0, MAX_DIGITS);
}

export function formatAmount(digits: string): string {
  return digits ? Number(digits).toLocaleString("es-AR") : "";
}
