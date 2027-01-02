import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function NotFoundPage() {
  return (
    <Card className="max-w-xl">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-primary">404</p>
        <h1 className="text-3xl font-bold tracking-tight">
          Página no encontrada
        </h1>
        <p className="text-muted-foreground">
          La página que buscas no está disponible.
        </p>
      </div>
      <CardContent>
        <Button asChild>
          <Link to="/">
            <ArrowLeft aria-hidden="true" />
            Volver a Inicio
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
