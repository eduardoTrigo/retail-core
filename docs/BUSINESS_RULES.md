# Reglas de negocio

Las reglas siguientes establecen las invariantes del producto. Las políticas comerciales que requieren confirmación se identifican al final de cada área y se consolidan como decisiones pendientes en [PLAN.md](../PLAN.md).

## Importes, cantidades y redondeo

- Usar aritmética decimal exacta para importes, costos, precios y cálculos financieros en toda la operación, incluidos base de datos, backend e intercambio con el frontend. Evitar el punto flotante binario.
- Las cantidades vendidas y los movimientos de productos por unidad deben ser enteros. Los productos por peso admiten cantidades decimales. El vendedor ingresa el peso indicado por una balanza externa en la unidad configurada.
- Mantener precisión suficiente en cálculos intermedios, especialmente en costos unitarios y cantidades por peso. Aplicar una política de redondeo explícita y uniforme para los importes registrados.
- Se propone redondear el importe final de cada línea, después de sus descuentos, a la escala monetaria establecida y obtener el total sumando las líneas redondeadas. Los pagos y el crédito deben coincidir exactamente con ese total. Considerar redondeo al más cercano con mitades hacia arriba para importes positivos y reversión por el importe histórico exacto. Antes de implementar los cálculos, se requiere aprobar la política y definir moneda, escalas, tratamiento de mitades, precisión del peso, orden de descuentos y reparto de diferencias.

## Ventas

- Cada venta identifica al usuario, caja física, turno, fecha y hora. Su detalle conserva producto, unidad de medida, cantidad, precio unitario, descuento aplicado, costo unitario histórico e importe.
- Solo `ADMIN` puede modificar precios y autorizar descuentos. Las autorizaciones deben validarse en el backend y quedar asociadas a la operación.
- Confirmar una venta, sus detalles, pagos, movimientos de inventario, movimientos de efectivo y eventuales cargos en cuenta corriente dentro de una única transacción de base de datos.
- Evitar confirmaciones duplicadas ante dobles pulsaciones, reintentos y solicitudes concurrentes. Una venta confirmada mantiene su historial y puede anularse mediante una operación autorizada y auditable que revierta los efectos correspondientes.
- Una anulación conserva la venta original y su detalle. Los efectos sobre stock, deuda, pagos y efectivo deben ser coherentes con el estado de las operaciones relacionadas. Si existe un turno cerrado o una deuda posteriormente cobrada, se requiere un tratamiento explícito para la corrección, pendiente de diseño.
- Emitir tickets internos asociados a la venta registrada, utilizando el registro histórico de la operación. Los requisitos fiscales y de hardware se determinarán posteriormente.

## Inventario y compras

- Registrar movimientos de inventario por ventas, compras, devoluciones o anulaciones que correspondan, ajustes, pérdidas y mermas. Cada movimiento identifica producto, cantidad, sentido, fecha, usuario, motivo y origen cuando exista.
- Asociar el stock mínimo al producto y usar las existencias para detectar necesidades de reposición.
- Las compras registradas vinculan proveedor, productos, cantidades y costos de adquisición. Su confirmación actualiza existencias, costos e historial de compras de forma atómica.
- Garantizar consistencia entre el saldo de existencias y el historial. Resolver escrituras concurrentes mediante mecanismos transaccionales que impidan pérdidas de actualizaciones y apliquen la política de stock aprobada.
- Queda pendiente definir si el stock negativo se bloquea, se permite excepcionalmente o se admite según otras condiciones, y qué permisos se requieren.

## Pagos

- Una venta puede distribuir su total entre efectivo, transferencia bancaria, tarjetas de débito o crédito, QR, Mercado Pago, otras billeteras virtuales y crédito en cuenta corriente.
- Registrar cada importe efectivamente abonado una sola vez. Distinguir el medio de pago económico del canal o proveedor utilizado (por ejemplo, un pago con Mercado Pago iniciado por QR es una única transacción con su canal y proveedor).
- Para cada venta, la suma de los importes aplicados de pagos efectivos y del importe diferido a cuenta corriente debe ser igual al total de la venta. El importe diferido genera deuda y exige identificar a un cliente habilitado.
- El crédito otorgado a un cliente representa un saldo por cobrar. El cobro posterior reduce ese saldo y constituye una entrada de dinero según el medio utilizado.
- Registrar la confirmación de pagos externos de manera manual en el MVP. La verificación automática queda fuera de alcance. Definir tratamiento de vuelto, referencias externas, pagos rechazados, devoluciones y clasificación de medios y canales antes de completar el módulo.

## Cajas y turnos

