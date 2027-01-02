# RetailCore — Guía de desarrollo para agentes

## Principios y alcance

- Priorizar simplicidad, mantenibilidad, robustez, seguridad y desarrollo incremental.
- Trabajar dentro del issue activo y sus criterios de aceptación. Inspeccionar el repositorio antes de realizar cambios y verificar la rama indicada por el propietario mediante comandos de solo lectura.
- Mantener cambios pequeños, enfocados y revisables. Respetar el código y las decisiones existentes. Incorporar dependencias y herramientas cuando aporten valor al alcance actual.
- Evitar capas, abstracciones, patrones, configuraciones y funcionalidades anticipadas que carezcan de una necesidad concreta. Favorecer un monolito modular y reutilizar soluciones existentes cuando sean adecuadas.
- Registrar las decisiones comerciales o técnicas pendientes en la documentación correspondiente. Antes de implementar una regla sin definir, resolverla con el propietario.

## Arquitectura

- Mantener un frontend React, una API REST Express y una base de datos PostgreSQL en un monorepo. Organizar el backend por módulos de negocio y utilizar TypeScript en modo estricto.
- Utilizar pnpm como único gestor de dependencias. Respetar la versión fijada en `packageManager`, la línea Node.js indicada en `engines` y la versión de referencia en `.nvmrc`. Mantener `pnpm-lock.yaml` versionado y verificar las instalaciones con `pnpm install --frozen-lockfile`.
- Reutilizar `tsconfig.base.json` y la configuración raíz de ESLint y Prettier. Definir las opciones específicas de compilación, JSX y resolución de módulos en cada aplicación cuando se inicialice.
- Concentrar las reglas de negocio y la autorización en el backend. Validar las entradas en las fronteras de la API y mantener contratos explícitos y documentados.
- Compartir transacciones entre módulos cuando una operación de negocio necesite consistencia integral. Utilizar las capacidades de la base relacional para preservar invariantes y relaciones.
- Mantener Prisma ORM 7, su configuración ESM y el adaptador PostgreSQL en el backend. Generar el cliente mediante `pnpm db:generate` y validar el esquema mediante `pnpm db:validate`. El cliente generado queda fuera de Git.
- Consultar [ARCHITECTURE.md](docs/ARCHITECTURE.md) antes de modificar las fronteras de los módulos o introducir componentes de infraestructura.

## Seguridad

- Aplicar autenticación segura y autorización efectiva del lado del servidor para cada operación y dato protegido, con permisos acordes a los roles `ADMIN` y `SELLER`.
- Almacenar contraseñas mediante Argon2id y gestionar secretos a través del entorno o mecanismos seguros. Evitar registrar contraseñas, tokens, secretos o datos personales innecesarios.
- Excluir costos, ganancias y demás información administrativa restringida de las respuestas destinadas a vendedores. Aplicar mínimo privilegio y controles de entrada, acceso y sesión.
- Nunca versionar secretos, credenciales ni información real de clientes. Utilizar datos sintéticos en ejemplos, pruebas y demostraciones.
- Mantener las credenciales reales en variables de entorno o archivos `.env` ignorados. Solicitar aprobación explícita antes de operaciones destructivas de base de datos y preservar los volúmenes y datos existentes.
- Auditar operaciones sensibles con identidad del actor, fecha, operación y motivo cuando corresponda. Proteger el acceso a registros y respaldos.

## Integridad de datos comerciales

- Utilizar aritmética decimal exacta para importes y productos por peso. Evitar los cálculos financieros con punto flotante binario y respetar las cantidades enteras de productos por unidad.
- Mantener precios y costos históricos, movimientos de inventario, ventas, pagos y cuentas corrientes trazables. Aplicar restricciones de base de datos y evitar el borrado destructivo de entidades referenciadas.
- Ejecutar operaciones comerciales relacionadas de forma atómica. Prevenir duplicados y contemplar concurrencia, reintentos y fallos parciales.
- Conservar los cierres de caja y los movimientos históricos. Aplicar anulaciones y correcciones autorizadas, trazables y coherentes con los saldos.
- Distinguir ventas, cobros, efectivo y resultados económicos. Almacenar fechas de forma consistente y presentar los horarios según la zona configurada del comercio.
- Respetar las invariantes y decisiones pendientes de [BUSINESS_RULES.md](docs/BUSINESS_RULES.md).
- Versionar y revisar las migraciones Prisma antes de aplicarlas. Preservar la integridad histórica y transaccional ante cambios de esquema, con respaldos y recuperación planificados cuando exista riesgo de pérdida de datos.

## Pruebas y documentación

- Incorporar pruebas unitarias de reglas de negocio, pruebas de integración de API y base de datos, y pruebas E2E de flujos críticos conforme avance la implementación.
- Cubrir permisos, precisión decimal, concurrencia, atomicidad, reintentos, anulaciones y conciliación de saldos en las funcionalidades que los involucren.
- Ejecutar las verificaciones disponibles y relevantes al issue (formato, lint, tipos, pruebas, compilación y `git diff --check` según corresponda). Informar los resultados y cualquier verificación pendiente.
- Las verificaciones disponibles en la base del monorepo son `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm format:check`, `pnpm exec tsc --version` y `git diff --check`. `pnpm format` permite aplicar el formato de los archivos soportados dentro del alcance del issue.
- Para cambios del backend, ejecutar además `pnpm typecheck:backend`, `pnpm test:backend` y `pnpm build:backend`. Mantener la aplicación Express independiente del inicio del servidor para que las pruebas de API puedan utilizar la fábrica sin escuchar en un puerto fijo.
- Para cambios del frontend, ejecutar `pnpm typecheck:frontend`, `pnpm test:frontend` y `pnpm build:frontend`. Validar las respuestas de la API con Zod, conservar los componentes accesibles y utilizar clientes TanStack Query aislados en las pruebas. Mantener las variables `VITE_` libres de secretos.
- Ejecutar `pnpm test:backend:integration` únicamente con `TEST_DATABASE_URL` explícita, validando host, puerto, base y rol locales y su identidad real. Las pruebas deben usar `retailcore_test` y estructuras temporales o desechables. Prohibido ejecutar pruebas contra bases de desarrollo o producción.
- Mantener documentación técnica concisa y práctica en español. Usar inglés para nombres de archivos, identificadores de código, ramas, issues y commits.
- Actualizar los requisitos, las reglas, la arquitectura y el plan cuando cambien decisiones aprobadas. Documentar comandos, contratos o configuraciones cuando existan.

## Flujo de trabajo y restricciones de Git

El propietario crea el issue, lo vincula a GitHub Projects, crea y selecciona la rama, abre VS Code y proporciona el alcance a Codex. Luego revisa los cambios y las pruebas, ejecuta `git add`, `git commit` y `git push`, crea el Pull Request, revisa CI, realiza el merge y actualiza localmente `main`.

Codex tiene permitido inspeccionar Git mediante comandos de solo lectura (`git status`, `git diff`, `git log`, `git branch --show-current`, entre otros). Las siguientes acciones están reservadas al propietario:

- Crear issues o ramas de Git, cambiar de rama o modificar repositorios externos.
- Ejecutar `git add`, `git commit`, `git push` o merges.
- Crear Pull Requests o realizar su integración.
- Crear servicios o cuentas externas.

Al terminar cada issue, entregar un informe con archivos modificados, verificaciones, decisiones pendientes y desviaciones, y aguardar la revisión humana antes de comenzar otro issue.
