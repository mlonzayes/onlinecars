"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import type { Dealership } from "@prisma/client";
import { getPlanFeatures, getPlanLabel } from "@/lib/plan-features";
import { SITE_WHATSAPP } from "@/lib/seo";

interface SubscriptionTabProps {
  dealership: Dealership;
}

const SUPPORT_WHATSAPP = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? SITE_WHATSAPP;

export function SubscriptionTab({ dealership }: SubscriptionTabProps) {
  const planLabel = getPlanLabel(dealership.plan);
  const features = getPlanFeatures(dealership.plan);
  const message = `¡Hola! Quiero cambiar el plan de mi concesionario (${dealership.name}).`;

  return (
    <div className="space-y-6">
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">Plan {planLabel}</CardTitle>
          <CardDescription>Lo que incluye tu plan hoy.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-sm text-foreground/80">
                <Check className="h-4 w-4 text-muted-foreground" />
                {feature}
              </li>
            ))}
          </ul>
        </CardContent>
        <CardFooter className="bg-muted/30 border-t pt-6">
          <div className="flex w-full items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Para cambiar de plan, escribinos por WhatsApp.
            </p>
            <Button
              nativeButton={false}
              render={
                <a
                  href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(message)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              Hablar con soporte
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
