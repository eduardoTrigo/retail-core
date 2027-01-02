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
| Datos | PostgreSQL 18.7, Prisma ORM 7.10.1, adaptador PostgreSQL, migraciones y transacciones ACID |
| Desarrollo | Monorepo con pnpm Workspaces, ESLint, Prettier |
| Pruebas | Vitest, Supertest, Playwright |
| Infraestructura y DevSecOps | Docker, Docker Compose, GitHub Actions, GitHub Projects, Dependabot, Trivy, GitHub Container Registry |

Las herramientas se incorporarán progresivamente según las necesidades de cada etapa.

## Arquitectura

Monolito modular en un monorepo, con una aplicación frontend, una API backend REST y una base PostgreSQL. El backend concentra la lógica de negocio, los permisos y las operaciones transaccionales. Los módulos se organizan por dominio comercial.

## Estado del proyecto

Fase `v0.1.0` (Project Foundation). Los issues #1 y #3 establecieron la documentación y el monorepo. Los issues #5 y #7 incorporaron el backend Express y la interfaz React. El Issue #9 incorpora PostgreSQL local, Prisma ORM, generación de cliente, disponibilidad de base de datos y pruebas de integración aisladas. Su revisión humana está pendiente. La containerización de las aplicaciones corresponde al siguiente issue propuesto.

## Desarrollo local

Requisitos de entorno:

- Node.js 26 LTS, a partir de `26.15.1` y dentro de la línea 26.x. La versión de referencia `26.15.1` está registrada en `.nvmrc`.
- pnpm `12.31.0`, fijado en `package.json` mediante `packageManager`.
- Docker Engine (o Docker Desktop) y Docker Compose v2 para ejecutar PostgreSQL localmente. Docker se utiliza actualmente solo para el servicio PostgreSQL.

La configuración está orientada a Windows y Linux. Se puede seleccionar Node.js mediante el gestor de versiones disponible en el entorno o utilizar el instalador correspondiente. nvm es opcional.

Desde la raíz del repositorio, comprobar las versiones e instalar las dependencias de forma reproducible:

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
```

El workspace autoriza específicamente los scripts de `esbuild@0.28.2` (validación del binario de tsx), `prisma@7.10.1` (comprobación del runtime) y `@prisma/engines@7.10.1` (descarga del motor de migraciones). Las demás dependencias siguen sujetas a las políticas de seguridad de pnpm.

### Comandos disponibles

| Comando | Función |
| --- | --- |
| `pnpm lint` | Ejecuta ESLint sobre los archivos JavaScript, TypeScript y TSX del proyecto, incluida la configuración de ESLint. |
| `pnpm format` | Formatea los archivos soportados por Prettier, incluidas las configuraciones JSON, YAML y JavaScript actuales. |
| `pnpm format:check` | Comprueba el formato de esos archivos sin reescribirlos. |
| `pnpm exec tsc --version` | Consulta la versión local de TypeScript. |
| `pnpm dev:backend` | Ejecuta el servidor TypeScript en modo watch. |
| `pnpm build:backend` | Compila el backend de producción en `apps/backend/dist`. |
| `pnpm start:backend` | Ejecuta el servidor JavaScript compilado. |
| `pnpm typecheck:backend` | Comprueba los tipos del código y las pruebas sin emitir archivos. |
| `pnpm test:backend` | Ejecuta las pruebas de Vitest y Supertest una vez. |
| `pnpm dev:frontend` | Ejecuta Vite en modo desarrollo. |
| `pnpm build:frontend` | Valida TypeScript y genera los assets de producción en `apps/frontend/dist`. |
| `pnpm preview:frontend` | Sirve localmente el frontend compilado. |
| `pnpm typecheck:frontend` | Comprueba los tipos del código, las pruebas y la configuración de Vite. |
| `pnpm test:frontend` | Ejecuta las pruebas de Vitest y React Testing Library. |
| `pnpm db:up` | Inicia PostgreSQL y espera a que esté saludable. |
| `pnpm db:down` | Detiene PostgreSQL conservando el contenedor y el volumen. |
| `pnpm db:logs` | Consulta los logs del contenedor PostgreSQL. |
| `pnpm db:status` | Consulta el estado del contenedor. |
| `pnpm db:generate` | Genera el cliente Prisma. |
| `pnpm db:validate` | Valida el esquema Prisma. |
| `pnpm db:migrate:dev` | Crea y prueba migraciones en desarrollo. |
| `pnpm db:migrate:status` | Consulta el estado de las migraciones. |
| `pnpm db:migrate:deploy` | Aplica migraciones versionadas pendientes. |
| `pnpm db:studio` | Abre Prisma Studio para inspección local. |
| `pnpm test:backend:integration` | Ejecuta las pruebas de integración de PostgreSQL en la base de test. |

Los comandos de formato se aplican a los archivos compatibles de las aplicaciones. Las exclusiones en `.prettierignore` preservan la documentación inicial, los artefactos generados y `pnpm-lock.yaml`. `.editorconfig` establece las convenciones de edición, incluidos UTF-8 y saltos de línea LF. `.gitattributes` fija LF también en los checkouts de Git para mantener el formato entre Windows y Linux.

## Backend

El workspace privado `@retail-core/backend` utiliza módulos ESM. Su estructura es:

```text
apps/backend/
  .env.example
  package.json
  prisma7.config.ts
  prisma/
    schema.prisma
  tsconfig.json
  tsconfig.build.json
  src/
    app.ts
    server.ts
    config/
      env.ts
      logger.ts
    lib/
      prisma.ts
    generated/prisma/ (generado, ignorado por Git)
    middleware/
      errors.ts
  tests/
    app.test.ts
    database.integration.test.ts
    env.test.ts
