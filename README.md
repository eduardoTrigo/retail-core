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

Fase `v0.1.0` (Project Foundation). Los issues #1 y #3 establecieron la documentación y el monorepo. El Issue #5 incorporó la aplicación backend con Express 5 y una API REST versionada. El Issue #7 incorpora la primera interfaz React, con navegación responsive, temas claro y oscuro y consulta del estado HTTP del backend. Su revisión humana está pendiente. PostgreSQL y Prisma corresponden al siguiente issue propuesto.

## Desarrollo local

Requisitos de entorno:

- Node.js 26 LTS, a partir de `26.15.1` y dentro de la línea 26.x. La versión de referencia `26.15.1` está registrada en `.nvmrc`.
- pnpm `12.31.0`, fijado en `package.json` mediante `packageManager`.

La configuración está orientada a Windows y Linux. Se puede seleccionar Node.js mediante el gestor de versiones disponible en el entorno o utilizar el instalador correspondiente. nvm es opcional.

Desde la raíz del repositorio, comprobar las versiones e instalar las dependencias de forma reproducible:

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
```

El workspace autoriza específicamente el script de instalación de `esbuild@0.28.2`, dependencia transitiva de tsx que valida el binario de la plataforma. Las demás dependencias siguen sujetas a las políticas de seguridad de pnpm.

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

Los comandos de formato se aplican a los archivos compatibles de las aplicaciones. Las exclusiones en `.prettierignore` preservan la documentación inicial, los artefactos generados y `pnpm-lock.yaml`. `.editorconfig` establece las convenciones de edición, incluidos UTF-8 y saltos de línea LF. `.gitattributes` fija LF también en los checkouts de Git para mantener el formato entre Windows y Linux.

## Backend

El workspace privado `@retail-core/backend` utiliza módulos ESM. Su estructura es:

```text
apps/backend/
  .env.example
  package.json
  tsconfig.json
  tsconfig.build.json
  src/
    app.ts
    server.ts
    config/
      env.ts
      logger.ts
    middleware/
      errors.ts
  tests/
    app.test.ts
    env.test.ts
```

### Configuración de entorno

El servidor admite variables del entorno del proceso o un archivo opcional `apps/backend/.env` basado en `.env.example`. Las variables del proceso tienen precedencia. La configuración se valida con Zod antes de iniciar la escucha HTTP.

| Variable | Predeterminado | Valores |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `test`, `production` |
| `HOST` | `127.0.0.1` | Host no vacío. `0.0.0.0` permite escuchar en todas las interfaces cuando se requiere explícitamente. |
| `PORT` | `3000` | Entero decimal de 1 a 65535 |
| `LOG_LEVEL` | `info` | `fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent` |

El archivo `.env` está ignorado por Git y el servidor funciona con los valores predeterminados sin tener que crearlo.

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

La ruta comprueba exclusivamente la disponibilidad de la aplicación HTTP. El backend utiliza respuestas de error JSON, limita los cuerpos JSON a 100 KB y registra método, estado y duración de las solicitudes sin incluir sus credenciales o datos. Detener el servidor con Ctrl+C.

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

Para mantener Vitest en modo watch durante el desarrollo, usar `pnpm --filter @retail-core/backend test:watch`. Las pruebas instancian la aplicación independientemente del servidor y no requieren servicios externos.

## Frontend

El workspace privado `@retail-core/frontend` utiliza React, TypeScript, Vite, Tailwind CSS 4 y componentes locales de shadcn/ui. React Router gestiona las rutas `/` y la página de error 404. TanStack Query organiza las consultas HTTP con `fetch` y Zod valida la respuesta del backend.

### Configuración de entorno

| Variable | Predeterminado | Función |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api/v1` | URL base relativa o HTTP(S) absoluta de la API. |

El archivo `apps/frontend/.env.example` contiene el valor de referencia. Se puede crear un `.env` local opcional, ignorado por Git. Las variables `VITE_` son públicas y forman parte del código entregado al navegador. Deben contener exclusivamente valores públicos.

### Ejecutar ambas aplicaciones en desarrollo

En una terminal, desde la raíz:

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
