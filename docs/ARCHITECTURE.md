# Arquitectura técnica

## Diseño general

RetailCore utilizará un monolito modular en un monorepo con una aplicación frontend, una API backend y una base PostgreSQL. Este diseño permite desarrollar y desplegar una solución simple, con módulos organizados por responsabilidades comerciales y transacciones relacionales compartidas.

```mermaid
flowchart LR
    devices[Navegadores y dispositivos táctiles] --> frontend[Frontend React / PWA]
    frontend -->|HTTPS / JSON - API REST| api
    subgraph backend[Backend Node.js / Express]
        api[API REST] --> security[Autenticación y autorización]
        security --> modules[Módulos de negocio]
        modules --> persistence[Prisma ORM]
        modules --> audit[Auditoría y registro de errores]
    end
    persistence --> database[(PostgreSQL)]
```

### Estructura conceptual del repositorio

```text
retail-core/
  apps/
    frontend/
    backend/
  docs/
  tests/
  scripts/
  .github/
    workflows/
  README.md
  AGENTS.md
  PLAN.md
```

Esta estructura describe la organización prevista. Las carpetas de aplicación, pruebas, scripts y automatización se crearán cuando sus respectivos issues tengan trabajo concreto.

## Decisiones tecnológicas

| Área | Decisión y motivo |
| --- | --- |
| Lenguaje | TypeScript estricto en frontend y backend para contratos claros y detección temprana de errores. |
| Frontend | React y Vite para desarrollo de una SPA. Tailwind CSS y shadcn/ui para componentes y estilos reutilizables. React Router para rutas. |
| Datos y formularios | TanStack Query para consultar y sincronizar datos del servidor. React Hook Form y Zod para formularios y validación. Recharts para visualizaciones de reportes. |
| PWA | Instalación y experiencia adaptada a dispositivos compatibles. La conservación de recursos y el comportamiento durante interrupciones se diseñarán según los requisitos de conectividad. |
| Backend | Node.js LTS y Express 5 para una API REST modular. Zod para validación de entradas y contratos, OpenAPI/Swagger para documentar la API, Pino para logs estructurados y Argon2id para contraseñas. |
| Persistencia | PostgreSQL 18 por sus transacciones ACID, tipos decimales exactos, restricciones y consultas relacionales. Prisma ORM 7 con adaptador PostgreSQL para acceso tipado y migraciones versionadas. |
| Desarrollo | pnpm Workspaces para gestionar el monorepo. ESLint y Prettier para convenciones y formato. |
| Pruebas | Vitest para lógica de negocio, Supertest para API y Playwright para flujos E2E. |
| DevSecOps | Docker y Docker Compose para reproducibilidad, GitHub Actions para CI, GitHub Projects para seguimiento, Dependabot y Trivy para revisión de dependencias e imágenes, y GitHub Container Registry para distribuir imágenes cuando se necesite. |

La incorporación de herramientas y la elección de versiones compatibles serán progresivas. Se considerará Caddy o Nginx como proxy inverso cuando el despliegue lo justifique.

### Persistencia local implementada

El backend utiliza Prisma 7 (`prisma7.config.ts`) con cliente ESM generado y un pool PostgreSQL de hasta cinco conexiones por proceso. Un servicio PostgreSQL 18 de Docker Compose escucha únicamente en loopback y almacena los datos en un volumen nombrado. Se crean las bases `retailcore_dev` y `retailcore_test` con roles propietarios no superusuarios y acceso separado. Las migraciones de desarrollo pueden crear una base sombra mediante el rol local de desarrollo. La generación del cliente y las pruebas unitarias son independientes de PostgreSQL.

La API conserva `/api/v1/health` como liveness y expone `/api/v1/ready` para comprobar mediante una consulta `SELECT 1` la conexión presente. Los tiempos de adquisición y consulta están acotados y el servidor libera las conexiones al detenerse. La disponibilidad de la base es independiente de su estado de migraciones. El esquema aún carece de modelos comerciales.

## Módulos de negocio

