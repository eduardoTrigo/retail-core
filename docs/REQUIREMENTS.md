# Requisitos del producto

## Alcance del MVP

RetailCore gestionará un comercio minorista configurable, inicialmente con una caja física y un administrador. Admitirá múltiples vendedores y tendrá un modelo preparado para incorporar más cajas. El MVP incluye los requisitos funcionales y no funcionales de este documento, desarrollados de forma incremental según [PLAN.md](../PLAN.md).

## Requisitos funcionales

| ID | Área | Requisito |
| --- | --- | --- |
| RF-01 | Comercio | Configurar nombre, identidad y datos operativos del comercio, incluida su zona horaria. Asociar las operaciones a cajas físicas identificables. |
| RF-02 | Usuarios | Autenticar con credenciales individuales, admitir los roles `ADMIN` y `SELLER` y validar los permisos en el backend. |
| RF-03 | Catálogo | Crear, actualizar, listar y desactivar productos. Crear, actualizar, listar y eliminar o desactivar categorías según sus referencias. Mantener categorías configurables por el administrador. |
| RF-04 | Productos | Registrar unidad de medida (unidad o peso), precio de compra y de venta, historial de costos y precios y código de barras opcional. Ofrecer búsqueda rápida. Ingresar manualmente el peso leído de una balanza externa. |
| RF-05 | Inventario | Controlar existencias enteras o decimales según la unidad de medida. Configurar stock mínimo, emitir alertas de reposición y registrar entradas, salidas, ajustes, pérdidas y mermas con historial. |
| RF-06 | Compras | Administrar proveedores, registrar compras de mercadería, actualizar existencias y costos de adquisición, y consultar el historial de compras. |
| RF-07 | Ventas | Ofrecer un POS ágil para operaciones por unidad y peso. Registrar caja, turno, usuario, fecha y hora, productos, cantidades, precios y descuentos. Emitir tickets internos, consultar ventas y permitir anulaciones controladas que preserven el historial. |
| RF-08 | Pagos | Registrar efectivo, transferencia bancaria, débito, crédito, QR, Mercado Pago, otras billeteras virtuales y cuenta corriente. Admitir varios medios en una venta y un saldo a crédito para clientes identificados y habilitados. Evitar duplicar pagos por canales relacionados. La confirmación de pagos externos es manual en el MVP. |
| RF-09 | Caja | Abrir turnos con saldo inicial, registrar ingresos, egresos, retiros y gastos en efectivo, realizar cierre no ciego al finalizar el turno, calcular efectivo esperado, contado y diferencias, y mantener historial de cajas y turnos. |
| RF-10 | Clientes y crédito | Registrar y administrar clientes con cuenta corriente individual. Admitir compras a crédito, pagos parciales y cancelación total de deuda. Mostrar saldo pendiente y conservar el historial permanente de movimientos. |
| RF-11 | Gastos | Registrar, clasificar y consultar gastos operativos y asociarlos a la caja cuando corresponda. |
| RF-12 | Reportes comerciales | Consultar ventas por fechas y horas personalizadas, usuario, caja y turno, productos de mayor y menor rotación y facturación por producto y categoría. |
| RF-13 | Resultados | Consultar costo de mercadería vendida, ganancia bruta, margen, resultado neto estimado según los gastos registrados, diferencias de caja y saldos de clientes. Los reportes estarán disponibles durante turnos abiertos. |

## Roles y autorización

| Rol | Alcance confirmado |
| --- | --- |
| `ADMIN` | Administración del comercio, usuarios, categorías, productos, costos, precios, reportes y demás información administrativa. Único rol autorizado para modificar precios y autorizar descuentos. |
| `SELLER` | Operación de venta y consulta de los datos necesarios para atender clientes, con credenciales propias. Acceso restringido a costos, ganancias y demás información administrativa. |

La matriz detallada de permisos operativos (caja, ajustes, compras, cuentas corrientes, gastos, anulaciones y reportes) se definirá antes de implementar dichas operaciones. La protección incluye los datos devueltos por la API.

## Requisitos no funcionales

| ID | Requisito |
| --- | --- |
| RNF-01 | Arquitectura modular, mantenible e incremental, con una infraestructura de bajo costo. |
| RNF-02 | Integridad transaccional, control de concurrencia y prevención de operaciones duplicadas. |
| RNF-03 | Autenticación segura, autorización por roles, validación de entradas y control de acceso a datos sensibles. |
| RNF-04 | Rendimiento adecuado para comercios minoristas y respuesta ágil durante la operación del POS. |
| RNF-05 | Interfaz intuitiva, responsive, accesible y optimizada para pantallas táctiles. |
| RNF-06 | Compatibilidad mediante navegadores en Windows, Linux, Android e iOS, con instalación como PWA en dispositivos compatibles. El funcionamiento offline completo queda fuera del MVP. |
| RNF-07 | Pruebas automatizadas de reglas, integración y flujos críticos. |
| RNF-08 | Registro de errores y auditoría de operaciones sensibles, con protección de información personal. |
| RNF-09 | Respaldos, recuperación de datos y verificación de restauración. |

## Alcance futuro

- SaaS para múltiples comercios independientes y múltiples sucursales.
- Sincronización offline distribuida compleja y aplicaciones nativas Android/iOS.
- Verificación automática de pagos bancarios o externos e integración automática de facturación fiscal.
- Recetas de producción avanzadas y manufactura.
- Agentes de inteligencia artificial y pronóstico de demanda.
- Fidelización avanzada, integraciones y automatizaciones avanzadas.

## Decisiones funcionales pendientes

- Matriz de permisos detallada, especialmente para operaciones sensibles de caja, anulaciones y cobros.
- Política comercial de stock negativo, descuentos y cuentas corrientes (habilitación y posibles límites).
- Estrategia de valoración de inventario y política monetaria de redondeo, detalladas en [BUSINESS_RULES.md](BUSINESS_RULES.md).
- Requisitos de conectividad a Internet y comportamiento operativo ante interrupciones.
- Hardware y formato de impresión de tickets internos.
- Requisitos de facturación fiscal y obligaciones aplicables al comercio antes de la puesta en producción.
- Licenciamiento comercial del producto.
