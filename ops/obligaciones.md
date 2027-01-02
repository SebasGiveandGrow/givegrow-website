# Obligaciones de la Fundación — calendario tributario y legal

> **Por qué existe este archivo.** El 22 de septiembre de 2026 la Alcaldía de
> Medellín notificó que la Fundación nunca presentó la declaración de ICA del año
> gravable 2025. No fue un olvido de una persona: el ICA no estaba en ninguna
> lista. Esta es la lista.

Verificada el 5 de octubre de 2026 y otra vez el 24 de diciembre de 2026 y el
2 de enero de 2027, ya contra el calendario 2027 de la DIAN. Es la
documentación de la constante `OBLIGACIONES` de `worker.js`, que es lo que de verdad lee el panel
(«Contabilidad › Vencimientos» y la cola de «Hoy») y el correo diario a
contabilidad. **Si cambias una fecha aquí, cámbiala allá en el mismo PR**, y al
revés.

Las mismas fechas están en el Google Calendar de Sebas (color Uva). El panel es
la vista operativa: ahí se marca cada vencimiento como **«Hecho»** o **«No aplicó
este periodo»**, y eso queda en la tabla `obligaciones_cumplidas` (migración
0037).

## Datos que fijan las fechas

- **NIT 901.948.930-2.** Último dígito **0**; dos últimos **30**. De ahí salen
  las fechas de la DIAN.
- **UVT 2027 = $55.673** (Res. DIAN 45 del 23 dic 2026; leída en una
  reproducción del texto, no en dian.gov.co). La de 2026 fue $52.374 (Res. 238 de
  2025) y es la que aplica al año gravable 2026.
- Responsabilidades del RUT: 04 (renta, régimen especial), 07 (agente de
  retención en la fuente), 14 (informante de exógena), 42 (obligado a llevar
  contabilidad), 55 (informante de beneficiarios finales). **No** es responsable
  de IVA (no tiene la 48).

## El calendario

| clave | entidad | obligación | condición | vencimientos |
|---|---|---|---|---|
| `ica-2025` | Alcaldía de Medellín | ICA del año gravable 2025, **extemporánea**. Venció el 17 abr 2026 | **cerrada**: se declaró y se pagó el 18 dic 2026, con la sanción mínima de 10 UVT (art. 346 Acuerdo 93 de 2023) | 2026-10-09 (fecha objetivo). No se cambia: de ella cuelga la marca «Hecho» |
| `retencion-350` | DIAN | Retención en la fuente, formulario 350, mensual | **solo si ese mes hubo retenciones** (art. 606 par. ET); si se presenta, sin pago total es ineficaz (art. 580-1 ET) | 2026-10-23 (sep), 2026-11-25 (oct), 2026-12-23 (nov), 2027-01-26 (dic 2026), 2027-02-22, 03-23, 04-23, 05-25, 06-23, 07-27, 08-24, 09-22, 10-25, 11-24, 12-23 (nov 2027); 2028-01-25 (dic 2027) |
| `rub` | DIAN | Actualización de beneficiarios finales (Res. 164 de 2021, art. 11) | **solo si hubo cambios** en el trimestre | 2026-11-03 (jul–sep 2026), 2027-02-01, 2027-05-01, 2027-08-01, 2027-11-01 (como las imprime la DIAN, aunque caigan en sábado, domingo y festivo) |
| `cert-donacion` | DIAN | Certificados de donación del año anterior (art. 1.2.1.4.3 DUR 1625 de 2016) | aplica | 2027-01-29 (el legal es el 31 ene, que cae domingo) |
| `asamblea` | Fundación | Reunión del máximo órgano: estados financieros, excedentes (art. 1.2.1.5.1.27 DUR), presupuesto, informe de gestión | aplica | límite 2027-03-31 |
| `camara` | Cámara de Comercio | Renovación anual del registro de la ESAL (Ley 1727 de 2014) | aplica | 2027-03-31 |
| `cert-retencion` | DIAN | Certificados de retención a proveedores (art. 381 ET) | si hubo retenciones en el año | 2027-03-31 |
| `ica-anual` | Alcaldía de Medellín | Declaración de ICA del año gravable 2026 | aplica: la beneficencia se declara como no sujeta (art. 51 num. 7 Acuerdo 93 de 2023) | 2027-04-15 (Resolución MED_2026_50_009035 del 14 dic 2026, art. 1: último dígito 0, sin contar el de verificación) |
| `gobernacion` | Gobernación de Antioquia | Reporte anual de documentación a la entidad de vigilancia (Circular K) | aplica | 2027-04-30 **por confirmar** (la circular de 2025 decía «antes del 30 de abril») |
| `exogena` | DIAN | Exógena del año gravable 2026, formato 1001 | aplica como agente de retención; confirmar con el contador si se reporta en un año sin retenciones | 2027-05-21 **por confirmar** (día hábil 14 de mayo, Res. 227 de 2025; la DIAN no ha publicado la tabla de 2027) |
| `renta` | DIAN | Renta del RTE, formulario 110, y primera cuota. Activos en el exterior el mismo día si superan 2.000 UVT | aplica | 2027-05-25 |
| `rte-actualizacion` | DIAN | Actualización anual del registro web del RTE (art. 364-5 ET); si no se hace, la Fundación sale del RTE | aplica | 2027-06-30 |
| `renta-cuota2` | DIAN | Segunda cuota de renta | si la declaración deja impuesto a cargo | 2027-07-27 |
| `revision-calendario` | Fundación | **Actualizar este calendario para el año siguiente** | aplica | 2026-12-01 (calendario 2027), 2027-12-01 (calendario 2028) |

