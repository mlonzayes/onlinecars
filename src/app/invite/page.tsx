import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getUserRoleLabel } from "@/lib/constants";
import Link from "next/link";

export default async function InvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  if (!token) {
    redirect("/");
  }

  const invite = await prisma.dealershipInvite.findUnique({
    where: { token },
    include: { dealership: true },
  });

  if (!invite) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Link inválido</CardTitle>
            <CardDescription>
              La invitación no existe o ya fue utilizada. Pedile un link nuevo a quien te invitó.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (invite.expiresAt < new Date()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Invitación expirada</CardTitle>
            <CardDescription>
              Este link venció el {invite.expiresAt.toLocaleDateString("es-AR")}. Pedile uno nuevo a quien te invitó.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const { userId } = await auth();

  // Si el usuario ya está logueado en Clerk, asociarlo automáticamente
  if (userId) {
    // Verificar si ya pertenece a la concesionaria
    const existing = await prisma.dealershipUser.findUnique({
      where: {
        clerkUserId_dealershipId: {
          clerkUserId: userId,
          dealershipId: invite.dealershipId,
        },
      },
    });

    if (!existing) {
      await prisma.$transaction([
        prisma.dealershipUser.create({
          data: {
            clerkUserId: userId,
            dealershipId: invite.dealershipId,
            role: invite.role,
          },
        }),
        prisma.dealershipInvite.delete({ where: { id: invite.id } }),
      ]);
    } else {
      // Si ya existe, solo borramos la invitación
      await prisma.dealershipInvite.delete({ where: { id: invite.id } });
    }

    redirect("/dashboard");
  }

  // Si no está logueado, mostrar botón para registrarse
  const signInUrl = process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL || "/sign-in";
  const signUpUrl = signInUrl.replace("sign-in", "sign-up");
  // Encodeado: sin esto el segundo "?" de /invite?token=... rompe el query y
  // Clerk recibe redirect_url=/invite SIN token → el invite se pierde.
  const inviteRedirect = encodeURIComponent(`/invite?token=${token}`);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="space-y-4 pb-6">
          <CardTitle className="text-2xl">{invite.dealership.name} te invitó a motorflow</CardTitle>
          <CardDescription className="text-base">
            Vas a entrar al panel con el rol{" "}
            <strong>{getUserRoleLabel(invite.role)}</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            className="w-full"
            size="lg"
            nativeButton={false}
            render={<Link href={`${signUpUrl}?redirect_url=${inviteRedirect}`} />}
          >
            Crear cuenta y aceptar
          </Button>
          <div className="text-sm text-muted-foreground">
            ¿Ya tenés cuenta?{" "}
            <Link 
              href={`${signInUrl}?redirect_url=${inviteRedirect}`}
              className="text-blue-600 hover:underline"
            >
              Iniciá sesión acá
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