```

### Configuración de entorno

El servidor admite variables del entorno del proceso o un archivo `apps/backend/.env` basado en su `.env.example`. Las variables del proceso tienen precedencia. La configuración se valida con Zod antes de iniciar la escucha HTTP.

| Variable | Predeterminado | Valores |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `test`, `production` |
| `HOST` | `127.0.0.1` | Host no vacío. `0.0.0.0` permite escuchar en todas las interfaces cuando se requiere explícitamente. |
| `PORT` | `3000` | Entero decimal de 1 a 65535 |
| `LOG_LEVEL` | `info` | `fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent` |
| `DATABASE_URL` | Requerido | URL PostgreSQL explícita (`postgresql://` o `postgres://`). |
| `TEST_DATABASE_URL` | Opcional en el backend, obligatorio para las pruebas de integración | URL separada para la base de test local. |

El archivo `.env` está ignorado por Git. Las variables de HTTP mantienen sus valores predeterminados. El backend requiere una URL de base de datos válida aunque el servidor PostgreSQL esté temporalmente detenido.

### Ejecutar en desarrollo

```sh
pnpm dev:backend
```

Con la configuración predeterminada, consultar `http://127.0.0.1:3000/api/v1/health`. La respuesta HTTP 200 indica que la aplicación HTTP está activa.

```json
{
  "status": "ok",
  "service": "retail-core-backend"
}
```

La ruta comprueba exclusivamente la disponibilidad de la aplicación HTTP. `GET /api/v1/ready` consulta `SELECT 1` mediante Prisma y devuelve HTTP 200 con `{"status":"ready","database":"connected"}` cuando la base responde, o HTTP 503 con `{"status":"not_ready","database":"unavailable"}` si falla. La conexión se recupera al volver a disponer de PostgreSQL. La disponibilidad de la base es independiente de las futuras migraciones comerciales. El backend utiliza respuestas de error JSON, limita los cuerpos JSON a 100 KB y registra método, estado y duración de las solicitudes sin incluir sus credenciales o datos. Detener el servidor con Ctrl+C.

### Compilar y ejecutar el backend

```sh
pnpm build:backend
pnpm start:backend
```

El archivo de entrada compilado es `apps/backend/dist/server.js`. Para ejecutar con el entorno de producción, definir `NODE_ENV=production` mediante las variables del entorno o el archivo `.env`. La compilación excluye los archivos de pruebas.

### Verificaciones del backend

```sh
pnpm typecheck:backend
pnpm test:backend
```

Para mantener Vitest en modo watch durante el desarrollo, usar `pnpm --filter @retail-core/backend test:watch`. Las pruebas unitarias y HTTP instancian la aplicación independientemente del servidor y no requieren Docker, PostgreSQL ni credenciales. Los scripts de desarrollo, tipos, pruebas y compilación generan primero Prisma Client.

## PostgreSQL y Prisma

### Entorno local e aislamiento

`compose.yaml` define el proyecto Docker Compose `retailcore` con un único servicio, `postgres`, basado en la imagen oficial `postgres:18.7-bookworm`. PostgreSQL escucha en `127.0.0.1:5433` del host y el volumen nombrado `retailcore_postgres_data` conserva los datos en `/var/lib/postgresql`, según el layout de PostgreSQL 18. El health check comprueba el servidor TCP con `pg_isready`.