| Módulo | Responsabilidad |
| --- | --- |
| `auth` | Autenticación, gestión de sesión y controles de acceso. |
| `users` | Usuarios, roles y estado de sus credenciales. |
| `business` | Identidad, configuración y zona horaria del comercio. |
| `categories` | Categorías del catálogo. |
| `products` | Productos, unidades de medida, precios e historial de precios y costos. |
| `inventory` | Existencias, stock mínimo y movimientos de inventario. |
| `purchases` | Compras de mercadería, detalles e incorporación de stock y costos. |
| `suppliers` | Datos y gestión de proveedores. |
| `sales` | Ventas, detalles, descuentos, anulaciones y coordinación de su registro. |
| `payments` | Importes pagados, medios, canales, referencias y devoluciones. |
| `cash` | Cajas físicas, turnos, movimientos de efectivo, apertura y cierre. |
| `customers` | Clientes, estado y habilitación para comprar a crédito. |
| `customer-accounts` | Cuentas corrientes, cargos, abonos, saldo y cobros de deuda. |
| `expenses` | Gastos operativos, clasificación y referencia a movimientos de caja. |
| `reports` | Consultas y agregaciones sobre ventas, inventario, cuentas, gastos y resultados. |

Cada módulo expondrá las operaciones necesarias a otros módulos mediante contratos claros dentro del proceso backend. La autorización, validación, auditoría y persistencia se resolverán de forma consistente según las necesidades reales. El módulo `sales` coordinará una confirmación con `inventory`, `payments`, `cash` y `customer-accounts` cuando corresponda. `purchases` coordinará con `inventory` y `products`.

## Modelo conceptual de datos

| Conceptos | Relaciones y responsabilidad histórica |
| --- | --- |
| Comercio, Usuario, Caja, Turno | El comercio tiene usuarios y cajas. Cada caja tiene múltiples turnos a lo largo del tiempo. El turno conserva responsables, apertura, cierre y diferencias de efectivo. |
| Categoría, Producto, Historial de precio y costo | Una categoría agrupa productos. Un producto posee una unidad de medida e historial de cambios de precio y costo. |
| Existencia, Movimiento de inventario | Cada producto tiene existencias controladas y múltiples movimientos con referencias a su origen, como una compra, venta o ajuste. |
| Proveedor, Compra, Detalle de compra | Un proveedor puede tener varias compras. Cada compra contiene uno o más detalles de producto, cantidad y costo. |
| Venta, Detalle de venta | Una venta referencia usuario, turno y caja, y opcionalmente cliente. Cada detalle referencia producto y guarda cantidades, precios, costos y descuentos históricos. |
| Pago, Medio de pago | Una venta puede tener varios pagos. Un cobro de cuenta corriente también puede tener uno o varios pagos. Cada pago identifica su origen, medio y canal o proveedor cuando corresponda. |
| Movimiento de efectivo | Pertenece a un turno. Puede originarse en un pago en efectivo, gasto, retiro, ingreso o corrección autorizada y conserva el vínculo con su origen. |
| Cliente, Cuenta corriente, Movimiento de cuenta | Cada cliente habilitado para crédito cuenta con una cuenta individual. Sus movimientos representan cargos por ventas, abonos por cobros y correcciones. |
| Gasto, Categoría de gasto | Los gastos se clasifican y pueden asociarse a movimientos en efectivo cuando corresponda. |
| Evento de auditoría | Identifica al actor, instante, acción y entidad afectada. Registra las referencias y los datos necesarios para reconstruir operaciones sensibles. |

Los reportes se obtienen de los registros operativos e históricos, usando las relaciones de este modelo. Las entidades, relaciones y restricciones específicas se detallarán al diseñar cada módulo y sus migraciones.

## Integridad transaccional y concurrencia

