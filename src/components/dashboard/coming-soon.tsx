import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface ComingSoonProps {
  icon: LucideIcon;
  title: string;
  /** Una oración: qué va a hacer el módulo. Sin fechas ni partners con nombre. */
  description: string;
  children?: ReactNode;
}

export function ComingSoon({ icon: Icon, title, description, children }: ComingSoonProps) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{title}</h1>

      <Card>
        <CardContent className="flex items-start gap-4 py-6">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
          <div className="space-y-1">
            <p className="text-sm font-medium">Todavía no está disponible</p>
            <p className="text-sm text-muted-foreground">{description}</p>
            {children}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
