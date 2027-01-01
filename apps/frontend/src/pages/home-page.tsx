import {
  CheckCircle2,
  CircleAlert,
  CircleDashed,
  RefreshCw,
  Server,
  Layers3,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useHealth } from "@/hooks/use-health";

const dateFormat = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "medium",
});

export function HomePage() {
  const health = useHealth();
  const checking = health.isFetching || health.isPending;
  const unavailable = health.isError;
  const lastCheck = Math.max(health.dataUpdatedAt, health.errorUpdatedAt);
  const status = checking
    ? "Verificando conexión"
    : unavailable
      ? "Backend no disponible"
      : "Backend conectado";
  const StatusIcon = checking
    ? CircleDashed
    : unavailable
      ? CircleAlert
      : CheckCircle2;

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          Bienvenido a RetailCore
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Tu espacio de gestión comercial está en construcción. Consulta el
          estado de la aplicación y su conexión con el backend.
        </p>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Card aria-labelledby="health-title">
          <CardHeader>
            <div className="mb-1 flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Server className="size-5" aria-hidden="true" />
            </div>
            <CardTitle id="health-title">Conexión con el backend</CardTitle>
            <CardDescription>
              Disponibilidad de la API HTTP de RetailCore.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-3 rounded-lg border border-border bg-background p-4">
              <div role="status" aria-live="polite" aria-atomic="true">
                <Badge
                  variant={
                    checking
                      ? "neutral"
                      : unavailable
                        ? "destructive"
                        : "success"
                  }
                  className="px-3 py-2 text-sm"
                >
                  <StatusIcon
                    aria-hidden="true"
                    className={`size-4 ${checking ? "motion-safe:animate-spin" : ""}`}
                  />
                  {status}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {checking
                  ? "Consultando el estado de la API…"
                  : unavailable
                    ? "No se pudo verificar el servicio. Puedes intentar conectarte nuevamente."
                    : "La API respondió correctamente a la última comprobación."}
              </p>
              {lastCheck > 0 && (
                <p className="text-xs text-muted-foreground">
                  Última comprobación:{" "}
                  <time dateTime={new Date(lastCheck).toISOString()}>
                    {dateFormat.format(lastCheck)}
                  </time>
                </p>
              )}
            </div>
            <Button
              onClick={() => void health.refetch()}
              disabled={checking}
              className="w-full sm:w-auto"
            >
              <RefreshCw
                aria-hidden="true"
                className={checking ? "motion-safe:animate-spin" : ""}
              />
              {checking
                ? "Actualizando conexión"
                : unavailable
                  ? "Reintentar conexión"
                  : "Actualizar conexión"}
            </Button>
          </CardContent>
        </Card>

        <Card aria-labelledby="development-title">
          <CardHeader>
            <div className="mb-1 flex size-11 items-center justify-center rounded-lg bg-muted text-foreground">
              <Layers3 className="size-5" aria-hidden="true" />
            </div>
            <CardTitle id="development-title">Estado del proyecto</CardTitle>
            <CardDescription>Base del proyecto · v0.1.0</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Badge variant="primary">En desarrollo</Badge>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>API Express inicializada</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>Interfaz React inicializada</span>
              </li>
              <li className="flex items-start gap-2 border-t border-border pt-3 text-muted-foreground">
                <CircleDashed
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  PostgreSQL, Prisma y módulos comerciales pendientes.
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
