# RetailCore

RetailCore es un sistema de gestión comercial y punto de venta (POS) para pequeños y medianos comercios. Está pensado para operar inicialmente en un comercio real, servir como proyecto profesional de portfolio y permitir una futura evolución comercial.

## Objetivos

- Agilizar la atención en caja y reducir errores durante las ventas.
- Centralizar el inventario, las compras, los gastos y las cuentas corrientes.
- Obtener información confiable sobre la actividad comercial, los costos y la rentabilidad.
- Mantener una aplicación genérica, configurable, segura y de bajo costo operativo.

## Comercios destinatarios

Kioscos, minimercados, almacenes, pollerías, carnicerías, fiambrerías y otros comercios minoristas que vendan productos por unidad o peso.

## Funcionalidades previstas para el MVP

- Configuración del comercio, usuarios y permisos de administrador y vendedor.
- Catálogo de productos, categorías, historial de precios y costos e inventario.
- Compras de mercadería y gestión de proveedores.
- POS con ventas por unidad o peso, pagos combinados y tickets internos.
- Cajas, turnos, movimientos de efectivo, apertura y cierre.
- Clientes, ventas a crédito, cuentas corrientes y cobros de deuda.
- Gastos, reportes y análisis de ventas y rentabilidad.
- Interfaz responsive, orientada a pantallas táctiles e instalable como PWA en dispositivos compatibles.

La primera versión se orienta a un comercio y una caja física, con capacidad de incorporar más cajas.

## Tecnologías previstas

| Área | Tecnologías |
| --- | --- |
| Lenguaje | TypeScript en modo estricto |
| Frontend | React, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, React Hook Form, Zod, Recharts, PWA |
| Backend | Node.js 26 LTS, Express 5, API REST, Zod, OpenAPI/Swagger, Pino, Argon2id |
| Datos | PostgreSQL, Prisma ORM, migraciones y transacciones ACID |
| Desarrollo | Monorepo con pnpm Workspaces, ESLint, Prettier |
| Pruebas | Vitest, Supertest, Playwright |
| Infraestructura y DevSecOps | Docker, Docker Compose, GitHub Actions, GitHub Projects, Dependabot, Trivy, GitHub Container Registry |

Las herramientas se incorporarán progresivamente según las necesidades de cada etapa.

## Arquitectura

Monolito modular en un monorepo, con una aplicación frontend, una API backend REST y una base PostgreSQL. El backend concentra la lógica de negocio, los permisos y las operaciones transaccionales. Los módulos se organizan por dominio comercial.

## Estado del proyecto

Fase `v0.1.0` (Project Foundation). El Issue #1 estableció el alcance, las reglas y la arquitectura inicial. El Issue #3 incorpora la configuración raíz del monorepo y las herramientas compartidas de desarrollo. La inicialización de las aplicaciones y la base de datos se realizará en issues posteriores.

## Desarrollo local

Requisitos de entorno:

- Node.js 26 LTS, a partir de `26.15.1` y dentro de la línea 26.x. La versión de referencia `26.15.1` está registrada en `.nvmrc`.
- pnpm `12.31.0`, fijado en `package.json` mediante `packageManager`.

La configuración está orientada a Windows y Linux. Se puede seleccionar Node.js mediante el gestor de versiones disponible en el entorno o utilizar el instalador correspondiente. nvm es opcional.

Desde la raíz del repositorio, comprobar las versiones e instalar las dependencias de desarrollo de forma reproducible:

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
```

### Comandos disponibles

| Comando | Función |
| --- | --- |
| `pnpm lint` | Ejecuta ESLint sobre los archivos JavaScript, TypeScript y TSX del proyecto, incluida la configuración de ESLint. |
| `pnpm format` | Formatea los archivos soportados por Prettier, incluidas las configuraciones JSON, YAML y JavaScript actuales. |
| `pnpm format:check` | Comprueba el formato de esos archivos sin reescribirlos. |
| `pnpm exec tsc --version` | Consulta la versión local de TypeScript. |

Los comandos de formato se aplicarán también a los archivos compatibles de las futuras aplicaciones. Las exclusiones en `.prettierignore` preservan la documentación inicial, los artefactos generados y `pnpm-lock.yaml`. `.editorconfig` establece las convenciones de edición, incluidos UTF-8 y saltos de línea LF. `.gitattributes` fija LF también en los checkouts de Git para mantener el formato entre Windows y Linux.

## Documentación

- [Requisitos del producto](docs/REQUIREMENTS.md)
- [Reglas de negocio](docs/BUSINESS_RULES.md)
- [Arquitectura técnica](docs/ARCHITECTURE.md)
- [Plan de desarrollo](PLAN.md)
- [Guía de trabajo para agentes](AGENTS.md)
