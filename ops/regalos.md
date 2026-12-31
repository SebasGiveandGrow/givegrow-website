# Regalos de diciembre — cómo se opera

Página pública: `/regalos`. Pantalla del equipo: `/admin/regalos` (con Access,
en el mismo dominio que el panel). Tablas: `migrations/0048_regalos.sql`.

La campaña nace en **borrador**: la página dice «muy pronto» y no muestra a
ningún niño hasta que alguien la abra desde `/admin/regalos › Campaña y valores`.

## Lo que hay que llenar (sin tocar código)

1. **Valor por tipo de regalo**, en pesos y en dólares. Un regalo no se publica
   mientras su tipo no tenga los dos valores. Los dólares son números redondos,
   no una conversión de la TRM.
2. **Fundación aliada de EE. UU.**: nombre y enlace de donación. Si su pasarela
   acepta la referencia o el monto en la URL, se escriben `{ref}` y `{usd}`
   donde van. Sin aliada, la página no ofrece pagar en dólares.
3. **Fecha de entrega** de cada zona y **último día para donar**.
4. **La hoja de terreno**: la que reciben las fundaciones («Regalos de
   diciembre 2026 · Formato para fundaciones», en Google Sheets) tiene las
   mismas columnas que la plantilla de `Cargar la hoja`. Se descarga la
   pestaña «Niños» como CSV. Primero se revisa (no guarda nada) y después se
   guardan las filas sanas. Una fila repetida no entra dos veces, y la fila de
   ejemplo de la hoja se rechaza sola.
   - `numero` es el número de la fundación (1, 2, 3…), único en la zona. Con él
     nombran la foto y la autorización. Es obligatorio si la columna existe.
   - `asentimiento_nino`: si al niño se le explicó y estuvo de acuerdo. Con
     «no» el niño se guarda pero no se publica, aunque el acudiente haya firmado.
5. **Foto y autorización firmada** de cada niño: una por una desde la fila, o
   todas en lote en `Cargar la hoja › 3`, tal como las manda la fundación:
   `uribia-12.jpg` (foto) y `uribia-12-autorizacion.pdf` (o .jpg). También sirve
   el código del sistema (`URI-0012.jpg`). Tildes, espacios y guiones bajos dan
   igual (`Medellín_3-Autorización.pdf`). Lo que no corresponde a ningún niño se
   lista al final sin subirse.
6. **Publicar**: filtrar, seleccionar y aplicar «Publicar». Lo que no cumple
   (sin autorización de datos, sin asentimiento del niño, sin valor, sin talla
   en ropa o calzado) se queda en borrador y la pantalla dice por qué.
7. **Abrir la campaña.**

## Las reglas que no hay que romper

- Nombre completo, acudiente, teléfono y comunidad **nunca** salen de
  `/admin/regalos`. La página pública solo ve nombre de pila, edad, zona, el
  regalo y su valor.
- La foto se publica **solo** con `autoriza_foto` marcado (lo que firmó el
  acudiente). Se guarda sin metadatos.
- **Si la familia retira la autorización** (o el niño, su asentimiento) con el
  regalo ya financiado, se desmarca en su ficha y el panel dice qué cambia antes
  de guardar. Desde ahí el donante lee «Ya no mostramos sus datos» en lugar del
  nombre, la edad y el deseo, en el seguimiento y en los correos que falten;
  sigue viendo el código, la zona, el recorrido y el acta. Los correos ya
  enviados no se pueden retirar, y el regalo se compra y se entrega igual: la
  lista de compras y la planilla conservan los datos. Una consulta nueva hacia
  un donante o un tercero toma los datos del niño de `NINO_HACIA_AFUERA`
  (`worker.js`), nunca de la columna. Desde el 24 dic 2026:
  - La bitácora dice qué autorización cambió y si el regalo volvió a borrador,
    con el código y sin el nombre.
  - Si un donante lo tiene apartado, el panel también pregunta. Si su pago
    llega, va a otro niño de la zona; si no queda ninguno, el aviso de «sin
    cupo» trae el código y el estado del regalo.
  - La casilla de la foto se desmarca sola: volver a autorizar los datos no la
    vuelve a publicar. El archivo sigue guardado hasta que se borra con «Quitar
    la foto», en la misma ficha. La autorización firmada no se toca: es la
    prueba de lo que se autorizó.
  - El nombre en la página no puede quedar vacío: se cambia por el de pila o por
    uno ficticio.
  - Un pedido sin pagar deja de mostrar los datos cuando ya no lo tiene apartado
    y la ficha salió de la página (campaña cerrada, zona entregada o regalo
    retirado). Quien sí pagó los sigue viendo.
  - **Revisa si el niño sale en la galería de la entrega** (`/regalos`). Sus
    fotos y videos no están ligados a ninguna ficha: desmarcar no los quita, y
    siguen a la vista con la campaña cerrada. Quitar uno son cuatro cosas en el
    mismo PR: el archivo de `img/regalos/`; su versión de celular en
    `img/regalos/m/` (en un video, su póster `.webp`); su línea en `index.html`
    (sección `rg-entrega`); y pasarlo a `retirados` en
    `ops/consentimientos-medios.json` (el check #25 falla si una entrada nombra
    un archivo que no existe). Eso lo quita del sitio, no del historial del
    repositorio, que es público.
