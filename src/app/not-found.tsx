import Link from "next/link";

// Server Component: HTML estático, cero hidratación. Clases Tailwind directas
// porque buttonVariants() vive en un módulo "use client".
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <p className="mb-2 font-mono text-sm text-muted-foreground">404</p>
      <h1 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        No encontramos esta página
      </h1>
      <p className="mb-8 max-w-md text-muted-foreground">
        Revisá la dirección o volvé al inicio.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