La red privada de Compose utiliza por defecto `10.254.9.0/28` para evitar la asignación automática de subredes agotadas en el entorno de desarrollo. Si se solapa con una red local existente, configurar `RETAILCORE_DB_SUBNET` en el `.env` raíz con otro rango privado disponible antes de crear la red del proyecto.

El script `docker/postgres/01-initialize.sql` crea dos bases y sus roles no superusuarios, autenticados mediante SCRAM-SHA-256. El script de inicialización se ejecuta solamente al preparar un volumen vacío.

| Base | Rol propietario | Uso |
| --- | --- | --- |
| `retailcore_dev` | `retailcore_dev` | Backend local y migraciones de desarrollo. Tiene permiso `CREATEDB` para la base sombra de Prisma Migrate. |
| `retailcore_test` | `retailcore_test` | Integración aislada. Carece de permisos para crear bases o conectar a `retailcore_dev`. |

El rol `retailcore_admin` inicializa el clúster y las bases. Las aplicaciones se conectan con sus propios roles. Se revoca el acceso de `PUBLIC` a ambas bases. En producción se evaluarán credenciales separadas para migraciones y ejecución de la aplicación.

### Configurar y arrancar

1. Copiar `.env.example` a `.env` en la raíz y `apps/backend/.env.example` a `apps/backend/.env`, preservando los archivos locales que ya existan.
2. Reemplazar los tres marcadores de contraseña del `.env` raíz por valores locales distintos. Utilizar valores aleatorios y mantenerlos fuera del repositorio. Este archivo es consumido por Docker Compose.
3. En `apps/backend/.env`, reemplazar los marcadores de las URL por las contraseñas correspondientes de los roles de desarrollo y test. Codificar los caracteres reservados de una URL si es necesario. Este archivo es consumido por el backend y Prisma CLI. No utilizar credenciales del rol administrador ni variables `VITE_` para la base.
4. Ejecutar desde la raíz:

```sh
pnpm db:up
pnpm db:status
pnpm db:generate
pnpm db:validate
pnpm dev:backend
```

Al finalizar, detener el backend con Ctrl+C y ejecutar `pnpm db:down`. El volumen y las credenciales locales deben conservarse juntos. Cambiar las variables de inicialización en un volumen existente no modifica sus roles ni contraseñas. El puerto 5433 debe estar libre para el entorno aprobado de integración.

### Cliente y disponibilidad

Prisma ORM `7.10.1` utiliza `prisma7.config.ts`, el generador `prisma-client` ESM, `@prisma/adapter-pg` y `pg`, todos instalados en el backend. El cliente se genera bajo `src/generated/prisma` y se excluye de Git, ESLint y Prettier. Se puede generar y validar el esquema sin credenciales configuradas ni un servidor PostgreSQL activo. La compilación incluye los archivos JavaScript del cliente y utiliza el runtime de `@prisma/client` instalado.

El backend crea un cliente Prisma de larga duración por proceso, con un pool de hasta cinco conexiones. Los límites son 2 segundos para adquirir una conexión, 2,5 segundos por sentencia, 3 segundos para la consulta del driver y 5 segundos para la comprobación de disponibilidad HTTP. Al detener el servidor HTTP, se cierran las conexiones de Prisma.

La instalación de Prisma 7.10.1 emite un aviso de su comprobador de versión con Node.js 26.15.1. Los metadatos del paquete admiten Node.js desde la línea 24 en adelante y el flujo local se valida con la versión fijada del proyecto. Se mantiene Prisma 7 como decisión del proyecto.

### Migraciones y Studio

El esquema contiene el datasource y el generador, sin modelos comerciales. La primera migración se incorporará en el issue del dominio correspondiente.

| Comando | Uso |
| --- | --- |
| `pnpm db:validate` | Revisar el esquema sin conectar a la base. |
| `pnpm db:generate` | Regenerar Prisma Client. |
| `pnpm db:migrate:dev` | Crear y aplicar migraciones de desarrollo en una base local, revisar el SQL y versionar la migración resultante. |
| `pnpm db:migrate:status` | Consultar estado e historial de migraciones. |
| `pnpm db:migrate:deploy` | Aplicar migraciones previamente revisadas y versionadas en el entorno de destino previsto. |
| `pnpm db:studio` | Inspeccionar la base configurada desde la interfaz local de Prisma Studio. |