- «Entregado» exige el número del acta (`AE-…`), creada en `/admin › Entregas`
  (desde el #752 se escoge de una lista; ver «Menos clics»). Desde el 23 dic
  2026 el acta tiene que ser **de esta campaña** (destino `navidad-2026`) y de
  una fecha que ya pasó: un acta de la brigada o con fecha futura se rechaza.
- **El acta de Regalos se publica sin fotos de niños.** Sus fotos salen en
  `/evidencia` sin pasar por ninguna autorización: nada de rostros reconocibles
  de niños, niñas o adolescentes, y nunca la planilla de firmas de los
  acudientes. La foto que se sube es la del acta firmada (o de los regalos
  empacados), no la de la entrega.
- Un pedido en pesos lo confirma Wompi; uno en dólares lo confirma una persona
  en `Pedidos` cuando la aliada reporta la donación con el número `RG-…`.
- Si un regalo ya lo había pagado otro cuando llegó un pago, la plata va a otro
  niño de la misma zona y se le avisa al donante. Si no queda ninguno, el
  pedido queda con «sin cupo», llega un aviso a `CORREO_AVISOS` y lo resuelve
  una persona (con «Financiar con fondo o empresa»).
- Con la campaña **cerrada** la página no muestra ni una ficha ni una foto (lo
  promete la autorización del acudiente): solo los árboles y el seguimiento de
  cada donante.

## Al terminar: cerrar la campaña y borrar los datos personales (0062, #740)

La Política de Privacidad (v1.3) promete eliminar los datos de los niños y sus
acudientes, las cartas y los videos **a más tardar seis meses después de la
última entrega**. Las actas de entrega se conservan.

`Campaña y valores › Datos personales al terminar` muestra la fecha límite:
seis meses de calendario desde la última entrega, contada con la **fecha del
acta** (si un regalo se marcó «Entregado» sin acta, cuenta el día del clic).
Si el día no existe en ese mes, toma el último del mes (31 de mayo → 30 de
noviembre). Por eso conviene marcar las entregas con su acta: marcarlas
semanas después no corre el plazo. Con la campaña cerrada y sin entregas
marcadas, el panel lo dice en vez de inventar una fecha.

**El orden, tal como lo exige el código** (todo en `/admin/regalos#ajustes`,
pestaña «Campaña y valores», salvo donde se dice otra cosa):

1. **Cerrar la campaña.** En la caja «Campaña»: Estado «Cerrada (solo
   seguimiento)» y «Guardar la campaña». Pasado el «Último día para donar», el
   público ya la ve cerrada (`regalosRecibe`), pero en la base sigue
   «abierta» hasta este paso. Desde el día siguiente al cierre, «Hoy» lo
   recuerda en «Esta semana» («Regalos: la campaña sigue abierta después de su
   cierre»). Mientras no esté cerrada, el botón «Eliminar los datos
   personales de la campaña» no se ve, y el servidor responde
   `409 campana_no_cerrada`.
2. **Que no quede nada por entregar ni por avisar.** Cada regalo financiado se
   marca primero «Comprado» (y, si aplica, «Despachado»); los comprados y
   despachados se marcan «Entregado» con su acta, y salen los correos a sus
   donantes; cada pedido «pendiente» se confirma o se anula (pestaña «Pedidos»,
   o `/admin › Transferencias` si fue al banco). Si queda algo, el botón frena
   con `409 entregas_pendientes` y dice qué: «Falta: N regalo(s) financiados por
   entregar; M pedido(s) por confirmar o anular; D donante(s) sin su correo de
   «Tus regalos llegaron»». Si hay un correo a medio enviar, también lo dice:
   se esperan 30 minutos. Ahí cuentan los pedidos posteriores a la entrega (ver
   su sección). La lista de compras, la planilla de entrega y ese correo
   necesitan los nombres: después del borrado, el correo ya no se ofrece ni
   sale. Solo si lo que falta ya no se va a hacer (un regalo perdido) se acepta
   «¿Borrar de todos modos?», y la bitácora lo anota («a sabiendas, con N
   regalo(s)…»).
3. **Bajar lo que necesite el informe.** «Bajar el recorrido para el informe
   (CSV)», en la caja «Datos personales al terminar» (ver «Menos clics»). Y lo
   que el informe de cierre o la conciliación con la aliada necesiten del
   deseo (por ejemplo, «12 bicicletas en Uribia»): después solo queda el tipo
   de regalo.
4. **Borrar.** «Eliminar los datos personales de la campaña» pide escribir
   `ELIMINAR`. Borra de R2 las fotos, las autorizaciones y los videos; borra
   cartas, firmas y el motivo con que se revisaron; borra nombres,
   acudientes, comunidad, el **deseo escrito y la talla**. De cada niño deja
   solo el código, la edad, el género, la zona, el **tipo** de regalo
   (juguete, ropa…) y su recorrido (lo que sostienen las actas y el
   informe). Queda en la bitácora. No se deshace, no se puede correr dos veces
   (`409 ya_eliminados`) y una campaña borrada ya no se puede volver a abrir
   (`409 datos_eliminados`).
5. **El mismo día, a mano, lo que vive fuera del sistema** (el botón no lo
   ve, y con la zona y el número local una ficha «anónima» se puede volver a
   identificar contra estas copias):
   - La hoja «Formato para fundaciones» en Google Sheets y sus copias;
     pedirle a cada fundación que borre la suya.
   - Los CSV descargados de «Niños», la «Lista de compras (CSV)» y los
     correos de noticias.
   - Las carpetas de fotos originales y recortadas (`~/Descargas/fotos-zona`,
     `/tmp/fotos-listas`) y la hoja de contactos.
   - Las etiquetas sobrantes y las cartas impresas que no se entregaron.

El recorrido (`regalos-recorrido.csv`) no hay que borrarlo: no lleva datos de
niños.

**El plazo en «Hoy».** Con la campaña cerrada y los datos sin borrar, «Hoy»
saca «Regalos: eliminar los datos de los niños» desde 30 días antes del plazo
(en «Esta semana», con la fecha exacta). Pasado el plazo sale «vencida», en
Urgente, y va al correo diario. Se apaga sola al borrar.

**Después del borrado no entra nada nuevo.** El enlace de seguimiento sigue en
los correos de los donantes, pero ya no deja escribir carta ni subir video; y
en el panel, editar una ficha, subir foto o autorización y asignar la bolsa
responden `datos_eliminados`.

**Un pago que llega a un pedido anulado** (la transferencia que entra después
de limpiar los pendientes) no financia nada: deja un incidente
`regalos-pago-anulado` y un correo a `CORREO_AVISOS` para decidir a qué niño o
a la bolsa va, y avisarle al donante.

## El recorrido

`publicado → financiado → comprado → despachado → entregado`. La lista de compras
(`Lista de compras (CSV)`) trae lo financiado que falta comprar, por zona, tipo
y talla. Los correos al donante salen al financiarse (uno por pedido) y al
despacharse y al entregarse (uno por donante); nunca uno por regalo. «Comprado»
no manda correo: con mil regalos el cupo diario de correo (1600) se guarda para
lo que el donante espera saber.

**«Despachado» y «entregado»: un correo por donante, una sola vez** (23 dic
2026, `regalosEnviarAvisos` y `regalosAvisarGrupo` en worker.js):

- **A quién.** Los pedidos del mismo correo y el mismo idioma van juntos. Con un
  pedido es el correo de siempre; con varios es uno solo, con todos los
  regalos, cada uno con su pedido `RG-` y su acta, y el enlace de seguimiento
  de cada pedido. Quien tiene pedidos en español y en inglés recibe uno en
  cada idioma. También le llega a quien aportó a la bolsa común, con los niños
  que pagó su aporte.
- **Cuándo.** Un pedido entra cuando su ÚLTIMO regalo llega a ese paso. Uno con
  un niño en Leticia y otro en La Guajira espera al de La Guajira, y entonces
  el correo trae los dos; mientras tanto su seguimiento ya muestra el de
  Leticia entregado. Los demás pedidos del mismo donante no lo esperan.
- **Cómo salen.** El lote mueve los regalos y no manda nada. Enseguida la
  pantalla manda los correos, de a 6 donantes por llamada (cada uno cuesta unas
  cinco subpeticiones y el plan gratuito de Workers da 50), y va diciendo cuántos
  faltan: «Enviando los correos… 6 enviados. Faltan N donantes. No cierres esta
  pestaña.».
- **Una sola ronda cuando hay varios lotes** (23 dic 2026). Con la casilla
  «Dejar los correos para el final (falta otro lote)», «Entregado» mueve los
  regalos y no escribe a nadie; sus donantes quedan pendientes. El último lote
  se aplica SIN la casilla y ahí salen todos, un correo por donante, cada regalo
  con el acta de su entrega. Se marca sola si en la zona quedan regalos aparte:
  con el botón de «Lo que sigue», con «Seleccionar los filtrados» y al escoger el
  paso en la lista. Quitada o puesta a mano, se respeta. Marcando casillas una
  por una no se marca sola; por ese camino, o si alguien la quitó, la pregunta
  empieza por «OJO: quedan N regalos aparte sin entregar…» (24 dic 2026).
  Si no hay otro lote, salen con «Enviar los avisos pendientes de «Entregado»».
- **Mientras diga «Enviando…», no se cierra la pestaña ni se aplica otro lote.**
  «Aplicar» queda apagado para Despachado y Entregado, y el navegador pregunta
  antes de cerrar. (Mientras dice «Aplicando…» está apagado en todos los pasos.)
  Si de todos modos se cierra, no se pierde ni se repite nada:
  «Hoy» lo recuerda («Regalos: donantes sin su correo de entrega») y, al volver,
  «Lo que sigue» dice a cuántos donantes les falta su correo y trae
  el botón «Enviar los avisos pendientes de «Entregado»». Uno que estaba
  saliendo justo en ese momento puede tardar 30 minutos en volver a la lista.
- **Por qué no se repite.** Antes de cada correo se reservan sus pedidos en la
  tabla `correos`: dos pestañas, o dos clics, no mandan dos. Queda una fila por
  pedido; la de los demás pedidos que iban en el mismo correo dice «(en el
  mismo correo de RG-…)».
- **Lo que no salió** queda con su motivo en `/admin › Sistema › Correos`, y ese
  donante sigue pendiente: se reintenta con el mismo botón, o allá con
  «Reenviar…», que manda el correo completo de ese donante. Al salir, el fallo
  viejo deja de contar en «Hoy». Si se le escribió por otro medio, «Marcar
  resuelto a mano…» lo saca de pendientes con todos los pedidos que iban en ese
  correo: no se vuelve a intentar. «Volver a la cola» lo trae de nuevo.

**La fecha que ve el donante es la del acta**, no la del clic: «Entregado»
guarda `entregado_en` = fecha del acta a mediodía de Colombia, y si la compra o
el despacho quedaron registrados después de esa fecha, los corre a la misma.

**Un acta no prueba la entrega de algo que se pidió después.** Si el pedido se
hizo después de la fecha del acta (día colombiano), «Entregado» lo rechaza y
dice por qué, y el resto del lote sigue. Si lo pagó la bolsa común, cuenta el día
en que se le asignó ese dinero. Ver «Pedidos posteriores a la entrega».

**Un acta con regalos entregados ya no se anula** (`409 acta_con_regalos`, y dice
cuántos): los donantes tienen ese número y un regalo entregado no cambia de acta.
Si lo que sobra es la foto, «Despublicar» la saca del sitio.

## La última milla: empacar y entregar (30 oct 2026)

En la lista de niños, con los niños **seleccionados** (los filtros y «Seleccionar
los filtrados» ayudan):

- **Etiquetas para empacar**: una por regalo financiado que todavía no se
  entrega, dos por fila, para recortar y pegar en el paquete. Llevan el código
  grande, el nombre de pila, la edad, la zona y la comunidad, el regalo con su
  talla, y si va con carta o video aprobados.
- **Planilla de entrega**: una hoja por comunidad, con el nombre completo del
  niño, el regalo, el acudiente y la casilla para su firma o huella, más quién
  entregó. Arriba: fecha, lugar, responsable y número del acta `AE-`. Es el
  soporte del acta: se archiva en la fundación y **no se fotografía para redes**.
- Lo que no tiene un regalo financiado sin entregar se queda fuera, y la pantalla
  dice cuántos.
- Después de la entrega: crear el acta en `/admin › Entregas` y marcar
  «Entregado» por lote, escogiendo el acta de la lista (ver «Menos clics»).
- «Etiquetas y planilla» imprime las dos juntas. Con el filtro «Comunidad»,
  las dos salen de un solo lugar.

## Menos clics (18–20 dic 2026, #752)

Todo en la pestaña «Niños y regalos», salvo donde se dice otra cosa. Ningún
dato de un niño va en la dirección ni en `localStorage`.

- **«Lo que sigue»** (arriba de la lista): una fila por paso —«Listos para
  publicar», «Por comprar», «Por despachar», «Por entregar»— con un botón por
  zona y su conteo («Medellín · 12»). Un clic filtra la lista, selecciona a
  esos niños y deja puesto el paso abajo: solo falta revisar y «Aplicar».
  «Por entregar» junta comprados y despachados y selecciona **toda la zona**
  (23 dic 2026; antes obligaba a ir comunidad por comunidad, y eso mandaba un
  correo por ronda al mismo donante). Si cada comunidad tiene su propia acta,
  se filtra por «Comunidad»; ahí, quien tenga un pedido en una comunidad y otro
  en la siguiente recibe un correo en cada ronda, nunca dos por el mismo pedido.
  «Por despachar» no aparece en una zona que ya pasó su fecha de entrega. Los
  regalos cuyo pedido es posterior a esa fecha quedan aparte, y la fila dice
  cuántos son (ver «Pedidos posteriores a la entrega»).
- **Comprar una zona:** con la zona filtrada, el botón dice «Lista de compras
  (CSV) · Medellín» y baja solo esa zona (`compras.csv?zona=`). Una zona que
  no existe es un 400 (`zona_desconocida`), nunca la lista entera.
- **El acta (AE-) y el egreso (EG-) se escogen de una lista**, con las 30
  más recientes no anuladas (las actas, solo las de destino `navidad-2026`;
  una en borrador lo dice). «Crear el acta en Entregas» abre el formulario con
  ese destino ya puesto, y al volver a la pestaña de Regalos la lista se
  actualiza sola. Cada opción dice número, fecha, sector y lugar
  (el acta) o concepto y total (el egreso), y cuántos regalos ya la usan
  («ya tiene 3 regalos»; un acta nueva dice «sin regalos todavía»). Siguen
  «Otra: escribir el número» y «Crear el acta en Entregas».
  El acta sugerida es la más reciente que nombra la comunidad de los
  seleccionados, o si no, la zona. Si el acta no nombra ni la comunidad ni la
  zona, el confirm empieza por «OJO: el acta es de otro lugar». Si su fecha no es
  la de la entrega de la zona, lo dice sin «OJO» («La entrega de Leticia figura
  el 8 dic y esta acta es del 18 dic.»): puede ser correcto. El confirm de
  «Entregado» dice la fecha que verá el donante y a cuántos donantes se les
  escribe («Correo: a N donantes, uno por persona y una sola vez.», y cuántos
  pedidos esperan a su último regalo). El acta, el egreso, la guía y
  el «quién» se limpian al cambiar de tanda, al aplicar y al cambiar de
  comunidad con el filtro en «Por entregar» (con otro estado se quedan). El
  servidor sigue validando cada código y devuelve los que no pasaron con su
  motivo.
- **Marcar casillas a mano** escoge el siguiente paso común, pero **nunca
  «Financiar con fondo o empresa»**: decidir de quién es el dinero es a
  propósito. Si el paso cambia solo, la pantalla lo dice. De comprados de una
  zona ya entregada, el paso es «Marcar entregado (con acta)», no «despachado».
- **Filtro «Comunidad»** (con cuántos niños tiene cada una; con un estado
  puesto, «28 de 72» = 28 en ese estado de 72 niños). La comunidad es
  un dato privado: vive en esta pantalla y en el papel.
- **Soltar fotos y autorizaciones:** en la caja «Suelta aquí…» (o «Escoger
  archivos») cada archivo va al niño que dice su nombre, con la misma regla
  de `Cargar la hoja › 3` (`uribia-12.jpg`, `uribia-12-autorizacion.pdf`,
  `URI-0012.jpg`). Nunca se sueltan sobre una fila: caer en la vecina subiría
  la foto a la ficha de otro. Antes de subir, un confirm dice qué va a quién y
  qué no se sube. Al terminar aparece «Publicar los N que quedaron listos»,
  solo con los niños cuyo lote subió sin error y que cumplen lo que el
  servidor exige para publicar.
- **Pestañas con dirección:** `#ninos`, `#cargar`, `#pedidos`, `#cartas`,
  `#embajadores`, `#ajustes`. Recargar no devuelve a «Niños y regalos», y
  «Hoy» lleva directo a la pestaña. «Pedidos · N por confirmar» y «Cartas y
  videos · N por revisar» avisan en la pestaña misma. Arriba, «Volver al
  panel».
- **Cuatro colas de Regalos en `/admin › Hoy`**, ninguna con datos de un niño
  (solo el pedido RG y su donante, la campaña o un conteo):
  - «Regalos: donantes sin su correo de entrega» (23 dic 2026): sus regalos ya
    están en «Entregado» y el correo no ha salido. Cuenta donantes, igual que el
    botón «Enviar los avisos pendientes», y lleva a `/admin/regalos`.
  - «Regalos: cartas y videos por revisar», solo de pedidos vivos (pendiente
    o pagado), en «Hoy», con «Revisar» → `#cartas`.
  - «Regalos: la campaña sigue abierta después de su cierre», en «Esta
    semana», con «Abrir» → `#ajustes`.
  - «Regalos: eliminar los datos de los niños», desde 30 días antes del plazo,
    con «Abrir» → `#ajustes` (ver «Al terminar»).
- **«Bajar el recorrido para el informe (CSV)»** (`regalos-recorrido.csv`, en
  `#ajustes`): cada regalo con código, zona, tipo, estado, pedido, vía,
  quién lo financió si no fue un pedido (fondo o empresa), las fechas de cada
  paso, egreso, guía o remisión, acta y fecha del acta. **No lleva** nombres,
  fotos, deseos, acudientes ni comunidad: es lo mismo que el borrado
  conserva, para tenerlo antes de borrar. Desde el 24 dic 2026 trae al final
  **moneda**, **valor_pagado** (el valor del regalo en su pedido, o lo que tomó
  de la bolsa; vacío si lo pagó una empresa o un fondo), **total_egreso** (en
  pesos; vacío si el egreso está anulado) y **regalos_en_ese_egreso**. El costo
  no se reparte entre los regalos: se dan los dos datos. Son cifras internas.

## Los regalos en las cuentas (24 dic 2026)

- El aporte de un pedido se guarda con modo «fondo» y sin `destino_id`, y eso
  **no se cambia**: de ahí dependen «Hoy», las actas y el rastreo. Las cuentas
  lo reconocen porque su guía está en `regalo_pedidos` (`REGALOS_DE_APORTE`, en
  worker.js). Una sola regla para el certificado, el recibo, `aportes.csv`, el
  Resumen, los reportes, la tabla y el filtro de Aportes, Transferencias, la
  ficha de la persona y el aviso interno.
- **La frase del numeral 6 del certificado y del recibo está en
  `REGALOS_DESTINO.destinacion`** y en ningún otro sitio. Se firma bajo
  juramento: la aprueba el fundador. El cajón de emisión la muestra antes de
  emitir. Un certificado ya emitido conserva la que tenía.
- **«Fondo de La Guajira» solo se dice cuando es seguro.** La bolsa fue común a
  las tres zonas hasta la mañana del 18 dic 2026; cuenta como fondo desde el
  19, y solo si ese dinero no se usó en una ficha. Lo demás dice «Regalos de
  diciembre 2026». El certificado y el recibo usan siempre la frase general.
- En **«Donaciones por fundación»** es una fila con clase «Campaña». «Entregado»
  son los pagos con todos sus regalos en «Entregado». De la bolsa cuenta igual
  lo ya asignado a una ficha (`regalo_bolsa_usos`); de lo que no se ha asignado
  no consta qué se entregó: va en la nota, con su monto, y en ninguna de las dos
  columnas.
- Una campaña nueva necesita sus propios nombres en `REGALOS_DESTINO`.

## Cartas, videos y noticias (0049)

- El donante puede dejar **una carta y un video** (de 30 s a 1 min, hasta 90 MB)
  por pedido. Se graban desde el teléfono o se suben, al pagar o después desde
  el enlace de seguimiento, mientras ningún regalo del pedido se haya entregado.
- **Nada se entrega sin revisar.** En `/admin/regalos › Cartas y videos` se
  aprueba o se rechaza. Rechazar pide decir por qué: el motivo le llega al
  donante para corregirlo. Cambiar la carta o el video la vuelve a poner en
  «por revisar».
- «Imprimir cartas aprobadas» saca una hoja por regalo financiado. La lista de
  compras marca qué regalos llevan carta o video.
- El video nunca se publica: solo lo sirve `/admin`, y el equipo lo muestra en
  la entrega (se puede descargar desde la tarjeta).
- **Noticias:** la casilla nace desmarcada (Ley 1581). Quien la marca queda en
  «Correos que autorizaron noticias (CSV)». Al escribirles, cada correo tiene
  que decir cómo retirar la autorización.

## Embajadores (0051)

- En `/admin/regalos › Embajadores` se crea uno con su nombre (el código sale
  solo, o se escribe). Su enlace es `/regalos?emb=CODIGO`.
- El pedido que entra por ese enlace guarda el código, aunque la persona
  navegue por el sitio antes de pagar (se recuerda en la pestaña).
- La pantalla cuenta **pedidos pagados y regalos** por embajador. Nunca
  muestra quién donó ni cuánto, y no hay premio por monto.
- Desactivar uno no rompe su enlace: Regalos abre igual, pero ya no cuenta.
  El código no se cambia, porque ya está en lo que la persona compartió.

## Lo que empuja la meta (bloque 2, nov 2026)

Salen de la investigación de mejoras del 24 oct 2026. Ninguno necesita datos
nuevos: leen la meta, la fecha de cierre y la de publicación que ya existen.

- **«Faltan N luces»** bajo cada árbol, y **los días que quedan** arriba, con
  el último día para donar de `Campaña y valores`. El servidor los cuenta en
  hora de Colombia (`quedan_dias`, 0 = hoy es el último).
- **Compartir**: cada tarjeta libre y la campaña entera. En el celular abre el
  menú del sistema; en el computador, WhatsApp Web. El texto dice edad, zona y
  deseo, **nunca el nombre**; el enlace (`/regalos?n=URI-0001`) abre esa
  tarjeta primero. Si ya la tomó otra persona, la página lo dice y muestra los
  que siguen esperando en su zona. La vista previa es la de la campaña, sin fotos.
- **«Regala a quien más lleva esperando»**: entre los libres que cumplen los
  filtros puestos, el que se publicó primero; el mismo día, el de más edad.
- **Las reglas si algo cambia** (pago doble, niño que ya no puede recibir,
  regalo más barato, zona sin nadie esperando) están en «Cómo funciona», a la
  vista desde antes de abrir.
- **La membresía se pide en el correo de «entregado»**, no al pagar: llega con
  el acta en la mano. Una invitación sin cifras.


## Regalos en especie por zona (0064, 12 nov 2026)

Cuando llegan regalos que no son de un niño en particular (los 250 que Sebas
consiguió para La Guajira), se anotan en `/admin/regalos › Zonas › En especie`.
Cuentan como financiados: encienden luces del árbol y bajan el «faltan N luces»,
y bajo el árbol sale «de ellos, 250 en especie». No tienen ficha, pedido ni
donante en la página, y no cuentan como entregados: la entrega se prueba con su
propia acta en `/admin › Entregas`. Va de 0 a la meta de la zona.

## Encuadrar las fotos en el rostro (`ops/encuadrar-fotos.swift`)

Las fundaciones mandan fotos de cuerpo entero y la tarjeta las recorta en 4:3
por el medio: se pierde la cabeza. Antes de subir una tanda, encuadrarlas:

```bash
swiftc -O -o /tmp/encuadrar ops/encuadrar-fotos.swift
/tmp/encuadrar ~/Descargas/fotos-zona /tmp/fotos-listas --hoja /tmp/hoja.jpg
```

Busca la cara con Vision de macOS (en el equipo, nada sale), recorta en 4:3 de
la cabeza al pecho y arma una hoja de contactos para revisarlas antes de
subirlas por `Cargar la hoja › 3`. Lee JPG, PNG y HEIC. Si no encuentra cara,
deja la franja de arriba y lo dice: revisar esas en la hoja. Las fotos ya
publicadas se reemplazan en R2 con la misma clave (`foto_key`), sin tocar la base.

## La campaña dentro del sitio de la aliada (Positive Potential, 12 nov 2026)

Positive Potential (EE. UU., 501(c)(3)) recibe los dólares en
`positivepotential.org/donate` y le da el recibo para impuestos a quien se lo
pida directamente. Su formulario no tiene nota ni referencia: los pedidos en
dólares se asocian **por el correo del donante**. ~~La aliada avisa a Sebas y una
persona confirma el pedido en `Pedidos`~~ — desde el 17 nov 2026 (#692, 0067)
**la aliada los confirma o rechaza ella misma** en la pestaña «Regalos» de su
portal (`/portal`). Ve solo lo que ya es público de los niños y, de los
donantes, solo los de los pedidos que pasan por ella. Qué inscripción es la
aliada lo dice `regalo_campanas.aliada_inscripcion`, que se pone con un
`UPDATE` en la consola de D1 (el id no va en el repo).

Desde el 22 dic 2026 la tabla trae también la foto de cada niño que la tiene
autorizada, y un clic la abre en grande con sus datos públicos. Sale de
`/api/portal/regalos/foto/<codigo>` (solo la aliada, `no-store`), que sirve
también las de una zona ya entregada; la ruta pública solo sirve las de la
vitrina. Pasado el cierre de la campaña no sirve ninguna.

Además muestra la campaña completa en su sitio: `/regalos?incrustado=1` dentro
de un marco (bloque listo para pegar en `ops/regalos-incrustar.html`). Ahí la
página va sin menú, pie ni botones flotantes, le avisa su altura al sitio y el
pago en pesos se abre en una pestaña nueva. Solo los dominios de
`REGALOS_MARCOS` (worker.js, y la misma lista en js/regalos.js) pueden
mostrarla. Los datos bancarios de la aliada no se publican: no hacen falta para
`/donate` y a la vista invitan al fraude.

## Otras formas de pagar, la bolsa común y los idiomas (nov 2026)

Resumen para ubicarse; el detalle está en las migraciones y en `worker.js`.

- **Directo al banco** (#708, 0070): transferencia a la cuenta de Give&Grow,
  en pesos. Entra a la bandeja de transferencias por verificar y nadie la da
  por pagada sin contrastarla contra el extracto.
- **PayPal** (#708, 0070): en dólares, con la API de pedidos; cada pago lleva el
  número RG y se confirma solo. `via` dice la moneda y `canal` por dónde
  (`banco`, `paypal`, o NULL para el camino de siempre: Wompi en pesos, la
  aliada en dólares).
- **Bolsa común** (#718, 0072): quien no alcanza un regalo completo aporta
  desde $20.000, US$5 o 5 € a una bolsa por moneda, sin apartar a ningún niño.
  Cuando la bolsa alcanza un regalo, el equipo lo financia en
  `/admin/regalos › Bolsa` con los aportes más viejos primero, y cada
  aportante recibe el aviso de a qué niño fue (`regalo_bolsa_usos`). La lista
  de aportes de la bolsa está en `/admin` desde el #724.
- **Euros** (#718, 0072): la página en francés cobra en euros por PayPal, con un
  valor fijo y redondo por tipo de regalo (`valor_eur`, no una conversión).
- **Idiomas**: español, inglés, sueco (#661, `i18n/sv.json`) y francés (#718,
  `i18n/fr.json`).
- **Regalo rápido** (#722, #723): botón en la portada de `/regalos`, tres pasos
  y directo al pago. Escoge a quien lleva más tiempo esperando, con desempate
  al azar (lo mismo que «escoge por mí»).

## Leticia entregada y el fondo de La Guajira (18 dic 2026)

Leticia se entregó el 8 de diciembre (513 regalos en el Amazonas, contando los
que no pasaron por la página). Desde ahí la página recoge solo para La Guajira.

- **Zona entregada = `regalo_zonas.fecha_entrega` ya pasó** (día colombiano).
  No hay otro interruptor, y no mira si hay acta: una fecha futura sirve para
  anunciar la entrega, pero ese día la página dice «Entregado» aunque el viaje
  se haya corrido. El panel lo pregunta al guardarla. Si el viaje cambia, cambia
  la fecha; si no es segura, escríbela después de entregar.
  Pasada esa fecha, `REGALO_LIBRE` deja a sus fichas
  fuera de TODO camino que toma un regalo (pedido, regalo rápido, bolsa y
  reemplazo), la página la pinta con todas sus luces brillando y «Gracias a
  quienes regalaron», y de sus fichas solo se ven las 24 de `REGALOS_VITRINA`
  (worker.js) que tienen foto, como «Entregado», 12 al azar y sin botón. La
  foto de cualquier otra ficha de esa zona responde 404. Todo esto sigue
  apagándose solo al cerrar la campaña, como promete la autorización.
- **El fondo general** (`REGALOS_FONDO`: Uribia, valor de un juguete) es la
  misma bolsa común (0072), sin fichas. La página suma a las luces de Uribia
  `floor(saldo sin asignar / valor del juguete)`, cada moneda con su propio
  valor (80.000 COP, US$20, 18 €). Solo en la vista pública: `/admin` ve los
  números crudos.
- **NO sumar a «En especie» los regalos que se compren con el fondo.** Ya
  encienden su luz por el saldo de la bolsa: anotarlos también los contaría
  dos veces. «En especie» es solo para lo que llega donado como regalo.
- **El fondo no se asigna desde `/admin › Bolsa`**: no hay fichas de Uribia, y
  las de Leticia ya no se pueden tomar. La plata se gasta comprando los regalos
  generales, con su egreso, y la bolsa queda con su saldo como registro de
  cuánto entró. El correo al aportante ya no promete un nombre de niño.
- **Cuando la campaña cierra, la página cambia sola** (23 dic 2026): desde el
  día siguiente al «Último día para donar» la portada dice «La campaña
  terminó.» y agradece, en los cuatro idiomas (`rgPortada`, en js/regalos.js);
  se van el fondo, el catálogo y «Cómo funciona», y quedan los árboles, la
  galería y el seguimiento de cada donante. La tarjeta pasa a «Lo que ya
  cerramos» en `/proyectos`; a la página se sigue llegando desde el pie. No hay
  que editar nada ese día.
- **Desde el 25 dic 2026 el HTML de la página ya nace cerrado**: es lo que lee un
  buscador, y lo que ve quien llega cuando la base no responde (con un aviso y el
  correo para escribir). Si la campaña está abierta, `rgPortada` pone los textos
  de la campaña cuando llega la respuesta. **Para la próxima campaña hay que
  revisar a mano:** los textos `rg.h1`, `rg.lead`, `rg.cerro.t` y `rg.cerrada` en
  los cuatro idiomas; la descripción para buscadores, que hoy dice que terminó
  (`ROUTE_META.regalos` en app.js y `RUTAS_INDEXABLES.regalos` en worker.js,
  iguales); y el botón del menú, que se quitó con su CSS: está en el commit
  `5dfa8674` (buscar `nlink-navidad` y `mnav-navidad` en index.html y
  styles.css). Con `data-evento-hasta="AAAA-MM-DD"` sale solo al pasar esa fecha.
- **La entrega de La Guajira, para quien aportó al fondo.** Al publicar el acta en
  `/admin › Actas de entrega`, su seguimiento la muestra sola si el destino es
  `navidad-2026`, el sector o el lugar dice «Uribia» o «La Guajira», y la fecha es
  de un día posterior al de su pago. No sale ningún correo: a esos donantes hay
  que escribirles a mano.
- **La «Fecha de entrega» de Uribia se escribe cuando ya se entregó, no antes.**
  Está en `/admin/regalos › Campaña y valores`, en la fila de Uribia, con su botón
  «Guardar». Desde la fecha escrita, la página dice «Entregado el …» y ALMA
  responde que los regalos se entregaron, haya acta o no. Si se puso una fecha
  prevista y el viaje se aplaza, hay que cambiarla o borrarla antes de que llegue.
  Mientras esté vacía, ALMA dice que todavía no hay una entrega registrada, aunque
  el acta esté publicada.
- **Las fotos y videos de la entrega** están en `img/regalos/` (videos sin
  metadatos ni GPS, recodificados con `ffmpeg -map_metadata -1`), registrados
  en `ops/consentimientos-medios.json`. Al terminar la campaña siguen siendo
  evidencia pública: no son fichas.

## Pedidos posteriores a la entrega (23 dic 2026)

La página siguió ofreciendo fichas de Leticia unos días después de su entrega
del 8 de diciembre (se corrigió el 18, #747). Los pedidos hechos en esos días
están pagados y sus regalos siguen en «Financiado», pero el acta del 8 no prueba
que esos llegaron: con ella, el donante leería «entregado» de algo que pidió
después.

- **Cómo se ven.** Quedan aparte. En «Lo que sigue», el botón de la zona no los
  cuenta y al lado dice «N quedan aparte: su pedido es posterior a la entrega
  del 8 dic.», con el botón «Verlos» (es el filtro de «Estado» «Pedido posterior
  a la entrega»). En la lista, su fila lleva «pedido del <día>, posterior a la
  entrega». «Seleccionar los filtrados» tampoco los marca, y lo dice; con ese
  filtro puesto, sí.
- **Qué deja hacer el sistema.** Marcados a mano, «Comprado» y «Despachado» los
  aceptan («Despachado» le escribe al donante). «Entregado» no los acepta con
  un acta anterior al pedido: si no pasa ninguno, la pantalla lo dice y no
  pregunta nada; si pasa una parte, la pregunta empieza por «OJO: no van a
  pasar…» y los correos esperan. El motivo dice el pedido, su fecha y la del
  acta. Con el acta de una entrega posterior al pedido sí pasan. Se compara el
  día en que se hizo el pedido, no el del pago. La única excepción es la casilla
  «Llegaron en esa misma entrega» (abajo). Un
  pedido ya pagado tampoco se puede anular desde el panel.
- **Lo que decide es qué día llegó ese regalo al niño.** Si fue otro día, después
  del pedido, se registra el acta de ese día. Si fue en la misma entrega de los
  demás (el donante lo escogió cuando el niño ya lo tenía), **no se registra un
  acta con otra fecha**: sería un documento falso, y su número le llega al
  donante. Se escoge el acta de esa entrega y se marca **«Llegaron en esa misma
  entrega, antes del aporte»** (31 dic 2026, decisión de Sebas). La casilla solo
  sale con uno de estos regalos seleccionado, y solo vale con el acta del día en
  que figura la entrega de su zona. El donante lo lee en su correo y en su
  seguimiento: el regalo ya se había entregado ese día y su aporte quedó asignado
  a él. La bitácora lo anota.
- **Qué se hace con cada uno lo decide Sebas.** Los tres de Leticia se
  entregaron (Sebas, 23 dic 2026) y se avisan en la misma ronda que los demás;
  falta confirmar qué día: ver «El segundo lote», abajo. Mientras no se decida, se
  dejan en «Financiado». Si ese donante tiene otros pedidos que sí se entregaron, su
  correo sale con esos y no menciona el que falta.
- **Frenan el borrado de los datos.** Mientras sigan sin resolverse, «Eliminar
  los datos personales de la campaña» responde «Falta: N regalo(s) financiados
  por entregar…» (`409 entregas_pendientes`). Conviene resolverlos antes del
  plazo de la Política, no el último día.

## Registrar la entrega de Leticia (8 dic) en el sistema — paso a paso (23 dic 2026)

Es la primera vez que se marca «Entregado» de verdad, y es retroactivo: Leticia
se entregó el 8 de diciembre y sus regalos siguen en «Financiado». **El paso 3
le escribe a cada donante y no se deshace.** `ops/probar-regalos-entrega.py`
prueba el servidor con datos ficticios y un Resend de mentira: el lote, a quién
se le escribe, que no se repita aunque se pida dos veces a la vez, los pedidos
posteriores, y qué pasa si un correo se rechaza, se acaba el cupo o el registro
no se puede escribir. De la pantalla prueba qué queda marcado, qué pregunta y
cuándo escribe, pero no cómo se ve.

**0. Antes de empezar.**
- Que esta versión esté en producción (`node ops/en-produccion.mjs`).
- Tener a mano el acta en papel del 8 dic, ya firmada, escaneada o fotografiada
  (solo el acta: nada de fotos de niños ni de la planilla de acudientes).
- Unos minutos seguidos: el paso 3 no se deja a medias.
- En el computador. En el celular cabe, pero la barra de abajo ocupa media
  pantalla y del acta escogida solo se lee el comienzo.
- Preguntar **qué día se entregaron los tres regalos de los pedidos posteriores**.
  Los demás no dependen de esa respuesta; los tres, sí (ver el segundo lote).

**1. Crear el acta.** En `/admin/regalos`, pestaña «Niños y regalos», el
enlace «Crear el acta en Entregas» (aparece al escoger «Marcar entregado (con
acta)») abre `/admin` con el formulario «Registrar una entrega» y el destino
ya puesto. O directamente en `/admin › Actas de entrega › Registrar una
entrega`:
- **Destino**: `navidad-2026` (la lista lo ofrece como «Regalos · …»). Con
  cualquier otro, el paso 3 se rechaza.
- **Sector (ciudad)**: `Leticia` (así el acta se sugiere sola en el paso 3).
- **Fecha del acta (AAAA-MM-DD)**: `2026-12-08`.
- **Lugar (albergue o punto)**: el punto de entrega, sin direcciones de familias.
- **Fundación aliada del territorio**, **Familias que recibieron**: como diga el acta.
- **Recibido por (ROL y entidad, no una persona atendida)**: el rol, nunca el nombre de un acudiente.
- **Qué se entregó, por categorías**: «513 regalos de Navidad (juguetes, ropa…)».
- **Registrar**. Dice «Acta AE-… registrada como borrador…». Si además dice
  «Ningun aporte tiene el destino «…»…» (así, sin tildes), leer el destino que
  cita. Si no es `navidad-2026`, quedó mal escrito: se anula esa acta y se
  registra otra. **Si es `navidad-2026`, no se anula nada:** el acta sirve.
- En la fila del acta: **+ foto** (la del acta firmada; el cajón recuerda que
  esa foto se publica) y **Publicar**. Aquí vale lo mismo: si avisa que ningún
  aporte tiene ese destino y el destino es `navidad-2026`, no se anula.
- Se puede marcar entregado con el acta en borrador: el panel lo recuerda y se
  publica después. El donante ve el número en su correo y en su seguimiento,
  publicada o no; el sitio no tiene una página para buscar un acta por número.
- **Revisar la fecha y el sector antes del paso 3**: con regalos entregados, el
  acta ya no se anula.

**2. «Comprado» en lote.** Volver a `/admin/regalos` (la lista de actas se
actualiza sola al volver a la pestaña). En «Lo que sigue», fila «Por comprar»,
botón **«Leticia · N»**: ese botón, no los filtros. Si al lado dice que unos
quedan aparte, son los pedidos posteriores a la entrega: se dejan así. Abajo queda
«Marcar comprado» con los de Leticia seleccionados; el egreso es opcional («Sin
egreso por ahora»). **Aplicar**, un solo clic, pregunta, una línea por dato:

```
Marcar comprado: N regalos
Zona: Leticia
Regalos: LET-…

¿Seguir?
```

Aceptar. Queda «N movido(s).» y no sale ningún correo.

**3. «Entregado» en lote, con el acta.** En «Lo que sigue», fila «Por entregar»,
botón **«Leticia · N»** (otra vez el botón, no los filtros; ya no sale «Por
despachar» para Leticia). Quedan seleccionados los del paso 2, el paso **«Marcar
entregado (con acta)»**, el acta sugerida (la de sector «Leticia») y, como hay
regalos aparte, la casilla «Dejar los correos para el final (falta otro lote)»
marcada. Si no se sugiere el acta, escogerla en «Acta de entrega». **Aplicar**, un
solo clic, y leer la pregunta entera:

```
Marcar entregado (con acta): N regalos
Zona: Leticia
Comunidad: …
Acta: AE-2026-… · 8 dic 2026 · Leticia · … · sin regalos todavía
Fecha de entrega que verá el donante: la del acta, 8 dic 2026.
Correo: NINGUNO por ahora. Salen todos juntos con el último lote, o con «Enviar los avisos pendientes».
No se puede deshacer.
Regalos: LET-…

¿Seguir?
```

- El acta y su fecha tienen que ser las del paso 1. Si no se publicó, el acta dice
  además «en borrador»: también sirve. Si sale «La entrega de Leticia figura el 8
  dic y esta acta es del …», se escogió otra acta: Cancelar y escoger la del 8.
- **Si empieza por «OJO», Cancelar.**
  - «OJO: quedan 3 regalos aparte sin entregar. Si escribes ahora, quien tenga
    pedidos en los dos grupos recibirá dos correos…»: la casilla está sin marcar.
    Marcarla y volver a Aplicar.
  - «OJO: el acta es de otro lugar…»: se escogió la que no era.
  - «OJO: no van a pasar LET-…, porque su pedido es posterior a esta acta…»: se
    marcó a mano alguno de los que quedan aparte. Volver al botón «Leticia · N».

Aceptar. Mientras dice «Aplicando…», «Aplicar» está apagado: no hay que repetir el
clic. Al terminar dice «N movido(s).» (y, si el acta no se ha publicado, que sigue
en borrador) y «No salió ningún correo: N donantes quedan pendientes…». Si sale
«No se movieron…», recargar la página y mirar «Lo que sigue» antes de repetir
nada. **No tocar todavía «Enviar los avisos pendientes de «Entregado»»**, aunque
«Hoy» lo recuerde: por eso su pregunta también empieza por «OJO: quedan…».

**El segundo lote: los tres que quedaron aparte.** Depende de qué día los
recibieron los niños:

- **Otro día, después del pedido.** Se registra otra acta como en el paso 1, con la
  fecha real de esa segunda entrega, y se sigue abajo. Si fue el 17, el donante verá
  «Financiado» el 18 (el día en que se confirmó el pago) y «Entregado» el 17: es
  correcto, pero conviene saberlo antes.
- **El 8 de diciembre, con los demás** (lo que respondió Sebas el 31 dic 2026: van
  en la entrega general). No se registra otra acta:
  1. «Verlos» y «Seleccionar los filtrados». Queda «Marcar comprado». **Aplicar**.
  2. Otra vez «Seleccionar los filtrados»: queda «Marcar entregado (con acta)».
     Marcar «Llegaron en esa misma entrega, antes del aporte»: se escoge sola el
     acta del 8. **Aplicar**. La pregunta dice «3 regalos llegaron antes de su
     aporte (LET-…)»; si dice «OJO: no van a pasar», Cancelar.
  Al ser el último lote, ahí salen los correos de todos.

Con una segunda acta registrada (solo si fue otro día):
1. «Verlos» y «Seleccionar los filtrados». Queda «Marcar comprado». **Aplicar**.
2. Otra vez «Seleccionar los filtrados»: queda «Marcar entregado (con acta)» con la
   segunda acta. La casilla de los correos va SIN marcar. **Aplicar**. Ahora la
   pregunta dice «Correo: a N donantes, uno por persona y una sola vez.», que son
   los de los dos lotes, y al aceptar salen todos.

- Si dice «No se aplicó nada: no van a pasar LET-…, porque su pedido es posterior a
  esta acta…», la fecha del acta escogida es anterior a esos pedidos. No se registra
  otra solo para que pasen: se confirma qué día fue la entrega.
- Si los tres se entregaron en días distintos, cada día lleva su acta y su lote: la
  casilla va marcada en todos menos en el último.
- Después de «una sola vez.» puede decir «N pedidos esperan: les faltan regalos
  por entregar, y su correo sale cuando llegue el último.»: son de quienes
  también tienen un regalo en otra zona. Es lo correcto.

Primero sale el resultado del lote («N movido(s).» y cuáles pasaron). Debajo
empieza «Enviando los correos…»: **no cerrar la pestaña ni aplicar otro lote hasta
que diga «N correos enviados, uno por donante.»**.

Si se detiene, lo dice en ese mismo renglón, y siempre se sigue igual: con el
botón «Enviar los avisos pendientes de «Entregado»», que queda en «Lo que
sigue». A quien ya le llegó no se le repite.
- «No le salió a N donantes (RG-…).»: el motivo está en `/admin › Sistema ›
  Correos`. Si la dirección está mal escrita, reintentar no lo arregla: se le
  escribe por otro medio y ahí mismo «Marcar resuelto a mano…», que lo saca de
  pendientes.
- «Se acabó el cupo de correos de hoy: sigue mañana.»: el botón, al día
  siguiente.
- «La última tanda no envió ninguno, así que el envío se detuvo.» o «El envío
  se cortó…»: recargar la página y usar el botón.
- «No salió ninguno: falta la llave del servicio de correo.»: falta
  `RESEND_API_KEY` en Cloudflare. Con la llave puesta, el botón vuelve con todos.

**4. Comprobar.** En `/admin › Sistema › Correos`, abrir uno de los que acaban
de salir. Dice «Se envió a …»: el panel lo vuelve a armar para verlo, con el
enlace de seguimiento del donante, y abrirlo no lo manda otra vez. En ese
seguimiento:
- El primero de la lista suele ser el de un pedido posterior: «Comprado» y
  «Entregado» llevan la fecha de la segunda acta, con su número.
- Los del primer lote dicen «Comprado» y «Entregado» 8 de diciembre, con la primera
  acta. «En camino» va sin fecha, porque no se marcó «Despachado».
- Quien tiene pedidos en los dos grupos recibió un solo correo, con las dos actas, y
  cada pedido muestra la suya.

En `/admin/regalos`, «Lo que sigue» no debe dejar nada de Leticia en «Por comprar»
ni en «Por entregar», ni el botón «Enviar los avisos pendientes de «Entregado»».
