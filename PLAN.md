# Plan de desarrollo

## Estado actual

RetailCore está en la fase `v0.1.0` (Project Foundation). Los hitos siguientes son objetivos propuestos, sujetos a revisión del propietario.

- Issue #1, `Define product foundation and technical architecture`: completado e integrado mediante el PR #2 (`e5c04a9`).
- Issue #3, `Initialize monorepo and development tooling`: completado e integrado mediante el PR #4 (`c635fb6`).
- Issue #5, `Initialize Express backend`: completado e integrado mediante el PR #6 (`b1a3803`).
- Issue #7, `Initialize React frontend`: completado e integrado mediante el PR #8 (`240b4d7`).
- Issue #9, `Configure PostgreSQL and Prisma development environment`: base de persistencia PostgreSQL y Prisma implementada, pendiente de revisión del propietario.
- Próximo issue propuesto: `Configure Docker Compose development environment`, incluyendo la containerización de las aplicaciones. Después se prevé GitHub Actions CI para completar la base del proyecto.

## Roadmap del MVP

| Versión e hito | Alcance incremental | Criterios de aceptación del hito |
| --- | --- | --- |
| `v0.1.0` - Project Foundation | Definición del producto, reglas, arquitectura, plan, base del monorepo, aplicaciones, persistencia y CI en issues sucesivos. | Los seis documentos iniciales están completos y validados. Existe una base mínima reproducible con frontend, backend y PostgreSQL con Prisma, un entorno de desarrollo con Docker Compose y verificaciones de código mediante GitHub Actions. |
| `v0.2.0` - Authentication and Authorization | Configuración del comercio, usuarios, sesiones y roles. | Un administrador y varios vendedores pueden autenticarse con credenciales individuales. Las operaciones y datos protegidos se controlan en el backend, con pruebas de permisos y manejo de sesión. |
| `v0.3.0` - Products and Inventory | Catálogo, categorías, precios, costos, stock por unidad y peso, movimientos y alertas. | Se pueden administrar y buscar productos, mantener el historial de precios y costos, consultar existencias y registrar ajustes, pérdidas y mermas conforme a la política de inventario aprobada. |
| `v0.4.0` - Purchases and Suppliers | Proveedores, compras e integración de stock y costos. | Las compras registradas actualizan stock y costos en una transacción, conservan el historial y aplican la estrategia de valoración aprobada. Se prueban fallos parciales y reintentos. |
| `v0.5.0` - Sales and Cash Registers | POS, descuentos autorizados, pagos inmediatos combinados, cajas, turnos, apertura y cierre no ciego, anulaciones y movimientos de efectivo. | Las ventas por unidad y peso se confirman de forma atómica con los pagos y el stock. Los movimientos de efectivo están vinculados a su origen. Se calculan saldos y diferencias de turno, se conserva el historial y se controlan reintentos y permisos. |
| `v0.6.0` - Customers and Credit Accounts | Clientes, habilitación de crédito, pagos de ventas combinados con cuenta corriente y cobros de deuda. | Los clientes habilitados pueden comprar total o parcialmente a crédito. Los abonos parciales y totales modifican el saldo de forma consistente, conservan los movimientos e impactan caja cuando corresponda sin duplicar ventas. |
| `v0.7.0` - Expenses, Reports and Analytics | Gastos y reportes comerciales y económicos. | Los gastos quedan clasificados y vinculados a caja cuando corresponda. Los reportes admiten inicio y fin con fecha y hora, incluso en turnos abiertos, y calculan ventas, rotación, costos, márgenes, resultado estimado, diferencias de caja y deudas con los permisos correctos. |
| `v0.8.0` - PWA and Tickets | Experiencia responsive y táctil, accesibilidad, instalación PWA y tickets internos. | Los flujos principales funcionan en los dispositivos objetivo, la PWA se instala donde es compatible, se maneja la conectividad según el alcance aprobado y se emiten tickets a partir de ventas confirmadas en el hardware definido. |
| `v0.9.0` - Production Readiness | Despliegue, seguridad, disponibilidad, observabilidad, pruebas y respaldos. | La estrategia de producción está aprobada, se prueba la restauración de datos, funcionan los registros de errores y auditoría y se ejecutan comprobaciones de seguridad y pruebas de flujos críticos. Los requisitos fiscales y de operación del comercio están resueltos para el alcance real. |
| `v1.0.0` - First Stable Release | Integración, validación operativa y entrega de la primera versión estable. | Los requisitos del MVP están cubiertos y validados en los flujos de trabajo reales, con permisos, pruebas y operación documentada. El propietario aprueba la preparación para el uso previsto. |

La experiencia de usuario, seguridad, pruebas y documentación se trabajan desde las primeras etapas. Los hitos de PWA y preparación para producción consolidan actividades iniciadas previamente.

## Secuencia propuesta de issues

Los títulos se expresan en inglés. La numeración de los issues pendientes y su tamaño se decidirán al crearlos manualmente, según sus dependencias y criterios de aceptación.

