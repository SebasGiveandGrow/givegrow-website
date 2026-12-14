# Minutas del certificado de donación

Dos plantillas `.docx` para llenar a mano y firmar, cuando el certificado
automático del sitio no puede resolver el caso:

| Minuta | Cuándo se usa |
|---|---|
| **DINERO** | la donación entró en plata pero no por el checkout del sitio — transferencia directa, consignación, o un pago por el enlace de Wompi que quedó sin guía |
| **ESPECIE** | la donación fueron bienes. El certificado del sistema **no cubre especie** a propósito |

Si la donación entró por el sitio y quedó `aprobada`, **no se usa minuta**: el
certificado sale de `/admin`, numerado, firmado y archivado, y queda registrado
en la base. La minuta es la excepción, no el camino.

## Generarlas

```bash
npm i docx --no-save                          # no es dependencia del sitio
node ops/minutas-certificado.js ~/Desktop     # o el directorio que quieras
```

Los `.docx` **no se commitean**. El repositorio es público y un documento
editable, listo para llenar y firmar, de una declaración rendida bajo la
gravedad de juramento no tiene por qué estar ahí. Se versiona el generador; los
documentos viven en el Drive. (`ops/` está en `.assetsignore`, así que tampoco
se sirve desde el sitio.)

## La numeración: un solo consecutivo (30 nov 2026)

**Hay un solo consecutivo, `CD-AAAA-NNN`**, y su registro es la hoja «Registro
de certificados de donación» de Drive. El bloque `CD-2026-900001` que decía
aquí antes nunca se usó: los certificados a mano salieron como `CD-2026-001` en
adelante, y desde el 30 nov 2026 esa es la regla.

El riesgo de siempre sigue: dos sistemas que numeran lo mismo terminan emitiendo
el mismo número para documentos distintos (ya pasó con las guías de donación
entre D1 y la hoja de cálculo). Por eso **el panel reparte el consecutivo** y
la hoja no: la hoja no ve lo que emite el panel.

**Antes de redactar una minuta, se reserva su número en el panel** (0073): en
Aportes, «Hacerlo en Drive…» en la fila del aporte, o «Reservar un número para
Drive…» en la franja de certificados si el aporte no está en el panel (ahí se
pone el año de la donación: el número va por ese año, no por el de hoy). El
número queda gastado a nombre de Drive en la misma transacción, así que nadie
más lo toma, y el aporte deja de aparecer «por emitir». Después se anota en la
hoja, que sigue siendo el registro con los datos de cada certificado; los que
emite el panel también se anotan ahí.

«Registrar uno ya usado…» es solo para los certificados que se hicieron a mano
antes de esto (del `CD-2026-001` al `010`, que la 0073 ya descuenta del
numerador). Si el número salta muy adelante, el panel pide confirmarlo: un
dedazo quemaría un tramo de la serie. El panel emite con tres dígitos
(`CD-2026-011`); el `CD-2026-000001` viejo conserva su forma.

## Antes de firmar el primero de cada año

Los numerales **III.2** y **III.4** no son fórmulas: son afirmaciones de hecho
que se rinden bajo juramento.

1. **III.2** — que esté presentada la declaración de renta del año gravable
   anterior al de la donación.
2. **III.4** — que la calificación en el Régimen Tributario Especial esté
   **vigente**. La permanencia exige la actualización anual del registro web
   ante la DIAN; sin ella, «vigente» no se sostiene.

Si alguna no se cumple, el certificado no se firma todavía.

## Especie: el valor lo soporta el donante

El parágrafo 1 del art. 125-2 del E.T. obliga a certificar **el menor entre el
valor comercial y el costo fiscal** del bien. La Fundación no estima ese valor:
sale de la factura o el soporte que aporte el donante, y va renglón por renglón
en el Anexo 1. **Un renglón sin soporte se saca del certificado.** Ropa y
enseres usados, por regla, no entran.

La minuta de especie además exige el número del **acta de recibido**
(`AE-2026-…`). Sin acta firmada no hay certificado: es lo que prueba la entrega.

## No se corrige: se anula

Igual que en el sistema. Si aparece un error después de firmar, el certificado
se anula con constancia del motivo y se expide uno nuevo con el número
siguiente. El número anulado conserva su hueco.

## Por qué el texto no se edita en el `.docx`

El articulado es el mismo que arma `documentos.js`, y el **check #10 de
`validate.mjs`** compara las dos fuentes cláusula por cláusula: la sección III
completa, la IV, el aviso del art. 257 y la cláusula de expedición. Si alguien
cambia una y no la otra, el build falla.

Existe porque ya ocurrió lo contrario: los documentos del Drive decían
Art. 125 / 125% mientras el sitio decía Art. 257 / 25%, y convivieron meses sin
que nadie lo notara. **Para cambiar el articulado hay que cambiarlo en los dos
archivos, y con la Revisora Fiscal.**