- Utilizar tipos decimales exactos en PostgreSQL, cálculos decimales en el backend y representaciones que preserven la precisión al serializar los importes. Validar la escala y el tipo de cantidad según las reglas comerciales.
- Confirmar ventas, compras, cobros, anulaciones y demás operaciones con efectos relacionados en transacciones ACID. Si una parte falla, revertir todos sus efectos de base de datos.
- Diseñar operaciones idempotentes para las confirmaciones y cobros, con identificadores de operación y restricciones de unicidad que permitan reconocer reintentos de la misma solicitud. Validar también que un origen no produzca movimientos duplicados.
- Definir estrategias de concurrencia para stock, saldos y apertura/cierre de turnos mediante transacciones, bloqueos o actualizaciones condicionadas según el caso, verificando las invariantes durante la escritura. Probar reintentos y solicitudes simultáneas.
- Proteger las relaciones mediante claves, restricciones e índices acordes a las consultas reales. Preservar el historial ante bajas y correcciones.
- Mantener la impresión de tickets y otras acciones externas fuera de las transacciones de base de datos, partiendo de registros confirmados para permitir reintentos seguros.
- Guardar instantes en UTC y convertirlos a la zona horaria configurada para visualización y límites temporales de reportes.

Las reglas específicas de cálculo, movimientos y correcciones se detallan en [BUSINESS_RULES.md](BUSINESS_RULES.md).

## Seguridad y calidad

- Aplicar autenticación con credenciales individuales, hashing Argon2id y autorización por rol y permiso efectivo en cada acceso a recursos. Excluir los campos administrativos de las respuestas destinadas a `SELLER`.
- Validar entradas con Zod, controlar intentos de acceso y utilizar conexiones seguras mediante HTTPS en despliegues. Diseñar expiración, revocación y protección de sesión según la estrategia de autenticación seleccionada.
- Mantener secretos y credenciales fuera del repositorio, con privilegios limitados en la base de datos y configuraciones por entorno. Evitar información de clientes y credenciales en logs o demostraciones.
- Registrar errores mediante Pino y auditar cambios sensibles, con acceso restringido. Diseñar la política de copias, retención y recuperación antes de producción.
- Incorporar pruebas unitarias de invariantes, de integración con una base PostgreSQL de prueba y E2E para los flujos de operación, permisos, precisión y concurrencia. Integrar verificaciones de código y dependencias en CI de forma incremental.
- Diseñar el frontend para interacción táctil, navegación por teclado, accesibilidad y respuesta rápida, validando los contratos del backend sin delegar decisiones de seguridad al cliente.

## Alternativas de despliegue

| Entorno | Alternativas y criterios |
| --- | --- |
| Desarrollo | Ejecutar las aplicaciones y PostgreSQL localmente. Docker Compose permitirá levantar los componentes necesarios de manera reproducible cuando se configure. |
| Portfolio | Evaluar Cloudflare para alojar el frontend, Render para el backend y Neon para PostgreSQL. Utilizar datos de demostración exclusivamente sintéticos y configuraciones de entorno independientes. |
| Producción local | Evaluar instalación en un equipo del comercio o servidor en su red, acceso desde terminales, mantenimiento, protección física, continuidad eléctrica y respaldo externo. |
| Producción cloud | Evaluar servicios administrados o infraestructura propia en la nube, conexión estable, disponibilidad, recuperación, latencia y costos recurrentes. |

La decisión de producción priorizará la disponibilidad y la durabilidad de los datos. En cualquiera de las alternativas se requieren respaldos externos, protección de las copias y restauración probada. La operación comercial debe contemplar la disponibilidad efectiva del servicio sin depender de garantías de planes de hosting gratuitos. Los proveedores son propuestas revisables.

## Decisiones de arquitectura pendientes

- Estrategia de sesión (cookie o token, duración, revocación y protección asociada), sujeta a los flujos de autenticación.
- Precisión decimal y escalas de persistencia según la política monetaria y de peso, y mecanismos concretos de idempotencia y concurrencia por operación.
- Requisitos de conectividad a Internet, comportamiento ante interrupciones y alcance del almacenamiento local de la PWA.
- Despliegue de producción local o cloud, proxy inverso si corresponde, objetivos de recuperación y política de backups.
- Hardware e integración para impresión de tickets y restricciones de facturación fiscal.
- Licencia comercial y consecuencias para distribución y uso de dependencias.
