// Recuerda la última URL del catálogo (con filtros y página) para que
// "Volver al catálogo" de la ficha devuelva al visitante a donde estaba.
// sessionStorage: dura la pestaña y no comparte estado entre visitantes.

function storageKey(catalogPath: string): string {
  return `tenant-catalog-return:${catalogPath}`;
}

export function saveCatalogReturnUrl(catalogPath: string, search: string): void {
  try {
    sessionStorage.setItem(storageKey(catalogPath), `${catalogPath}${search ? `?${search}` : ""}`);
  } catch {
    // Modo privado / storage lleno: el link cae al catálogo sin filtros.
  }
}

export function readCatalogReturnUrl(catalogPath: string): string | null {
  try {
    const url = sessionStorage.getItem(storageKey(catalogPath));
    // Solo URLs del mismo catálogo: nunca un destino arbitrario.
    return url && (url === catalogPath || url.startsWith(`${catalogPath}?`)) ? url : null;
  } catch {
    return null;
  }
}