| Hito | Issues propuestos en orden de ejecución |
| --- | --- |
| `v0.1.0` | `Define product foundation and technical architecture` (Issue #1) → `Initialize monorepo and development tooling` (Issue #3) → `Initialize Express backend` (Issue #5) → `Initialize React frontend` (Issue #7) → `Configure PostgreSQL and Prisma development environment` (Issue #9) → `Configure Docker Compose development environment` → `Configure GitHub Actions CI` |
| `v0.2.0` | `Implement business configuration and user model` → `Implement authentication and session management` → `Implement role-based authorization` |
| `v0.3.0` | `Implement categories and product catalog` → `Implement price and cost history` → `Implement inventory movements and stock alerts` |
| `v0.4.0` | `Implement supplier management` → `Implement purchase registration and inventory valuation` |
| `v0.5.0` | `Implement cash registers and shifts` → `Implement sales and immediate payment processing` → `Implement POS interface and authorized discounts` → `Implement sales reversals and cash reconciliation` |
| `v0.6.0` | `Implement customer management and credit accounts` → `Integrate credit sales and mixed payments` → `Implement debt collections and credit account history` |
| `v0.7.0` | `Implement expense management` → `Implement sales and inventory reports` → `Implement profitability and financial reports` |
| `v0.8.0` | `Implement internal sales tickets` → `Optimize responsive and accessible POS` → `Implement PWA installation and connectivity handling` |
| `v0.9.0` | `Configure production deployment and CI security checks` → `Implement backup and recovery procedures` → `Validate operational security and critical workflows` |
| `v1.0.0` | `Validate MVP against product requirements` → `Prepare first stable release` |

El soporte de cuenta corriente amplía la integración de ventas y pagos de `v0.5.0` en `v0.6.0`. Las políticas pendientes de cada dominio deberán resolverse antes de implementar las operaciones que dependan de ellas.

## Criterios de aceptación del Issue #1

- Contar con `README.md`, `AGENTS.md`, `PLAN.md`, `docs/REQUIREMENTS.md`, `docs/BUSINESS_RULES.md` y `docs/ARCHITECTURE.md` en Markdown en español, con vínculos coherentes entre ellos.
- Definir requisitos funcionales y no funcionales, roles, MVP, reglas de negocio y decisiones pendientes.
- Documentar el monolito modular, sus módulos y modelo conceptual, el stack propuesto y las alternativas de despliegue.
- Establecer hitos incrementales, criterios de aceptación y una secuencia inicial de issues.
- Limitar los cambios a los seis archivos de documentación, sin código de aplicación, dependencias, configuración de infraestructura ni recursos externos.
- Verificar la rama activa, revisar el estado y ejecutar `git diff --check` antes de entregar el informe de revisión.

## Decisiones pendientes

| Tema | Decisión necesaria | Resolver antes de |
| --- | --- | --- |
| Sesiones de autenticación | Estrategia de sesión, expiración, revocación y protección. | `v0.2.0` autenticación |
| Valoración de inventario | Confirmar o sustituir el promedio ponderado propuesto y su aplicación a costos históricos, ajustes y devoluciones. | `v0.3.0` diseño de inventario y costos |
| Stock negativo | Política y autorizaciones para existencias insuficientes. | `v0.3.0` movimientos |
| Precisión y redondeo | Moneda, escalas, tratamiento de mitades, cantidades por peso, descuentos y reparto de diferencias. | `v0.3.0` productos y precios |
| Permisos operativos | Matriz detallada para compras, ajustes, reportes, cobros, anulaciones, apertura, cierre, ingresos, egresos y retiros. | Diseño de cada módulo afectado |
| Cajas y pagos | Concurrencia de turnos, tratamiento de cierres y anulaciones, devoluciones, vuelto, clasificación de medios y canales y referencias de pago. | `v0.5.0` operaciones de caja y ventas |
| Crédito | Habilitación y límites, imputación de abonos y tratamiento de excedentes. | `v0.6.0` cuentas corrientes |
| Criterios de reportes | Reconocimiento de ingresos y gastos, impuestos, comisiones y tratamiento temporal de correcciones. | `v0.7.0` reportes |
| Internet y PWA | Conectividad para operar, manejo de interrupciones y alcance del almacenamiento local. | Diseño de los flujos POS y consolidación en `v0.8.0` |
| Tickets | Formato y hardware de impresión. | `v0.8.0` tickets |
| Facturación fiscal | Obligaciones y alcance aplicable al comercio, incluyendo su impacto en ventas y tickets internos. | Antes del diseño de los flujos afectados y la puesta en producción |
| Producción | Instalación local o cloud, costos, disponibilidad, recuperación, copias externas y restauración. | `v0.9.0` despliegue |
| Licencia | Licenciamiento comercial de RetailCore y revisión de condiciones de distribución. | Antes de distribución pública o comercial |

Las decisiones pendientes se pueden tomar a medida que se acerquen los respectivos issues y se registrarán en los documentos afectados.

## Evolución posterior al MVP

El alcance futuro se mantiene en [REQUIREMENTS.md](docs/REQUIREMENTS.md#alcance-futuro). Incluye escenarios multi-tenant y multisucursal, sincronización offline distribuida, aplicaciones nativas, verificaciones de pagos e integraciones fiscales automáticas, manufactura avanzada, inteligencia artificial, pronósticos, fidelización e integraciones avanzadas. Se evaluarán después de estabilizar el MVP según necesidades reales.

## Referencias

- [Requisitos del producto](docs/REQUIREMENTS.md)
- [Reglas de negocio](docs/BUSINESS_RULES.md)
- [Arquitectura técnica](docs/ARCHITECTURE.md)
- [Flujo de trabajo y restricciones](AGENTS.md)