## De dónde salen las fechas de la DIAN de 2027

Del [calendario oficial de 2027](https://www.dian.gov.co/Calendarios/Calendario_Tributario_2027.pdf),
publicado el 31 de diciembre de 2026 y cotejado el 2 de enero de 2027, columna
del último dígito **0**. No salió un decreto nuevo de plazos: sigue la regla del
Decreto 2229 de 2023, «a partir de 2024 y siguientes», por último dígito del NIT
y día hábil del mes. Las que se habían calculado con esa regla coincidieron,
salvo la retención de marzo (23 de abril, no 22: la DIAN no cuenta el día cívico
del 16) y las del RUB, que imprime el día 1.

**Tres cosas que no se ven a simple vista:**

- **La renta se declara en mayo.** El PDF rotula mayo «Pago 1a. cuota» y julio
  «Declaración y pago 2a. cuota», al revés del decreto y del calendario de 2026.
  Mayo es lo seguro y lo que dice la norma.
- **Puede moverse.** El PDF avisa que la Ley 2646 de 2026 (Rescate Económico) y
  su reglamento pueden ajustar fechas. Mirarlo otra vez antes de mayo.
- **Lo que no está en el PDF** sale de su norma: la actualización del RTE, el 30
  de junio (Decreto 2229), los certificados de retención, el último día hábil de
  marzo, y la exógena, que queda «por confirmar».

**Dos días que se olvidan al contar** si algún año toca calcular: el **9 de
julio**, festivo desde 2026 (Ley 2578 de 2026), que se traslada al lunes
siguiente, y el **tercer viernes de abril**, día cívico (Decreto 500 de 2024).
Medellín no sigue el segundo.

La marca «por confirmar» de la DIAN la decide la constante
`DIAN_PUBLICADO_HASTA` (hoy `2028-01-25`): la lleva toda fecha posterior. **No se
sube más hasta que salga el de 2028**: que alguien haya repasado las cuentas no
es lo mismo que cotejarlas.

Las de Medellín y la Gobernación llevan la marca en la propia obligación
(`porConfirmar`), porque salen de una resolución o circular nueva cada año. La
de Medellín para 2027 ya salió; falta la circular de la Gobernación.

## La revisión de cada diciembre

Es una obligación más de la lista (`revision-calendario`), así que aparece en
«Hoy» dos semanas antes. Qué hay que hacer:

1. Cotejar las fechas del año siguiente contra el calendario de la DIAN (y si
   salió un decreto que cambie el 2229 de 2023), la resolución del calendario
   tributario de Hacienda de Medellín y la circular de la Gobernación.
2. Escribir las fechas del año que entra en `OBLIGACIONES` (`worker.js`) y en
   este archivo, quitar `porConfirmar` de lo que ya esté publicado y subir
   `DIAN_PUBLICADO_HASTA`.
3. Añadir el `revision-calendario` del diciembre siguiente.
4. Es un PR, con el gate en verde. Las fechas viejas **no se borran** mientras
   tengan marcas en `obligaciones_cumplidas` que quieras seguir viendo.

Una `clave` no se renombra nunca: es lo que guarda la tabla.

**Cambiar una fecha suelta lo que ya estaba atado a la vieja.** El panel guarda
la clave **con su fecha** en tres tablas, así que al desplegar el cambio la marca
deja de verse, el documento desaparece de su vencimiento y, al editar ese
documento o esa tarea en el panel, **el vínculo se pierde sin aviso** (solo si
llega el viejo, desde una pestaña abierta antes del cambio, se rechaza). Antes del
PR, una consulta de solo lectura por cada fecha que se vaya a cambiar:

```sql
SELECT 'marca' AS que, COUNT(*) AS n FROM obligaciones_cumplidas WHERE clave = '<clave>' AND fecha_vencimiento = '<vieja>'
UNION ALL SELECT 'documento', COUNT(*) FROM documentos WHERE ob_clave = '<clave>' AND ob_fecha = '<vieja>'
UNION ALL SELECT 'tarea', COUNT(*) FROM tareas WHERE ref_tipo = 'obligacion' AND ref_id = '<clave>|<vieja>';
```

Si algo sale distinto de cero, primero se decide qué hacer con esas filas.

## Lo que NO aplica hoy (y por qué)

- **Memoria económica** del RTE: solo por encima de 160.000 UVT de ingresos.
- **Registro Nacional de Bases de Datos (SIC)**: solo con activos por encima de
  100.000 UVT.
- **Retención y autorretención de ICA en Medellín**: la Fundación no está
  designada agente.
- **Exógena municipal de Medellín**: por debajo de los topes.
- **SAGRILAFT y reportes ROS a la UIAF**: no es sujeto obligado.
- **PILA y nómina electrónica**: no hay empleados.
- **IVA**: sin la responsabilidad 48 en el RUT.

## Lo que DEPENDE (decidir antes de que aplique)

- **Declaración de activos en el exterior**: si el saldo en PayPal (u otro
  activo afuera) supera 2.000 UVT al 1 de enero, va el mismo día que la renta.
- **Factura electrónica de las membresías**: depende de si la membresía es una
  donación o un servicio. Decisión con el contador.
- **Registro en el Sistema Nacional de Voluntariado**: voluntario, no obligatorio.
- **Programa de Transparencia y Ética Empresarial (PTEE), Gobernación de
  Antioquia**: por confirmar si hay que presentarlo, y cuándo. La Ley 2195 de 2022
  (art. 9) lo pide a las personas jurídicas vigiladas. La Resolución S2024060075354
  del 16 may 2024 dejó los plazos para un acto posterior, cuando salieran los
  lineamientos nacionales. Ese acto sería la Circular 2026090000114 del 10 abr
  2026, que **no hemos leído**: solo resúmenes de terceros, y no coinciden en el
  plazo. Uno dice que hay todo 2026 (o sea, **hasta el 31 de diciembre**) y otro,
  antes del 30 de abril. Hay que pedirla a la Dirección de Asesoría Legal y de
  Control, y preguntar en qué nivel de riesgo queda la Fundación y si los aportes
  del exterior cuentan como operación internacional. No tiene clave en
  `OBLIGACIONES` hasta tener la fecha de la fuente.

## Fuentes

- Decreto 2229 de 2023 (calendario tributario): https://normograma.dian.gov.co/dian/compilacion/docs/decreto_2229_2023.htm
- Decreto 2150 de 2017 (Régimen Tributario Especial): https://normograma.dian.gov.co/dian/compilacion/docs/decreto_2150_2017.htm
- Resolución DIAN 164 de 2021 (beneficiarios finales): https://normograma.dian.gov.co/dian/compilacion/docs/resolucion_dian_0164_2021.htm
- Resolución DIAN 227 de 2025 (exógena): https://normograma.dian.gov.co/dian/compilacion/docs/resolucion_dian_0227_2025.htm
- Acuerdo 093 de 2023 de Medellín (estatuto tributario): https://www.medellin.gov.co/es/wp-content/uploads/2024/01/ACUERDO-093-2023-GACETA.pdf
- Resolución MED_2026_50_009035 de 2026 (calendario tributario de Medellín 2027): https://www.medellin.gov.co/es/wp-content/uploads/2026/12/RESOLUCION-No-MED_2026_50_009035.pdf
- Resolución 202550100057 de 2025 (calendario tributario de Medellín 2026): https://www.medellin.gov.co/es/wp-content/uploads/2025/12/RESOLUCION-202550100057-DE-2025-CALENDARIO-TRIBUTARIO-2026.pdf
- Resolución S2024060075354 de 2024 (PTEE, Gobernación de Antioquia): https://antioquia.gov.co/images/PDF2/Resoluciones/2024/05/2024060075354.pdf
- Circular de la Gobernación de Antioquia (2025): https://www.antioquia.gov.co/images/PDF2/Circulares/2025/02/202590000038.pdf
- Ley 1727 de 2014 (renovación en Cámara de Comercio): http://www.secretariasenado.gov.co/senado/basedoc/ley_1727_2014.html

## Cómo avisa el sistema

- **«Hoy»**: entra lo que no está marcado y está vencido o vence en 14 días o
  menos (`OBLIGACIONES_DIAS_COLA`). Si algo está vencido o a 3 días o menos, la
  cola sale «vencida» y sube arriba de la portada.
- **Correo diario** (cron de las 9 a. m., `resumenObligaciones`): a
  `CORREO_AVISOS` (contabilidad), solo con lo vencido o a 3 días o menos
  (`OBLIGACIONES_DIAS_CORREO`), una vez al día como máximo (etiqueta
  `resumen-diario-obligaciones`).
- Lo que «solo aplica si…» hay que cerrarlo igual: **«No aplicó este periodo»**.
  Si no, sigue saliendo.