Las migraciones aprobadas se conservan en el historial. Las operaciones destructivas requieren revisión explícita y planificación de respaldo y recuperación. En producción se aplica `migrate deploy` con credenciales adecuadas y migraciones versionadas. El flujo de `migrate dev`, que utiliza una base sombra, corresponde al desarrollo. Las comprobaciones iniciales se limitan al esquema sin modelos, por lo que una migración comercial todavía no ha sido creada ni ejecutada.

### Pruebas de persistencia

Con PostgreSQL saludable y `TEST_DATABASE_URL` configurada explícitamente, ejecutar:

```sh
pnpm test:backend:integration
```

La suite comprueba el host `127.0.0.1`, el puerto `5433`, la base y el rol `retailcore_test` y rechaza parámetros de consulta en su URL. Después confirma la identidad y los privilegios reales antes de escribir. Verifica consultas Prisma, readiness, commit, rollback y desconexión. Las transacciones usan tablas temporales de la sesión de prueba. El comando falla de forma explícita si falta la configuración o PostgreSQL no está disponible. Las pruebas normales de ambos workspaces siguen siendo independientes de la base de datos.

## Frontend

El workspace privado `@retail-core/frontend` utiliza React, TypeScript, Vite, Tailwind CSS 4 y componentes locales de shadcn/ui. React Router gestiona las rutas `/` y la página de error 404. TanStack Query organiza las consultas HTTP con `fetch` y Zod valida la respuesta del backend.

### Configuración de entorno

| Variable | Predeterminado | Función |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api/v1` | URL base relativa o HTTP(S) absoluta de la API. |

El archivo `apps/frontend/.env.example` contiene el valor de referencia. Se puede crear un `.env` local opcional, ignorado por Git. Las variables `VITE_` son públicas y forman parte del código entregado al navegador. Deben contener exclusivamente valores públicos.

### Ejecutar ambas aplicaciones en desarrollo

Con el entorno del backend configurado según la sección de PostgreSQL, iniciar el backend desde la raíz en una terminal:

```sh
pnpm dev:backend
```

En una segunda terminal:

```sh
pnpm dev:frontend
```

Abrir `http://127.0.0.1:5173`. Vite escucha en el puerto estricto 5173 y reenvía `/api` a `http://127.0.0.1:3000`, preservando el path completo. El botón de conexión permite actualizar el estado o reintentar una comprobación fallida. La interfaz permanece disponible aunque el backend esté detenido. El estado refleja exclusivamente la última consulta de disponibilidad HTTP.

Para probar desde otro dispositivo de la red local de confianza, se puede ejecutar el frontend con la IP privada del equipo de desarrollo:

```sh
pnpm dev:frontend --host <IP-privada-del-equipo>
```

Reemplazar `<IP-privada-del-equipo>` por la dirección real y abrir esa dirección con el puerto 5173 desde el dispositivo de prueba. Utilizar únicamente una red privada de confianza, con acceso restringido y sin publicar el servidor en Internet. El backend puede seguir escuchando en loopback porque Vite realiza la conexión al backend en el mismo equipo. Detener ambas terminales con Ctrl+C al finalizar.

### Compilar y previsualizar

```sh
pnpm build:frontend
pnpm preview:frontend
```

La vista previa local se sirve en `http://127.0.0.1:4173`, con el mismo proxy `/api` explícitamente configurado para pruebas del bundle. El backend debe estar activo para verificar la conexión. Los proxies de desarrollo y vista previa de Vite corresponden al entorno local. El hosting de producción deberá enrutar `/api` al backend o definir una URL pública adecuada y su política de origen en el servidor. El despliegue de producción se resolverá en issues posteriores.

### Verificaciones del frontend

```sh
pnpm typecheck:frontend
pnpm test:frontend
```

En modo watch, usar `pnpm --filter @retail-core/frontend test:watch`. Vitest, jsdom y React Testing Library prueban la interfaz y los estados HTTP mediante mocks de `fetch`, con clientes de consulta aislados.

La interfaz usa un sidebar en escritorio, un menú desplegable en pantallas pequeñas, una paleta neutra con azul primario, fuentes del sistema y controles accesibles con teclado y tacto. El selector de tema permite usar la preferencia del sistema, el modo claro o el modo oscuro. Solo se almacena la preferencia de tema en `localStorage`.

## Documentación

- [Requisitos del producto](docs/REQUIREMENTS.md)
- [Reglas de negocio](docs/BUSINESS_RULES.md)
- [Arquitectura técnica](docs/ARCHITECTURE.md)
- [Plan de desarrollo](PLAN.md)
- [Guía de trabajo para agentes](AGENTS.md)