- Cada turno abierto identifica caja y usuario de apertura, fecha, hora y saldo inicial en efectivo. Las ventas y los movimientos de dinero asociados al turno deben referenciarlo.
- Separar los hechos comerciales (ventas), los cobros y los movimientos de efectivo (ingresos, egresos, retiros y gastos). Asociar cada impacto en efectivo a un único movimiento trazable para evitar duplicación.
- El efectivo esperado es el saldo inicial más los ingresos de efectivo registrados durante el turno, menos las salidas de efectivo registradas en ese turno. Incluye los cobros en efectivo de ventas y de deudas, y las devoluciones, gastos y retiros en efectivo según corresponda. Los pagos electrónicos y las ventas a crédito tienen su propio registro.
- El cierre es no ciego. Se muestra el efectivo esperado, se registra el efectivo contado y se calcula la diferencia como contado menos esperado. Una diferencia positiva representa un sobrante y una negativa, un faltante.
- Conservar los valores de apertura y cierre, movimientos, responsables y diferencias. Evitar cambios silenciosos en turnos cerrados. Las correcciones posteriores deben ser autorizadas, conservar el cierre original y dejar información de auditoría.
- Los reportes pueden consultar operaciones registradas durante un turno abierto.
- Queda pendiente definir la concurrencia de turnos en una misma caja, los permisos de apertura y cierre, ingresos, egresos, retiros y correcciones, y el tratamiento de devoluciones posteriores al cierre.

## Cuentas corrientes

- Cada cuenta corriente corresponde a un cliente identificado. Solo los clientes habilitados pueden recibir crédito en una venta.
- Registrar cargos por compras a crédito, abonos por cobros y correcciones autorizadas mediante movimientos permanentes con fecha, usuario, importe y referencia a su origen.
- Calcular el saldo pendiente a partir de los cargos y abonos, incluyendo las correcciones aplicables. Permitir pagos parciales y pagos que cancelen la deuda completa.
- Al cancelar la deuda, el saldo llega a cero y se conserva todo el historial. Las compras posteriores generan nuevos cargos.
- Cobrar una deuda registra un abono y el correspondiente pago y efecto en efectivo cuando corresponda. La venta que originó la deuda ya forma parte de la facturación y el cobro no genera una nueva venta.
- Queda pendiente definir los límites de crédito, la habilitación y suspensión de clientes, la imputación de abonos a deudas y el tratamiento de importes que excedan el saldo.

## Costos, gastos y rentabilidad

- Conservar el historial de cambios de costo de adquisición y precio de venta, con fecha, actor y origen. Mantener los precios y costos aplicados a las líneas de venta como datos históricos.
- Actualizar el costo actual del producto sin modificar los costos históricos ni la ganancia de ventas anteriores.
- Se propone el costo promedio ponderado como estrategia inicial de valoración, pendiente de aprobación. Conceptualmente, el nuevo promedio equivale a la suma del valor de las existencias anteriores y el valor de la entrada, dividida por la cantidad resultante. Su aplicación depende de las políticas aprobadas de stock negativo, precisión, devoluciones, mermas y ajustes.
- Registrar gastos operativos clasificados y asociar el impacto de caja cuando corresponda. Incluir cada gasto una sola vez en el cálculo del resultado.
- Distinguir facturación de ventas, dinero efectivamente cobrado y ganancia. Para reportes, utilizar los importes de venta históricos, los descuentos y los costos de las líneas, considerando las anulaciones aplicables.
- La ganancia bruta se calcula restando el costo histórico de la mercadería vendida de los ingresos netos por ventas. El margen bruto se calcula como ganancia bruta dividida por ingresos netos por ventas, expresada en porcentaje cuando la base sea distinta de cero. El resultado neto estimado resta los gastos operativos registrados de la ganancia bruta.
- El detalle de impuestos, comisiones, devoluciones y reconocimiento de gastos requiere confirmación antes de definir los reportes definitivos.

## Historial, tiempo, seguridad y auditoría

- Preservar ventas, compras, precios, costos, movimientos de inventario, pagos, cierres y cuentas corrientes. Evitar la eliminación destructiva de entidades referenciadas y desactivar productos o categorías cuando la eliminación afectaría el historial.
- Almacenar instantes de forma consistente (UTC como criterio técnico) y presentar fechas y horas en la zona horaria configurada del comercio. Los reportes permiten seleccionar fechas y horas de inicio y fin.
- Autorizar cada operación sensible en el backend. Restringir a los vendedores el acceso a costos, ganancias y datos administrativos, incluso mediante consultas y respuestas directas de la API.
- Registrar las anulaciones, autorizaciones, ajustes y otras operaciones sensibles con actor, fecha, referencia, motivo y datos necesarios para reconstruir el cambio.
- Almacenar las contraseñas como hashes Argon2id. Prohibir el almacenamiento en texto plano y el versionado de secretos o información real de clientes.

## Decisiones pendientes de negocio

- Estrategia de valoración y tratamiento de ajustes, devoluciones, pérdidas y stock negativo.
- Moneda, precisión, redondeo monetario, descuentos, impuestos y comisiones.
- Permisos de operaciones sensibles, tratamiento de anulaciones y correcciones de turnos cerrados, y reglas de turnos concurrentes.
- Clasificación de pagos y canales, vuelto, devoluciones y referencias externas.
- Habilitación y límites de crédito, imputación de cobros y tratamiento de excedentes.
- Criterios definitivos de cálculo y reconocimiento temporal de ventas, anulaciones y gastos en los reportes.
