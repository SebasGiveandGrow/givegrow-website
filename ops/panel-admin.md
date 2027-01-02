# Panel `/admin` — configuración de Cloudflare Access

El panel muestra **datos personales de donantes** (nombre, correo, y a futuro
documento). Por eso no lleva autenticación propia: la protege **Cloudflare
Access**, que es gratis hasta 50 usuarios.

> ⚠️ **Corregido el 20 ago 2026.** Aquí decía «da inicio de sesión con la cuenta
> de Google Workspace de la fundación». **No hay ningún proveedor de Google
> configurado en esta cuenta** — comprobado ese día abriendo la pantalla de login
> real, que ofrecía un solo botón: «Cloudflare». Ver la sección de métodos de
> acceso más abajo.

**Está fail-closed:** mientras no se configure, `/admin` responde 503 y no sirve
un solo dato. No hay ventana en la que el panel quede abierto.

---

## Por qué no basta con "comprobar que la cabecera exista"

Access inyecta la cabecera `Cf-Access-Jwt-Assertion` en las peticiones que
autoriza. La tentación es comprobar solo que esté presente — y sería un agujero:
si Access no estuviera delante del Worker, **cualquiera podría mandar esa
cabecera a mano** y entrar.

El Worker verifica de verdad:

1. Descarga las llaves públicas del equipo (`/cdn-cgi/access/certs`, en caché 1 h).
2. Verifica la **firma RS256** del token con la llave del `kid` correspondiente.
3. Comprueba que el **`aud`** sea el de esta aplicación — sin esto, un token
   válido de *otra* aplicación de Access del mismo equipo serviría para entrar.
4. Comprueba el emisor y la expiración.

---

## ⚠️ LOS MÉTODOS DE ACCESO: lo que costó una jornada de piloto

Crear la aplicación y meter un correo en su política **no basta**. Falta decidir
CÓMO se autentica esa persona, y el valor por defecto cambió.

**Lo que pasó el 20 de agosto de 2026.** Se le dio acceso al triaje a la primera
ingeniera voluntaria, con su correo en la política correcta, y aun así no podía
entrar: Cloudflare le pedía **cuenta y contraseña**. La causa no era la política
ni la URL. Era que la aplicación ofrecía **un solo método de acceso:
«Cloudflare»** — es decir, iniciar sesión con una cuenta de Cloudflare, que ella
no tenía ni tiene por qué tener.

**La razón, de la documentación de Cloudflare:** desde el **18 de junio de 2026**
las organizaciones nuevas de Zero Trust nacen con el **proveedor de identidad de
Cloudflare** como método por defecto, y **el PIN de un solo uso ya NO se añade
automáticamente**. Esta cuenta se creó después de ese cambio.

### Habilitar el código por correo

**Zero Trust → Integrations → Identity providers → Add new identity provider →
One-time PIN.** No pide configuración.

`Integrations` es un menú distinto de `Access controls`. Esta ruta sale de la
documentación de Cloudflare, no de memoria — y conviene tratarla como lo que es:
la interfaz de un tercero, que puede volver a cambiar.

Después, que la aplicación lo acepte: en su sección **Authentication**, o marcar
**«Accept all available identity providers»**, o seleccionar el PIN además de
Cloudflare.

### Por qué el PIN importa para este proyecto y no es un detalle

Con «Cloudflare» como único método, **cada ingeniero voluntario tendría que
crearse una cuenta de Cloudflare** para poder evaluar. Con cien voluntarios eso
es fricción que abandona sola, y el proyecto ya decidió que los ingenieros pueden
tener correo de cualquier tipo —universidad, empresa o particular—, así que
tampoco hay regla por dominio que los agrupe. El código por correo es lo único
que escala sin pedirle una cuenta a nadie.

Si alguien usa un correo con filtro corporativo, hay que permitir
`noreply@notify.cloudflare.com` en su lista blanca.

### Cómo comprobar qué métodos ofrece una aplicación

**Sin depender de ninguna ruta de la interfaz, que es lo que falla.** Se pide la
ruta protegida, se sigue el `location` a la pantalla de Access y se mira qué
botones ofrece bajo «Sign in with:».

```bash
curl -s -D- -o /dev/null https://thegiveandgrowproject.org/triaje \
  | grep -i '^location'
```

Ese `location` lleva a `<equipo>.cloudflareaccess.com/cdn-cgi/access/login/…` y
su `kid` es el AUD de la aplicación — sirve además para confirmar que la ruta la
protege la aplicación que crees. **Ábrelo en un navegador y cuenta los botones.**
La página los pinta con JavaScript, así que `curl` no los ve: no hay atajo de
línea de comandos, y buscarlo fue perder el tiempo.

Con un solo botón «Cloudflare», nadie sin cuenta de Cloudflare va a entrar.

---

## Las dos aplicaciones, y una trampa de las políticas

    Panel Give&Grow      → /admin      · donantes, aportes, comprobantes
    Triage estructural   → /triaje     · casos de vivienda y fotos

**Las políticas de Access son reutilizables y se comparten entre aplicaciones.**
El 20 de agosto se añadió el correo de la ingeniera a una política llamada
«Emails Sebas@» que estaba pegada **a las dos**, así que por un rato tuvo acceso
al panel de los donantes y del dinero. Se resolvió con una política propia
—«Emails Triaje ING»— usada por una sola aplicación.

**La regla:** antes de añadir a alguien, mirar en la política cuántas
aplicaciones la usan (`Used by applications`). Si dice más de una, no es la
política que buscas: hay que crear una nueva para esa aplicación.

---

## Pasos (todos en el panel de Cloudflare)

### 1 · Entrar a Zero Trust
`dash.cloudflare.com` → **Zero Trust**. Si es la primera vez, pide elegir un
nombre de equipo: queda como `<equipo>.cloudflareaccess.com`. Anótalo.
El plan **Free** cubre hasta 50 usuarios; no hace falta pagar nada.

### 2 · Crear la aplicación
**Access → Applications → Add an application → Self-hosted.**

| Campo | Valor |
|---|---|
| Application name | `Panel Give&Grow` |
| Session duration | 24 horas está bien |
| Domain | `www.thegiveandgrowproject.org` |
| Path | `admin` |

Añade una segunda ruta para el JS del panel y para su API:

- `admin.js`
- `api/admin`

> Si Access solo protege `admin` y no `api/admin`, la página cargaría pero sus
> datos quedarían sin proteger. El Worker los rechazaría igual —verifica el token
> en cada endpoint— pero es mejor que Access también los cubra.

### 3 · Política de acceso
**Add a policy** → Action: **Allow** → Include: **Emails** → `sebas@thegiveandgrowproject.org`
(y cualquier otro correo que deba entrar).

Con eso, quien no esté en la lista no llega ni al Worker.

### 4 · Copiar el AUD
En la aplicación creada → **Overview** → **Application Audience (AUD) Tag**.
Es una cadena hexadecimal larga. No es secreta, pero sí específica de esta
aplicación.

### 5 · Configurar las dos variables
Se las paso yo a `wrangler.toml`, o las pones tú desde
Cloudflare → Workers → `givegrow-website` → Settings → Variables:

```
ACCESS_TEAM_DOMAIN = <equipo>.cloudflareaccess.com
ACCESS_AUD         = <el AUD tag>
```

No son secretos: identifican la aplicación, no autorizan nada por sí solos.

---

## Dar acceso a un ingeniero SIN tocar el dashboard (desde el 29 ago 2026)

**Marcar «verificada» en `/admin` es el acto completo.** No hay que añadir su
correo a ninguna política: la política del triaje tiene una regla de **External
Evaluation** que le pregunta al sitio, y el sitio responde desde la base.

    la persona se postula  →  entra sola a `inscripciones`
    alguien comprueba su matrícula en el COPNIA
    marca «verificada» en /admin  →  YA PUEDE ENTRAR

**La regla exacta**, por si hay que auditarla: entra si su `matricula_verificada`
es 1 **y** su postulación no está `archivada` ni `rechazada`. Lo segundo importa:
**archivar a alguien le quita la entrada** sin que haya que acordarse de
desmarcar también el interruptor.

⚠️ **`estado` y `matricula_verificada` NO son lo mismo.** `estado` es el paso en
la bandeja (`nueva` → `en_revision` → `aceptada` → `archivada`) y **no abre nada**.
Quien mire `estado` para saber si alguien tiene acceso se va a equivocar: ya pasó.

### Cómo está montado, y qué NO hay que deshacer

| pieza | dónde |
|---|---|
| la clave privada | secreto `ACCESS_EVAL_JWK` del Worker (un JWK en JSON) |
| la pública | **se deriva** de la privada; no se guarda aparte |
| lo que Access llama | `https://thegiveandgrowproject.org/api/access/evaluar` |
| las claves | `https://thegiveandgrowproject.org/api/access/claves` |
| la política | **«Emails Triaje ING»**, con DOS Include |

1. **Las dos rutas son públicas a la fuerza.** Las llama Cloudflare, no un
   navegador con sesión. Detrás de Access serían un bloqueo mutuo.
2. **El Include de correos a mano SE QUEDA.** Los Include se combinan con OR. La
   documentación de Cloudflare no dice qué pasa si nuestro endpoint se cae, y su
   código de referencia responde 403 ante cualquier error — que la regla lee como
   «no pasa». Si lo nuestro falla, quien ya entraba sigue entrando.
3. **La clave vive en un secreto y no en KV**, al revés que el ejemplo de
   Cloudflare, que la genera al vuelo. Así ningún endpoint puede acuñar una clave
   nueva y dejar de coincidir con la que Access ya conoce.

### Si hay que rehacer la clave

Un solo comando desde el repo; la clave privada no toca el disco:

    node -e 'crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]).then(k=>crypto.subtle.exportKey("jwk",k.privateKey)).then(j=>process.stdout.write(JSON.stringify(j)))' | npx wrangler secret put ACCESS_EVAL_JWK

Y se comprueba que la pública ya se sirve — y que **no lleva la parte privada**:

    curl -s https://thegiveandgrowproject.org/api/access/claves

Debe devolver un JWKS con un solo `kid` y los campos `kty, n, e, alg, use`. Si
aparece una `d`, hay una fuga y hay que rehacer la clave.

### Comprobarlo sin molestar a nadie

Un token que no es de Access debe recibir una negativa **firmada**:

    curl -s -X POST -H "content-type: application/json" \
      -d '{"token":"basura"}' \
      https://thegiveandgrowproject.org/api/access/evaluar

Devuelve `{"token":"..."}` cuyo contenido es `success:false`. Que responda con un
token y no con un error es la señal de que la clave está cargada.

## Cómo saber que quedó bien

| Comprobación | Esperado |
|---|---|
| Abrir `/admin` sin sesión | Access pide iniciar sesión con Google |
| Abrir `/admin` con la sesión de Sebas | el panel carga y dice «Sesión de sebas@…» |
| `curl https://www.thegiveandgrowproject.org/api/admin/aportes` | **403** `no_autorizado` |
| `curl` con una cabecera `Cf-Access-Jwt-Assertion: falsa` | **403** `firma_invalida` |

Esa última es la importante: es la que demuestra que la cabecera no se puede
falsificar.

---

## Qué hace el panel

> Reescrita el 8 oct 2026 con la Fase 1 del panel (barra lateral, «Hoy» como
> bandeja de entrada, cajón lateral y vista previa de correos). La versión
> anterior describía siete pestañas que ya no existen.

**El armazón.** Una barra lateral fija, agrupada por área, y una barra superior
delgada con el buscador y la sesión. Se ve **una sección a la vez**, con su
cabecera —área, título, una línea de para qué sirve, lo que espera en ella y su
acción principal— y su propia dirección, que se puede guardar y que respeta el
botón de atrás. En el teléfono hay una barra fija abajo —Hoy, Aportes, Buscar,
Fundaciones y Menú— y la barra lateral completa se abre con «Menú».

**Cómo se ve, desde el 2 ene 2027.** Reglas para no volver a llenarlo de botones:

- **El menú es verde tinta y la hoja de trabajo es papel.** La sección abierta es
  una pestaña de papel que se une a la hoja. Solo llevan dibujo las de «Diario».
- **Un solo botón lleno a la vez.** En las filas de una lista el botón principal
  va teñido y se llena cuando el ratón o el foco llegan a esa fila; los demás no
  tienen borde hasta entonces. En la cabecera y en el pie del cajón sí va lleno.
- **El rojo es solo para lo vencido.** Un número del menú va relleno únicamente
  cuando hay algo pasado de plazo; si no, es un número a secas.
- **Los estados de una tabla son un punto con su palabra**, no una pastilla:
  lleno si ya está, hueco si falta.
- **El movimiento confirma, no adorna:** el cajón entra de lado, el aviso trae la
  línea del tiempo que queda para «Deshacer» (se detiene con el ratón encima) y
  una línea fina arriba dice que el panel está pidiendo algo. Con «reducir
  movimiento» en el equipo, nada de eso se mueve.

**«Atrás» cierra la ficha** (botón del navegador o gesto del teléfono) y deja la
lista donde estaba; antes sacaba del panel. Si hay algo escrito sin guardar, el
primero avisa y el segundo la cierra. Detalle en el comentario de `PASO`.

**El panel se pone al día solo.** Lo que tiene más de dos minutos se vuelve a
pedir al entrar a la sección o al volver a la pestaña, sin mover la página. No lo
hace con una ficha abierta ni con algo escrito o marcado en la lista
(`VENCE_LISTA`, `alVolver`). La hora del último dato está en «Hoy».

> **Menú por tareas desde el 29 oct 2026** (#645–#647). Los grupos dejaron de
> ser áreas (Finanzas, Alianzas, Personas…) y pasaron a ser lo que se hace con
> cada cosa. Las direcciones (`#finanzas/banco`…) no cambiaron. Tabla puesta al
> día con el menú de `worker.js` el 20 dic 2026.

> **Menú corto desde el 18 dic 2026** (#751), y **sin repetidos ni vacíos desde
> el 25 dic 2026**. Llegó a tener 48 enlaces, cinco de ellos repetidos, y casi la
> mitad llevaba a pantallas vacías. Ahora:
>
> - **Arriba, el bloque «Diario»**, siempre a la vista: Hoy, Aportes,
>   Transferencias, Contactos, Fundaciones y Tareas; y, en temporada, Regalos de
>   diciembre (abre su propia pantalla).
> - **Cada sección sale una sola vez.** Lo que está en «Diario» solo está ahí.
> - **«Revisar y aprobar» se unió a «Atender»**: las dos son alguien que espera
>   una respuesta nuestra.
> - **Lo que no tiene nada todavía no sale.** Está en «Sin usar todavía», al
>   final del menú (`#herramientas`), con para qué sirve cada cosa y su botón de
>   empezar. En cuanto una sección tiene una fila —o un pendiente— vuelve sola a
>   su sitio. Lo decide `VACIA_SI_FALTA` en `worker.js`; si esa consulta falla,
>   no se esconde nada.
> - **La Ruta confidencial se ve siempre igual**, sin insignia y sin esconderse:
>   el menú nunca dice si hay o no un reporte.
> - **Los seis informes del año son una entrada**; dentro se pasa de uno a otro
>   con sus pestañas.
> - **Los grupos se pliegan** con un clic en su nombre. Plegado, el grupo muestra
>   la **suma de sus pendientes**, en rojo si algo es urgente. Se abre solo el de
>   la sección en la que estás; lo que abres o cierras a mano se recuerda en ese
>   navegador. En el computador, «Atender» y «Cuidar el dinero» vienen abiertos;
>   en el teléfono, plegados.
> - **«Ir a…»**: escribir tres letras en el buscador encuentra cualquier sección,
>   esté o no en el menú.
> - Ninguna dirección cambió: los marcadores y los enlaces de correos viejos
>   siguen sirviendo.

| grupo | entrada (dirección) | qué hay dentro |
|---|---|---|
| Diario | Hoy (`#hoy`) | La bandeja de entrada: todas las colas, en tres franjas |
| | Aportes (`#finanzas/aportes`) | Todo lo que ha entrado, con su recibo, su certificado y su siguiente paso |
| | Transferencias (`#finanzas/transferencias`) | Lo reportado por transferencia, para confirmar contra el extracto |
| | Contactos (`#personas/contactos`) | Cada persona u organización con su ficha: dinero, carnet, red, voluntariado, correos, banco y notas (Fase 4) |
| | Fundaciones (`#alianzas/fundaciones`) | Cada fundación con su estado, contacto, acceso al portal, tema, documentos y donaciones |
| | Tareas (`#tareas`) | Lo que hay que hacer, con o sin alguien; «Esta semana» y la tabla (Fase 5) |
| | Regalos de diciembre (`/admin/regalos`) | Su propia pantalla, fuera del panel (ver `ops/regalos.md`). Fuera de temporada está en «Sistema y más» |
| Atender | Solicitudes a la red (`#alianzas/red`) | Quién quiere entrar: fundaciones, empresas, voluntarios, padrinos; y los mensajes de Contacto |
| | Bandeja de revisión (`#revisar`) | Todo lo que espera una decisión del equipo, de lo más viejo a lo más nuevo |
| | Quejas y sugerencias (`#quejas/ordinaria`) · Ruta confidencial (`#quejas/confidencial`) | Lo del formulario público, y aparte, solo para el punto focal de salvaguarda, los reportes de conductas inapropiadas |
| | Casas de Mira Mi Casa (`#mmc/casas`) | Casos de vivienda |
| | Ofrecimientos en especie (`#alianzas/ofrecimientos`) | Lo que llega por el formulario de la brigada |
| | Social Fest (`#alianzas/socialfest`) | Los contactos que llegaron del evento, con su puerta, su estado en Red y su próximo paso (Fase 4) |
| | Apadrinamiento (`#alianzas/apadrinamiento`) | Unidades que ofrecen las fundaciones: verificar costo, aprobar y publicar |
| | Indicadores de la red (`#meal/red`) | Lo que cada fundación mide, con fuente y corte. No se publica |
| Cuidar el dinero | Resumen (`#finanzas/resumen`) | El mes o el año: ingresos confirmados por medio, destino y tipo; egresos por categoría y centro; neto; donantes, membresías y certificados; mes a mes |
| | Banco (`#finanzas/banco`) | El extracto de Bancolombia importado: movimientos e importaciones · «Importar un extracto» |
| | Conciliar (`#finanzas/conciliar`) | Cada movimiento del extracto con lo que lo explica, con sugerencias |
| | Vencimientos (`#finanzas/vencimientos`) | Obligaciones tributarias y legales |
| | Egresos (`#finanzas/egresos`) | Registrar egresos, soportes y la descarga para el contador |
| | Proveedores (`#finanzas/proveedores`) | A quién se le paga |
| | Membresías y carnets (`#finanzas/membresias`) | Membresías de PayPal · carnets (también los de honor) · «Emitir carnet de honor» |
| | PayPal (`#finanzas/paypal`) | Donaciones del botón · avisos de PayPal sin registro |
| | Pagos sin aporte (`#finanzas/pagos`) | Cobros de Wompi sin guía y pagos sin guía registrados desde el extracto |
| Acompañar la red | Actas de entrega (`#entregas`) | Registrar, subir fotos, publicar |
| | Voluntariado (`#personas/voluntariado`) | Jornadas, de la convocatoria al cierre |
| | Dar y recibir (`#alianzas/dar`) | Lo que cada fundación ofrece y necesita, y los aportes entre fundaciones por confirmar |
| | Costos de impacto (`#alianzas/costos`) | El costo de una unidad de cada fundación. Al verificarla sale sola en la calculadora (0068) |
| | Tarjetas del HUB (`#alianzas/tarjetas`) | Lo que la fundación cambia de su ficha pública desde su portal. Al aprobarla, con el inglés, se publica sola (0069) |
| | Ingenieros (`#personas/ingenieros`) | La bandeja de Red filtrada a ingenieros y su matrícula |
| | Inspecciones en terreno (`#mmc/inspecciones`) | Visitas en terreno y el respaldo de un teléfono |
| Rendir cuentas | Informes del año (`#reportes/donaciones`, `donantes`, `fundaciones`, `voluntariado`, `mmc`, `banco`) | Seis informes anuales: pantalla, CSV e impresión (Fase 5; «Por fundación» llegó después) |
| | Indicadores MEAL (`#meal/indicadores`) | Los indicadores de Give&Grow con fuente y corte |
| | Documentos legales (`#legal/documentos`) | El archivo de la fundación con su vencimiento, los huecos de lo que siempre tiene que haber y los convenios firmados en línea (Fase 5) |
| | Board de Asesores (`#meal/board`) | Lo que se le manda al Board, que recomienda y no aprueba |
| | Boletín a donantes (`#cuentas/boletin`) | Noticias solo para quien autorizó recibirlas, por tandas y con enlace de baja (0061) |
| Sistema y más | Salud (`#sistema/salud`) | Embudo, señales de Wompi y del correo, operación del cron |
| | Correos (`#sistema/correos`) | Todo lo que el sitio intentó mandar · «Reenviar» lo que no salió (Fase 4) |
| | `/triaje` · `/admin/ruta` · `/firma` · `/admin/regalos` | Las pantallas que viven fuera del panel |
| (al final) | Sin usar todavía (`#herramientas`) | Las secciones que no tienen nada, con su botón de empezar |

Las direcciones viejas (`#dinero`, `#conta/sec-vencimientos`, `#sec-aportes`…)
siguen abriendo su sección: las llevan correos ya enviados.

**«Hoy».** Las colas salen de `/api/admin/salud?items=1`. Cada una trae su
conteo, desde cuándo espera la más vieja, cómo se arregla, su **franja**
(`bandaDeCola`: Urgente, Hoy o Esta semana) y sus **ocho filas más viejas**
(`ITEMS_POR_COLA`; eran cinco hasta el 18 dic 2026, y en diciembre la carta de
certificados o de transferencias se acababa a media mañana), que salen de la
misma consulta que el número (`itemsDeCola` + `ITEMS_COLA`). Lo que pase de
ocho sigue en «Ver todo (N)».
Dentro de cada franja manda el **peso** de la cola y después la fecha: ya no
sube primero todo lo vencido pesara lo que pesara. Donde el panel ya sabe
hacerlo, la acción está en la fila: confirmar una transferencia, emitir un
certificado, abrir un caso, «Ya la atendimos», marcar un vencimiento. Las
insignias de la barra lateral salen de esa misma respuesta (`COLA_MOD` dice de
qué sección es cada cola). El resumen diario por correo sigue igual: llama a
`adminSalud` sin filas.

Lo que cambió en «Hoy» del 18 al 19 dic 2026 (#749–#752):

- **«Transferencias sin verificar»**: la fila dice **«Cuadra con el extracto»**
  cuando la transferencia ya cuadra con un abono importado (el detalle, al pasar
  el ratón). Solo eso: el porqué de las que no cuadran es largo y se lee en su
  cajón.
- **«Donaciones dirigidas por entregar»**: cada fila trae directamente **«A
  distribución»** o **«Marcar entregada»**, según su estado, además de «Abrir».
- **«Certificados por emitir»**: si el aporte es en dólares o euros, la fila
  ofrece **«Hacerlo en Drive…»** en vez de «Emitir…» (ver «Certificados de
  seguido», abajo). Su «Ver todo» llega a Aportes con el filtro «Certificado:
  por emitir» puesto, no a la lista entera.
- **«Hoy» se recarga solo después de confirmar una transferencia.** Antes
  quedaba viejo.
- **El filtro de «Ver todo» ya no se queda pegado.** Aportes, Tareas y
  Documentos son una sola tabla para todo el panel: después del «Ver todo» de
  una cola, entrar a esa sección desde el menú seguía enseñando solo esa cola, y
  no se veía por qué faltaban filas. Ahora, al volver sin filtro en la
  dirección, los filtros quedan como estaban antes. Si cambiaste un filtro a
  mano entretanto, se respeta.
- **Tres colas de Regalos de diciembre**, sin ningún dato de un niño en la fila
  (solo el pedido RG y su donante, o la campaña): **«Regalos: cartas y videos
  por revisar»** (franja Hoy, sin plazo; solo de pedidos pendientes o pagados,
  con «Revisar»), **«Regalos: la campaña sigue abierta después de su cierre»**
  (Esta semana: sin cerrarla no se pueden eliminar los datos de los niños) y
  **«Regalos: eliminar los datos de los niños»** (sale 30 días antes del plazo
  de la Política, seis meses después de la última entrega; pasado el plazo,
  Urgente y al correo diario). Las dos últimas llevan «Abrir», a «Campaña y
  valores». Se apagan solas al cerrar la campaña y al borrar los datos.
- **«Certificados esperando firma» solo sale con la firma encendida.** Apagada,
  contaba para siempre todos los emitidos, ya enviados incluidos.

**Un solo número.** «Certificados por emitir» sale de `CERT_POR_EMITIR` en
`worker.js`, que usan «Hoy», la franja de Aportes y el resumen. Antes eran tres
consultas y tres cifras.

**El cajón y los avisos.** Detalle y formularios se abren en un cajón lateral,
no en `window.prompt`. Al terminar sale un aviso «Hecho», con «Deshacer» solo
donde existe la acción contraria (vencimientos, «Ya la atendimos», cerrar o
descartar un caso, archivar y reabrir).

**Antes de un correo, el correo.** Toda acción que le escribe a alguien de
fuera pregunta primero a `/api/admin/previa`, que arma los correos con **las
mismas plantillas** sin enviarlos ni anotarlos, y el cajón enseña a quién, con
qué asunto y qué dice. Cubre: mover una fundación (Aceptar, Visita hecha,
Iniciar convenio, Marcar vinculada), confirmar una transferencia (el recibo),
emitir y enviar un certificado (y reenviarlo, desde el 18 dic 2026), firmarlo cuando con esa firma sale, verificar
una matrícula y reenviar su aviso, reenviar el enlace del convenio, cerrar o
descartar un caso y, desde la Fase 2, conciliar con Wompi, emitir un carnet de
honor, subir el texto del convenio, el agradecimiento de una jornada y sus
encuestas. Si la vista previa falla, no se confirma.

**Fase 2 (oct 2026): Finanzas completa.**

- **Una sola tabla para todo Finanzas** (`tablaArmar` en `adminJS`): buscador,
  filtros, columnas que ordenan, páginas de 25/50/100, cabecera fija, fila de
  totales, un vacío dicho con palabras, y la fila abre el cajón con el detalle
  entero. **Aportes filtra, ordena y pagina en el servidor** (es la única que
  crece sin techo: cada intento de pago es una fila) y sus totales son del filtro
  entero; las demás llegan enteras y se filtran en el navegador (egresos y
  proveedores hasta `TOPE_LIBRO` = 2000 filas; las bandejas, `TOPE_BANDEJA`, y la
  tabla avisa si se cortó).
- **Las tres reglas viven en una expresión SQL cada una**, en `worker.js`, y las
  usan la lista, sus totales, el CSV y el Resumen: `MEDIO_APORTE` (Wompi tarjeta,
  Wompi transferencia Bancolombia, Wompi otro, PayPal, transferencia directa),
  `TIPO_APORTE` (único; mensual o anual; membresía = atada a una suscripción con
  cobro automático) y `FECHA_APORTE` (la fecha del dinero en día colombiano: la
  del extracto, si no la de la aprobación, si no la de apertura). Los nombres de
  persona salen de `ETIQ_FINANZAS`.
- **Solo se suma lo confirmado** (`APORTE_CONFIRMADO`). Un intento sin pagar o
  una transferencia reportada se cuentan, nunca se suman. **Pesos y dólares van
  por separado y no se convierten**: hasta esta fase la cifra de «pagados» sumaba
  los centavos de dólar de PayPal como si fueran pesos.
- **Resumen** (`GET /api/admin/finanzas?anio=&mes=`, `mes=0` = el año): cada cifra
  dice de dónde sale. Lo que entró sin guía (pagos de Wompi sin aporte, el botón
  de PayPal) y las transferencias sin verificar se dicen aparte, no se mezclan.
  Son **cifras operativas, no estados financieros**, y la pantalla lo dice.
- **CSV de aportes** (`GET /api/admin/aportes.csv`) con los mismos filtros de la
  tabla, en el mismo formato que el de egresos (punto y coma, BOM, fórmulas
  neutralizadas). La columna «Confirmado» separa el dinero de lo que no lo es.
- **Los aportes de Regalos no son «Fondo general»** (24 dic 2026): el CSV, el
  Resumen, los reportes, la tabla y el filtro dicen «Regalos de diciembre 2026».
  La regla y sus límites, en `ops/regalos.md` › «Los regalos en las cuentas».
- **Formularios en el cajón**: «Registrar un egreso» y «Emitir carnet de honor»
  viven ocultos en `#pn-formas` y `cajonForma` los mueve al cajón (conservan sus
  ids); al cerrar vuelven.
- **Ya no queda ningún `prompt`/`confirm`/`alert` en el panel.** Lo reversible se
  confirma con `confirmarSimple`, lo que pide un texto con `pedirTexto`, lo que
  destruye con `confirmarPeligro`; copiar un enlace que el navegador no deja
  copiar lo enseña seleccionado en el cajón. La ficha del convenio en línea pasó
  de una ventana aparte al cajón ancho.
- **Cinco vistas previas más** en `/api/admin/previa`: `conciliar` (el recibo y
  el aviso interno que salen si Wompi confirma), `honor`, `convenio-texto` (solo
  la primera subida avisa), `reconocer` (agradecimiento y certificado de
  voluntariado) y `encuesta` (empresa o fundación). El correo de la encuesta salió
  a `correoEncuestaActor` para que la vista previa use la misma plantilla.

**Lo que destruye va en rojo.** Suprimir, Anular (certificado, acta, egreso),
Descartar una transferencia, quitar una foto o una distinción: botón rojo y un
cajón que dice qué se destruye y pide el motivo cuando el servidor lo exige.

Las bandejas se cargan al abrir su sección, nunca todas de golpe.

**Lo que el panel NO puede hacer, a propósito:** mover estados de pago. Los
únicos que admite a mano son `en_distribucion` y `entregada` —está escrito en
`ESTADOS_MANUALES`, comprobado el 14 sep 2026—. Marcar un aporte como `aprobada`
solo lo hace el webhook de la pasarela. Si el panel pudiera hacerlo, la
trazabilidad dejaría de significar algo, que es justo lo que el sitio le promete
al donante.

Cada cambio manual deja rastro de quién lo hizo, en la tabla `consentimientos`
con tipo `auditoria`. Hoy el panel es de una sola persona; el día que sean dos,
«quién marcó esta entrega» es la primera pregunta.

### Varias filas a la vez (desde el 18 dic 2026, #749)

Sebas pidió menos clics: diez transferencias que ya cuadraban con el extracto
eran veinte clics iguales, y diez aportes de un mismo destino, cuarenta. Algunas
tablas ganaron **una columna de casillas**, «elegir todas» en la cabecera y una
barra encima con las acciones. Las reglas son las mismas en todas las tablas
(`tablaArmar` en `adminJS`, con `cfg.lote`):

- **Marcar una casilla no hace nada.** Cada acción abre primero un cajón con la
  lista exacta de lo que entra, y aparte, en «No entran», lo que no entra con
  su motivo.
- **Cada fila va al servidor por la MISMA ruta que su botón, una detrás de
  otra** (`loteSerie`), nunca en paralelo: los frenos del servidor contra el
  doble recibo se saltan en paralelo. El servidor vuelve a comprobar cada fila
  como si se pulsara sola.
- **Al final, el cajón dice cuáles pasaron y cuáles no, con el motivo.** Las
  que no pasaron quedan señaladas debajo de su fila y **sin elegir**: repetir el
  lote no las vuelve a mandar, se miran una por una en su cajón.
- **Solo se elige lo que se ve.** Al cambiar un filtro, lo que queda fuera de
  la vista se suelta. En Aportes, que pagina en el servidor, «elegir todas» pide
  100 por página y dice si aun así quedan más en el filtro.
- **Nada se preselecciona para descartar.**

**Aportes por entregar.** Con el filtro de Estado en «Pagados (confirmados)»,
«Pagado», «En distribución» o «Dirigidos y por entregar», la lista trae las
casillas y dos acciones: **«Pasar N a distribución…»** y **«Marcar N
entregadas…»**. Se sigue avanzando solo hacia adelante (`ESTADOS_MANUALES`): un
aporte «Pagado» que se marca entregado hace dos llamadas, primero a
distribución, y si la segunda falla el resultado dice que quedó «En
distribución». No le escribe a nadie y no se deshace desde el panel.

Antes de marcar entregados, **el cajón mira si cada destino tiene un acta
publicada** —la misma pregunta que hace el rastreo del donante— y, si alguno no
la tiene, lo dice y trae **«Registrar el acta de …»** con el destino ya puesto.
Se pueden marcar igual: el rastreo dirá «Entregada» sin evidencia debajo hasta
que el acta exista.

**En el cajón de un aporte, «A distribución» ya no lo cierra.** Se vuelve a
pintar con el estado nuevo y queda listo para «Marcar entregada».

### Certificados de seguido (desde el 18 dic 2026, #750)

Cada certificado era «Emitir…», «Emitir y enviar», «Listo» y vuelta a «Hoy», que
solo enseñaba cinco. **Siguen emitiéndose uno por uno**, revisando cada uno:
el documento se firma bajo juramento. Lo que desaparece es el ir y volver.

- **La cola.** Si el certificado que abres está entre los que piden
  certificado y faltan, en pesos, el botón dice **«Emitir y enviar (2 de 7)»** y
  al lado sale **«Saltar este»**. Al emitir, un aviso da el número con **«Ver
  PDF»** y el mismo cajón carga el siguiente, con sus datos y su vista previa.
  Al terminar: «Terminaste la tanda». Si el certificado queda esperando firma,
  si el correo no salió o si el servidor dijo algo, **no avanza solo**: esa
  pantalla hay que leerla, y trae «Seguir con el siguiente (GG-…)» y «Terminar
  aquí».
- **Sin atajo de teclado ni emisión en lote**, a propósito. El botón solo
  recibe el foco cuando la vista previa ya cargó y están el nombre, el documento
  y la ciudad.
- **Si falta el documento o la ciudad**, el cajón lo dice, pone el cursor en el
  primer dato que falta y ofrece **«Copiar mensaje para pedírselo»**: un texto
  para WhatsApp o el correo que solo lleva el nombre y la guía de ese donante (el
  panel no escribe correos a mano).
- **Filtro «Certificado: …» en Aportes**, dentro del mismo selector de Estado:
  por emitir (lo pidió), pedido en otra moneda (va a Drive), pagado y no lo
  pidió, emitido y sin enviar, emitido sin correo (entregar a mano), sin
  respaldo y hecho en Drive. Cada uno usa la misma condición que cuenta la
  franja (`CERT_FILTROS`), así que el número y la lista no se contradicen.
  Desde las cifras de la franja o desde el «Ver todo» de «Hoy», el filtro
  limpia la búsqueda y los demás filtros, para que la lista dé la misma cifra.
  Elegido a mano en el selector, se suma a los filtros que ya estén puestos: con
  una moneda o unas fechas elegidas, la lista puede dar menos que la franja.
- **Las cifras de los tramos de la franja de certificados son enlaces** que
  ponen ese filtro: por emitir, en otra moneda, emitidos sin enviar, sin correo,
  sin respaldo, pagadas que no lo pidieron y hechos en Drive. El cero no es
  enlace: no hay nada que ver. Las demás cifras son solo texto: las de las
  firmas (cuando la firma está encendida), «emitidos en total» y el próximo
  número de cada año.
- **El buscador de la tabla de Aportes encuentra los `CD-AAAA-NNN`**, del panel o
  de Drive: «el CD-… no me llegó» se busca así.
- **Confirmar una transferencia que pidió certificado** sigue en el mismo
  cajón: si están el documento, la ciudad y el nombre, pasa al formulario de
  emisión (que sigue pidiendo revisar y emitir). Si falta algo, lo dice, con
  «Copiar mensaje para pedírselo», «Ya los tengo: emitir…», «Crear tarea» y
  «Ahora no». Si no pidió certificado, ofrece «Siguiente transferencia (GG-…)».
- **«Reenviar…»**, en la columna del certificado, para el que ya salió y el
  donante dice que no le llegó. Va el **mismo** certificado, con el mismo número,
  al correo que el donante tiene hoy en su ficha, y antes de mandarlo se muestra
  el correo. No emite otro ni cambia la fecha del primer envío. Con la firma
  encendida exige las dos firmas. Queda en la auditoría.
- **Aportes en dólares o euros que piden certificado**: la minuta es solo para
  pesos (dice «M/cte.»), y antes el formulario entero se llenaba para que el
  servidor lo rechazara. Ahora ofrecen **«Hacerlo en Drive…»** (y «Ya tiene
  uno…»), y su cajón explica por qué y trae «Reservar número para Drive…».
- **El número reservado para Drive queda grande en el cajón**, con **«Copiar el
  número»** (antes era un aviso que se iba a los 20 segundos) y, sin aporte,
  «Reservar otro del mismo año». Reservar sigue pidiendo confirmación: el número
  queda gastado y no se devuelve. Sin aporte, **de enero a marzo propone el año
  anterior** si ese año ya tiene números (es cuando se certifica la renta del
  año pasado), y la ayuda dice el próximo número de cada año.

No cambió el texto del certificado ni el consecutivo.

### La ficha a un clic (desde el 18 dic 2026, #751)

Los cajones del aporte, del certificado y de confirmar transferencia traen
**«Ver su ficha»** (antes eran cuatro pasos: cerrar, «/», escribir el nombre,
Enter). La clave es la de la ficha: el correo en minúsculas o, sin correo, el
celular; sin ninguno de los dos no hay botón. La ficha abierta así trae
**«Volver al aporte»**. El buscador también cambió: ver «El buscador de la
barra», más abajo.

### Regalos de diciembre con menos clics (desde el 18 dic 2026, #752)

La pantalla vive en `/admin/regalos` y su manual es `ops/regalos.md`. Lo que
cambió para quien la usa:

- **«Lo que sigue»**, arriba de «Niños y regalos»: un botón por paso y por zona,
  con su conteo («Por comprar: <zona> · 12»). Los pasos son «Listos para
  publicar», «Por comprar», «Por despachar» y «Por entregar». Un clic filtra la
  lista, selecciona a esos niños y deja puesto el paso: falta revisar y
  «Aplicar». **«Por entregar» exige escoger antes la comunidad**: un acta va
  por comunidad, y «entregado» no se deshace y le escribe a cada donante. Al
  escoger la comunidad, quedan seleccionados sus niños.
- **El acta `AE-` y el egreso `EG-` se escogen de una lista** (antes se
  copiaban de otra pestaña). Cada opción dice fecha, lugar y cuántos regalos ya
  la usan, para ver si se está reutilizando. Queda la opción de escribir el
  número a mano, y el servidor lo sigue validando igual. **El acta sugerida es
  la más reciente que nombra la comunidad** de los seleccionados (o la zona, si
  no tienen comunidad registrada). Si son de varias comunidades no sugiere
  nada. Si escoges un acta de otro lugar, la confirmación empieza con **«OJO»**.
  El acta, el egreso y la guía de envío se limpian después de aplicar: no pasan
  a la siguiente tanda.
- **Filtro «Comunidad»**: la planilla y las etiquetas salen de un solo lugar.
  **«Etiquetas y planilla»** imprime las dos juntas. Sin niños seleccionados se
  imprime lo que muestra la lista, después de decir cuántas hojas y de dónde.
  La «Lista de compras (CSV)» baja solo la zona del filtro cuando hay una.
- **Fotos y autorizaciones soltando los archivos** en la zona de «Niños y
  regalos». Cada archivo va al niño que dice su **nombre de archivo** (la misma
  regla de «Cargar la hoja»), nunca a la fila sobre la que cae: caer en la fila
  vecina subiría la foto de un niño a la ficha de otro. Antes de subir se
  muestra a quién va cada uno, y los que no dicen de quién son no se suben. Al
  terminar aparece **«Publicar los N que quedaron listos»**, solo con los que
  subieron sin error y cumplen lo que el servidor exige para publicar.
- **Navegación.** Enlace **«Volver al panel»**. Las pestañas tienen dirección
  (`#cartas`, `#pedidos`, `#ajustes`…): recargar ya no devuelve a Niños, y «Hoy»
  lleva a la pestaña justa. En la dirección solo va el nombre de la pestaña,
  nunca un dato de un niño. Las pestañas avisan **«Cartas y videos · N por
  revisar»** y **«Pedidos · N por confirmar»**, y un pedido al banco trae
  «Confirmar en Transferencias».
- **«Bajar el recorrido para el informe (CSV)»**, en «Campaña y valores»
  (`/api/admin/regalos/recorrido.csv`), para tenerlo antes del borrado. Lleva
  código interno, zona, tipo, estado, pedido, egreso, guía de envío, acta, las
  fechas de cada paso y, desde el 24 dic 2026, la moneda, lo pagado, el total
  del egreso y cuántos regalos lo comparten. **No lleva nombres, fotos, deseos, acudientes ni
  comunidad.**

Los datos de los niños no van en direcciones ni en el almacenamiento del
navegador. No cambiaron el cierre ni el borrado.

### Una acción a la vista por fila (desde el 25 dic 2026)

El panel cansaba porque enseñaba todo a la vez. Desde esta ronda:

- **«Hoy» es una lista, no una rejilla de cartas.** Cada cola tiene su título, su
  número, su plazo y tres filas (si son cuatro, las cuatro); «Ver las otras N»
  abre el resto ahí mismo. Toda
  fila tiene al menos un botón que lleva a resolverla.
- **Los periodos vencidos de una misma obligación van en una fila** («Hecho en
  los 3…», «No aplicó en los 3…» y «Uno por uno»). Cada periodo se marca por
  separado y con la misma ruta de siempre: si uno falla, dice cuál.
- **En las tablas y las listas, el siguiente paso queda a la vista y lo demás en
  «Más».** Si solo hay una cosa más, va a la vista: «Más» ocuparía lo mismo. Lo
  peligroso sí se queda guardado.
- **«Marcar entregada…» pregunta antes, porque no se deshace.** Cambia lo que lee
  el donante. La pregunta mira si ya hay un acta publicada para ese destino y lo
  dice ahí, antes de marcar (`confirmarEntregada`).
- **«A distribución» va directo y deja «Deshacer»** en el aviso. El servidor
  acepta la vuelta solo desde «En distribución» y durante quince minutos
  (`deshacer: true` en `adminMoverEstado`); queda en la auditoría.
- **Nada se confirma con un doble clic.** El segundo clic caía en lo que el
  primero acababa de poner debajo del dedo. El segundo no cuenta si cae en otro
  control; lo que confirma, y el fondo, no responden el primer medio segundo; y
  un Enter sostenido no pulsa nada (`CLIC_EN`, `CONFIRMA`, `CAJON.desde`). En una
  tanda de certificados el medio segundo se cuenta desde que el siguiente está
  listo. Quien insiste sobre el botón que confirma sí lo logra, pero una ráfaga
  confirma una sola vez. Los botones hechos para pulsarse seguido van en
  `SEGUIDO`.
- **Lo escrito sin guardar no se pierde.** En las fichas de una casa, una
  fundación y un contacto, todos los botones esperan y dicen qué falta guardar,
  menos los que guardan, cierran o copian (`fichaFija`, `fichaEspera`,
  `NO_ESPERA`): un botón nuevo queda cuidado sin hacer nada más. Un «Deshacer» no
  repinta la ficha si estás escribiendo (`alDia`). Al guardar una parte de la
  ficha de una fundación, lo escrito en las otras sigue en su campo.
- **El error de una acción sale donde se pidió.** Si ese cajón ya se cerró o se
  abrió otro, va en un aviso (`errorDe`, `CAJON.n`). Una ficha que llega tarde
  tampoco reemplaza la que ya abriste (`cajonVivo`), y un certificado que termina
  de emitirse con el cajón cerrado va en un aviso con su PDF.
- **El cajón de un aporte propone en verde el mismo paso que su fila**
  (`pasoAporte`). Lo demás que se puede hacer queda al lado, sin verde.
- **El buscador no abre nada que no sea lo escrito.** Enter espera la respuesta
  si la lista todavía es la de antes (`busFresca`). Y entiende palabras que no
  son el nombre de la sección: «dian», «extracto», «rut», «certificado»
  (`BUS_PALABRAS`). Si hay una persona que se llama así, va primero; un egreso o
  una organización con ese nombre, no. Al abrir
  algo, la casilla queda vacía para la búsqueda siguiente.
- **Marcar una obligación deja «Deshacer»** en el aviso, igual en Vencimientos
  que en «Hoy».
- **Los filtros que casi no se usan están en «Filtros».** Si hay uno puesto, el
  botón dice cuántos.
- **En el celular las filas son tarjetas.** Los informes del año, los reportes y
  las tablas de los cajones siguen siendo tablas: se deslizan de lado.
- **«Visitada» en Casas pide qué se encontró.** El servidor ya lo exigía y el
  panel no lo preguntaba, así que el botón fallaba siempre. La marca no se quita
  desde el panel.
- **Reabrir una casa la devuelve a donde estaba** (visitada, o con su concepto),
  no a «En revisión»: así no vuelve a salir como casa que nadie ha abierto
  (`casoAntesDeCerrar`, que lo lee de la auditoría).
- **Una casa visitada sigue en «Conceptos escritos y sin avisar»** hasta que
  conste que la familia lo sabe: visitar no es contarle el concepto. Un concepto
  sin matrícula verificada detrás no sale ahí ni ofrece «Ya le avisé»: está en su
  propia cola, y todavía no se le cuenta a nadie (`SIN_RESPALDO`).
- **La ficha de una casa trae arriba su estado, su prioridad y el mismo paso que
  su fila** (`pasosCaso`), y al guardar o cancelar se vuelve a ella.
- **La ficha de una fundación dice en qué va su solicitud.** Si está nueva o en
  revisión trae el paso que sigue, con el correo a la vista si sale alguno; de
  aceptada en adelante no hay un paso único. Lo mismo sale arriba en la ficha de
  contacto.
- **Un acta sin fotos no ofrece «Publicar»** (el servidor nunca la aceptó): pide
  la foto.
- **Un documento registrado sin su archivo sigue a la vista** en Documentos
  legales, con «Subir el archivo…».
- **Los regalos pagados por PayPal ya no cuentan como «Avisos de PayPal sin
  registro».** Solo se excluyen `regalos pagado` y `regalos ya_pagado`; un monto
  distinto o un pedido que no cuadra sigue saliendo (`PAYPAL_SIN_CASA`).

### Lo que quedó fuera a propósito (dic 2026)

- **Crear un aporte desde un abono del extracto.** «Registrar como pago sin
  guía» sigue sin crear aporte, sin correo y sin certificado. Falta decidir
  cómo queda registrada la autorización del donante antes de que un abono
  pueda volverse aporte (y abrir la puerta a un certificado).
- **Emitir certificados en lote.** Es un documento jurado: se revisa y se
  emite uno por uno, aunque sea de seguido.
- **Un atajo de teclado propio para emitir.** Por la misma razón. Ojo: cuando
  la vista previa cargó y están el nombre, el documento y la ciudad, el foco cae
  en el botón «Emitir», y **Enter sobre ese botón lo pulsa**. Revisa antes de
  tocar Enter.

## Conciliar con el banco (Fase 3, oct 2026)

**Decisión del fundador (8 oct 2026): el extracto de Bancolombia es la cifra
que manda.** Lo que dicen Wompi, PayPal o el donante se compara con él, no al
revés. Para eso hay dos entradas nuevas en Finanzas, debajo de Resumen:
**Banco** (`#finanzas/banco`) y **Conciliar** (`#finanzas/conciliar`). Las
tablas viven en `migrations/0042_conciliacion_bancaria.sql`.

### 1 · Descargar el extracto de Bancolombia

> **Verifica estos pasos en tu Sucursal Virtual: el menú exacto puede ser
> distinto.** Están escritos de memoria de cómo suele verse, no copiados de la
> pantalla, y la interfaz de un banco cambia sin avisar.

1. Entra a la **Sucursal Virtual Empresas** (o Personas, según la cuenta) de
   Bancolombia.
2. Busca la cuenta de ahorros de la Fundación → **Movimientos** (a veces
   «Consultas → Movimientos de cuenta» o «Extractos»).
3. Elige el **periodo**: el mes entero (del 1 al último día).
4. **Descargar / Exportar** en **CSV** o «Texto». Si solo ofrece «Excel», sirve
   también: casi siempre es una tabla HTML con extensión `.xls`, y el panel la
   lee. Un `.xlsx` de verdad no: ábrelo en Excel y usa *Guardar como → CSV UTF-8*.
5. No edites el archivo antes de importarlo (Excel cambia fechas y números al
   guardarlo). Si tuviste que abrirlo, guárdalo como CSV.

### 2 · Importar

*Banco → Importar un extracto.* Pon un **nombre** para la cuenta («Bancolombia
ahorros»), **nunca su número**: el panel rechaza un nombre con seis dígitos
seguidos. Elige el archivo. Nada se guarda todavía:

- El panel detecta el separador (punto y coma, coma, tabulador o tabla HTML) y
  la codificación (UTF-8 o Latin-1), salta las líneas de encabezado del banco y
  **propone qué columna es qué** por sus títulos. Revísalas: fecha, descripción,
  referencia, oficina (opcional), el valor —una columna con signo, o débito y
  crédito por separado— y el saldo (opcional). Formato de fecha día/mes/año o
  mes/día/año; «Invertir el signo» si los cargos vienen positivos.
- Entiende los números como los escribe un banco colombiano: `1.234.567,89`,
  `-50.000`, `$ 1,234,567.89`, `(12.500)`, `50000.00`. Fechas `dd/mm/aaaa`,
  `aaaa-mm-dd` y `aaaammdd`.
- Enseña **«N nuevos · M ya estaban · K con error»**, los primeros renglones
  como van a quedar, los que tienen error (no se guardan) y si **el saldo
  cuadra renglón a renglón** con el valor. Si no cuadra, casi siempre es el
  signo al revés o débito y crédito cruzados: se arregla aquí, antes de guardar.
- Pide el **periodo que cubre el extracto** (propone el mes). Con él el Resumen
  sabe qué meses puede comparar con el banco, y se apaga el recordatorio.
- **Recuerda la elección por cuenta**: el mes siguiente, el mismo formato entra
  con las columnas ya puestas.

**Volver a importar no duplica.** Cada movimiento tiene una huella (cuenta,
fecha, valor, descripción normalizada, referencia, saldo y cuántas veces se
repite ese mismo renglón ese día). Un archivo que se solapa con el anterior
solo agrega lo nuevo. **Deshacer una importación** (columnas cruzadas, la cuenta
equivocada): desde su fila en «Importaciones», mientras nada de ella se haya
conciliado; si ya, primero se deshacen esas conciliaciones.

**Al terminar, el cajón no se cierra** (desde el 18 dic 2026). Dice cuántos
movimientos entraron y cuánto se explica solo: cuántos quedan sin conciliar en
total, cuántos se explican con Wompi, PayPal, egresos o gastos del banco, y
cuántas transferencias reportadas cuadran. Trae **«Conciliar lo que cuadra
(N)…»**, que lleva a Conciliar y abre el mismo cajón que «Aceptar todas las de
confianza alta…» (ver abajo). Si nada cuadra solo, el botón dice «Nada cuadra
solo». Antes era un aviso de seis segundos y luego ir a Conciliar a mano.

### 3 · Conciliar

*Conciliar* enseña los movimientos sin explicar, del más viejo al más nuevo,
con lo que **sugiere el servidor**:

| movimiento | se explica con | regla |
|---|---|---|
| abono | una transferencia directa confirmada | el mismo monto al peso, a ±3 días; suma si el nombre o la referencia aparecen en la descripción |
| abono | una transferencia **reportada** sin verificar | igual; aceptar abre «Confirmar transferencia» con el movimiento ya elegido y el recibo a la vista |
| abono | un **lote de Wompi** | los pagos aprobados de uno o varios días seguidos antes del abono; la diferencia es la comisión, y gana el grupo cuya comisión más se parece a la tarifa publicada (2,65 % + $700, más IVA) |
| abono que dice PAYPAL | los pagos de PayPal (en dólares) desde el último retiro | el banco da los pesos: esa cifra se reparte entre los pagos por sus dólares y es la cifra de PayPal en pesos, sin TRM inventada |
| cargo | un **egreso** | lo que salió de la cuenta (el neto, o el total si el banco pagó sin retenciones), a ±5 días; los cargos se reparten de una vez, por puntos |
| abono o cargo | **dejar fuera** | 4 por mil, cuota de manejo e IVA, rendimientos, traslados entre cuentas propias |

«Aceptar» guarda enseguida y sale un aviso con **Deshacer**. Abrir un
movimiento deja además:

- **Conciliar a mano:** buscar aportes, pagos sin aporte, donaciones del botón
  de PayPal o egresos, elegir varios, ver la diferencia que queda y asignarla a
  **Comisión de la pasarela** o **Ajuste** (con nota). Lo elegido más la
  diferencia tiene que ser exactamente el valor del movimiento, o no se guarda.
- **Dejarlo fuera** con su motivo (con «Otro motivo», la nota es obligatoria).
- **Registrar como pago sin guía** (solo abonos): un dinero que nadie reportó.
  Queda en «Pagos sin aporte» con quien pagó si se sabe, por dónde entró y su
  destino. **No crea un aporte, no envía ningún correo y no emite
  certificado.** Si quien pagó aparece y lo pide, eso sigue siendo a mano.
- **Deshacer**, desde el movimiento: vuelve a «sin conciliar» y, si de él salió
  un pago sin guía, ese registro se anula.

**Confirmar una transferencia** (Transferencias o «Hoy») busca en el extracto
importado un abono sin conciliar por el mismo monto a ±7 días. Si lo hay, «Usar
este» llena la fecha, el monto y la referencia con lo del extracto y lo deja
conciliado al confirmar. Si no, dice **«Aún no aparece en el extracto
importado»** y hasta dónde llega lo importado: no bloquea, porque el extracto
puede no estar importado todavía.

**«Aceptar todas las de confianza alta…»** (y «Conciliar lo que cuadra», al
importar) abre un cajón **en dos bloques** desde el 18 dic 2026:

1. **Sin correos:** lotes de Wompi, PayPal, egresos y lo que se deja fuera.
   Cada uno se guarda como si lo aceptaras desde su fila, y **un solo
   «Deshacer lo conciliado (N)»** los devuelve todos a «sin conciliar».
2. **Transferencias reportadas.** Antes no entraban; ahora entran **con su
   propia casilla, que viene SIN marcar**, porque confirmarlas le escribe al
   donante y no se deshace. El bloque dice cuántos recibos salen y a qué correo,
   y enseña uno de muestra; marcada la casilla, sin esa vista previa no se
   confirma. Sin marcarla, el botón hace lo de siempre y no le escribe a nadie.
   Solo entra una transferencia si cuadra con un solo abono **y** Conciliar
   también la sugiere para ese abono con confianza alta (aquí se busca a ±3
   días; en Transferencias, a ±7). Las demás se nombran aparte: las que cuadran
   pero el extracto no trae la referencia, las que aquí no salen sugeridas, y
   las que desmarcaste en Transferencias, que siguen desmarcadas aquí.

El bloque 1 va primero, y una transferencia cuyo abono ya se explica allí no
entra al 2. Lo que no cuadraba se queda en Conciliar para mirarlo a mano.

### Transferencias en lote: la columna «En el extracto» (desde el 18 dic 2026)

La tabla de Transferencias pone **lo que dijo el donante** («Según el
donante») junto a **lo que dice el banco** («En el extracto»), con tres estados
que calcula el servidor (`extractoParaReportadas`) con la misma regla que el
cajón de una sola: abono sin conciliar, el mismo monto al peso, a ±7 días.

| estado | qué quiere decir |
|---|---|
| **Cuadra** | Hay un solo abono por ese monto y ese abono no le sirve a nadie más: ni a otra reportada por el mismo monto, ni a una transferencia ya confirmada o a un pago sin guía sin enlazar, ni a lo que Conciliar sugiere para él (un lote de Wompi, PayPal…). Si el abono está a más de 3 días de lo que dijo el donante, la fila lo dice: en Conciliar no sale sugerida |
| **Hay que mirarla** | Con el motivo: hay varios abonos por ese monto, el abono también cuadra con otra guía, o en Conciliar se explica con otra cosa. También cuando no hay abono por ese monto pero sí uno **parecido** sin conciliar esos días: hasta un 15 % de diferencia, o hasta un 60 % si el banco dice que viene del exterior (lo que se paga desde afuera llega por otro monto) |
| **Aún no aparece** | Ningún abono por ese monto a ±7 días, o lo importado todavía no llega a esa fecha (lo dice). Sin ningún extracto importado también dice «Aún no aparece»: no hay con qué compararla. El cajón de **Descartar en lote** sí avisa que, sin extracto, el panel no puede comprobar que el dinero no llegó |

Esa columna también es un filtro, junto a **«Pedido de regalos»**: «Con la
reserva vencida» o «Todos los pedidos de regalos». Un pedido de regalos «al banco» entra como
transferencia reportada aunque el donante todavía no haya transferido, y
cuando vencen sus 72 horas se sueltan los regalos pero el aporte se queda
«reportada» para siempre. **«Reserva vencida»** = pedido pendiente, que no es
de la bolsa común, con más de 72 horas y sin ningún regalo todavía apartado a
su nombre.

**Confirmar en lote.** **Vienen elegidas solo las que cuadran y cuyo abono trae
referencia.** Si el extracto no trae la referencia, la fila pide el «Número del
comprobante» y se elige al escribirlo. La referencia del lote es la del
extracto o la que se escribe ahí, **nunca la que dio el donante**: el
certificado la cita bajo juramento. Lo preseleccionado se puede desmarcar y se
queda desmarcado. **«Confirmar las N que cuadran…»** abre un cajón con cada
fila: lo que reportó el donante, lo que dice el extracto, a qué correo sale el
recibo y un recibo de muestra; **sin esa vista previa no se confirma**. El
servidor vuelve a comprobar en cada una que siga esperando, que el abono siga
sin conciliar y por el mismo monto, y que la referencia no esté repetida. Cada
una queda confirmada **y conciliada** con su abono. Las que pidieron
certificado quedan en «Certificados por emitir».

**Descartar en lote** (botón rojo, «Descartar N…»). Nada viene elegido. **Se
saltan solas** las que sí aparecen en el banco, por ese monto o por uno
parecido: lo que llega del exterior por otro monto se mira antes en su cajón.
Cada una queda rechazada: no habrá recibo ni certificado y, si era un pedido de
regalos, sus regalos se sueltan. El motivo es uno para todas y queda en la
auditoría de cada una. **Si todas son pedidos con la reserva vencida, el motivo
viene escrito y se puede cambiar.** Solo habla del extracto si lo importado
cubre a todas, y entonces dice exactamente lo que se miró. Sin ningún extracto
importado, el cajón avisa que el panel no puede comprobar que el dinero no
llegó.

### 4 · Lo que se ve en el Resumen y en «Hoy»

**Resumen** añade, para el mes o el año, **«Según el banco»** (abonos, cargos y
saldo final del extracto) junto a **«Según el panel»** (aportes confirmados en
pesos y egresos netos), y desarma la diferencia: sin conciliar, dejados fuera,
comisiones, ajustes, lo que entró sin guía, PayPal en pesos (los euros, en su
propia fila) y «otras diferencias» (fechas de corte: un pago del 30 que Wompi consigna el 1). Si no
hay extracto importado para el periodo, lo dice en vez de enseñar ceros.

**«Hoy»** tiene dos colas nuevas: **Movimientos del banco sin conciliar**
(franja Hoy; plazo de 7 días desde que se importaron; cada fila con su
«Conciliar…») e **Importar el extracto del mes** (Esta semana, del día 3 de
cada mes hasta que haya un extracto que cubra el mes anterior; desde el 15 pasa
a Urgente). Vencidas, las dos van en un correo diario propio a
`CORREO_AVISOS` (contabilidad), no al de alianzas: `COLAS_PLAZO_BANCO`.

## Búsqueda, contactos y correos (Fase 4, oct 2026)

**Decisiones del fundador que esto respeta (8 oct 2026):** nadie más opera el
panel (no hay roles); el contacto con la gente sigue por **WhatsApp y Gmail**, y
el panel **no escribe correos a mano**: solo deja registro de que hubo contacto
y reenvía lo que el sistema ya mandaba y no salió. Las tablas nuevas viven en
`migrations/0043_contactos_seguimientos.sql`.

### El buscador de la barra

Busca **mientras se escribe** (pausa de un cuarto de segundo) y abre los
resultados debajo de la casilla, por grupos: Personas, Organizaciones,
Fundaciones de la red, Aportes, Egresos, Actas de entrega, Carnets,
Certificados de voluntariado, Casos, Inscripciones y Movimientos del banco. **«/»** o
**Ctrl/Cmd+K** llevan a la casilla; flechas para elegir, Enter para abrir, Esc
para cerrar. Cada resultado abre lo suyo: la ficha de contacto, el cajón del
aporte, del carnet, del caso, del movimiento.

Encuentra por nombre, correo, teléfono (con o sin +57, espacios o guiones),
documento o NIT, por cualquier número del sistema **también a medias**
(`GG-2026-0009` encuentra `GG-2026-000901`), por el **código de verificación**
de un carnet (con o sin guion), por el número de certificado (abre su aporte),
por el valor exacto de un movimiento del extracto (`150000`) y por el nombre de
una fundación o empresa. **Sin tildes y sin mayúsculas**: «jose» encuentra a
«José», «nandu» a «Ñandú». Se hace en el servidor (`adminBuscar`), con LIKE
sobre lo normalizado (`sqlBuscable`), y la ruta vive bajo `/api/admin/`: nada
de esto sale de detrás de Access.

Antes solo entendía un número completo o un teléfono, y mandaba los aportes a
la sección Salud, donde no se ve ningún aporte.

**Desde el 14 dic 2026** también busca de verdad lo que ya reconocía por su
prefijo: los **egresos** (`EG-`, o por concepto, proveedor o documento del
proveedor), las **actas de entrega** (`AE-`) y los **certificados de
voluntariado** (`VC-` o su código). Y encuentra las **fundaciones de la red**
por nombre aunque nunca hayan llenado una solicitud: salen de `partners.json`
(lo que ve el público), no de D1.

**Desde el 18 dic 2026** (#751):

- **El nombre de una fundación + Enter abre el cajón de ESA fundación**, no la
  lista entera ni su ficha de contacto. Si la fundación tiene una solicitud
  vinculada, «Fundaciones de la red» sale antes que «Organizaciones» y esa
  solicitud no se repite en «Inscripciones». Sin solicitud vinculada no hay
  cajón que abrir y lleva a la lista, como antes. La ficha de contacto sigue
  saliendo, debajo, para quien la busque.
- **«Ir a…»**: desde tres letras, el comienzo del nombre de una entrada del
  menú lleva a esa sección con Enter («conc» → Conciliar, «prov» → Proveedores,
  «banco» → Banco). Primero lo que coincide con el nombre que se ve en el menú y
  después lo que coincide con el título de la sección. Se resuelve en el
  navegador, sin preguntarle nada al servidor.
- **«Abiertos hace poco»**: con la casilla vacía, el buscador enseña lo último
  que abriste (seis como mucho): aportes, fichas y fundaciones. Se guarda **solo
  en ese navegador** y solo el tipo, la guía o la clave y la etiqueta que ya se
  veía. **Nunca** guarda una ficha cuya clave sea un documento de identidad,
  nada de Regalos, ni **la ficha de un menor de edad**: el servidor la marca (un
  voluntario inscrito como menor, o marcado menor en alguna jornada) y, si ya
  estaba en la lista, la saca en cuanto se abre. La lista que se guardó antes
  de existir esa marca se borró al cargar el panel.

### Contactos y la ficha

**No hay una tabla de personas.** La lista y la ficha se arman cada vez con lo
que la base ya tiene —donantes, inscripciones de la red, participaciones en
jornadas— (`indiceContactos`), así que no se pueden desfasar de ellas. Las
familias de Mira Mi Casa no entran: se buscan por el buscador y viven en Casas.

**Qué es la misma ficha.** Cada registro se reduce a una clave: el **correo**
en minúsculas; si no hay correo, `tel:<dígitos>`; si tampoco, `doc:<dígitos>`.
Todo lo que tiene el mismo correo es la misma ficha. Lo que solo comparte
**documento, teléfono o nombre completo** sale como **posible duplicado**, con
el motivo, y se decide en la ficha: **Unir** o **No son la misma**. **El panel
nunca une solo** (dos hermanos comparten teléfono). La decisión se guarda en
`contactos_vinculos`, se puede deshacer («Separar», o «Deshacer» en el aviso) y
queda en la auditoría.

**La ficha** (cajón ancho): correos y teléfonos con «Abrir en tu correo» y
WhatsApp —se abren en TU correo, el panel no le escribe a nadie—, documento,
otros nombres, Social Fest (puerta y estado), los próximos pasos y las notas,
**donaciones con totales por año que suman solo dinero confirmado** (pesos y
dólares por separado, sin convertir), carnet, membresía de PayPal,
certificados, sus solicitudes en la red (con el estado del convenio de una
fundación), las jornadas en que estuvo, los correos que le mandó el sistema y
los movimientos del extracto conciliados con sus aportes. Lo que se abre desde
la ficha (un aporte, un carnet, un correo) trae «Volver a la ficha».
Al revés, desde el 18 dic 2026, los cajones del aporte, del certificado y de
confirmar transferencia traen «Ver su ficha», y la ficha abierta así trae
«Volver al aporte».

**La lista** usa la tabla compartida: buscador, filtro por relación (donante,
miembro, honor, fundación, empresa, voluntario, ingeniero, padrino, Social
Fest…), persona u organización, próximo paso y «con posibles duplicados»;
ordenada por el último movimiento. Una dirección como
`#personas/contactos/<correo>` abre esa ficha.

### Notas y registro de contacto

En cada ficha, **«Anotar una nota o un contacto»**: qué fue (nota, llamada,
WhatsApp, correo desde Gmail, reunión, otro), cuándo, qué pasó, y un **próximo
paso** opcional con fecha. Todo es interno y no sale en ninguna pantalla
pública ni en ningún correo. Una nota escrita por error se **anula**, no se
borra.

**El próximo paso con fecha sale en «Hoy»** en la cola **«Seguimientos para hoy
y vencidos»** (`seguimientos_pendientes`, plazo cero): el día de la fecha va en
su franja; pasado ese día está vencido, sube a Urgente y entra al correo diario
del buzón de alianzas. Desde la fila: **Hecho** (con Deshacer), **Posponer…**
(mañana, en 3 días, el próximo lunes, en una semana u otra fecha; también con
Deshacer) y **Ficha**.

La tabla `seguimientos` está pensada para que la Fase 5 (tareas) la extienda:
admite una nota sin contacto y tiene `ref_tipo`/`ref_id` para pegarla a una
inscripción, un aporte o una jornada.

### Sistema › Correos

La tabla `correos` con la tabla compartida, filtrada y paginada en el servidor:
estado (enviado, falló, simulado, sin cupo, sin buzón, **por atender** y **ya
atendidos**), tipo, fechas y buscador por destinatario, asunto o guía. Los
**rebotes no se registran**: Resend no le avisa al sitio, y la pantalla lo dice.

**El cuerpo de los correos sigue sin guardarse** (Ley 1581). Al abrir uno, el
panel lo **vuelve a armar** con su plantilla y los datos de hoy (`REENVIOS` en
`worker.js`, una entrada por etiqueta que llama a la misma función `correo*`) y
lo enseña. **«Reenviar…»** (solo lo que falló o no tuvo cupo) pasa por la vista
previa de la Fase 1 y solo sale si va **a la misma dirección** que el original
y si al armarlo sale exactamente un correo. El envío se anota como cualquier
otro (y gasta cupo), y queda enlazado al original en `correos_resueltos`: el
original deja de contar en «Hoy», y si el reenvío también falla, en la cola
queda uno, el nuevo. Dos clics seguidos no mandan dos correos.

Se pueden volver a armar: el recibo (`aporte-aprobado`), el acuse de una
transferencia reportada, el certificado, el carnet, el aviso de matrícula
verificada, los correos de una fundación (aceptada, convenio, vinculada,
cuestionario, texto del convenio), el enlace del caso de una familia y los
acuses de los formularios (voluntario, ingeniero, fundación, empresa, lead de
Social Fest, padrino, especie). **Lo demás** —avisos internos, resúmenes del día,
correos que dependen de un momento que ya pasó— se marca **«Resuelto a mano»**
con una nota de cómo se resolvió (le escribiste por Gmail o WhatsApp); también
se deshace.

Las colas de correos de «Hoy» (`correos_fallidos`, `correos_sin_cupo`,
`correos_sin_buzon`) llevan aquí, con **«Reenviar…»** y **«Ver»** en cada fila.

### La migración 0043

Tres tablas con `IF NOT EXISTS` y ningún ALTER: `contactos_vinculos`,
`seguimientos`, `correos_resueltos`, y los índices que la búsqueda y la ficha
usan (correo en minúsculas en `correos`, `donantes` y `participaciones`;
documento del donante; carnet por donante). **Se aplica antes de que el código
llegue a producción**, con `migrations apply`. Si el código llegara antes, el
panel no se cae: la ficha y la lista funcionan sin notas ni uniones (y lo
dicen), y las colas de correos cuentan como antes.

## Tareas, documentos y reportes (Fase 5, oct 2026)

**Decisiones del fundador que esto respeta (8 oct 2026):** opera la fundación
solo, en el escritorio, y quiere que el panel sea la plataforma administrativa
entera; el panel no escribe correos a mano. Las tablas viven en
`migrations/0044_tareas_documentos.sql`.

### Tareas

**«+ Tarea»** en la barra de arriba (en el teléfono, en la sección Tareas), o **«Crear
tarea»** desde lo que la origina: la ficha de un contacto, un aporte, un caso,
un movimiento del banco, un vencimiento (Vencimientos) o un documento. Cada
tarea lleva título, detalle, fecha límite, prioridad (alta o normal), área
(Finanzas, Alianzas, Personas, Mira Mi Casa, Legal, Otro), su vínculo si lo
tiene, y si **se repite** (cada mes o cada año). Al marcar «Hecha» una que se
repite nace la siguiente con el mismo día del mes (una del 31 va al 30 de
noviembre y vuelve al 31 de diciembre: `dia_ancla`); «Deshacer» la quita si
nadie la ha tocado, y si ya se tocó, se queda y lo dice. Marcar dos veces no
crea dos. No se borran: se cancelan y se reabren.

La sección arriba tiene **«Esta semana»** (vencidas · hoy · próximos 7 días) y
debajo la tabla compartida (estado, cuándo, área, prioridad, tareas o próximos
pasos de fichas). **Los próximos pasos de las fichas salen aquí también**, con
su «Hecho» y su «Posponer…» de siempre, pero siguen siendo filas de
`seguimientos`: se anotan en la ficha.

**Por qué una tabla nueva y no `seguimientos`:** un seguimiento es el registro de
algo que ya pasó (su fecha no puede ser de mañana) con un próximo paso colgado;
una tarea es algo por hacer. Juntarlas obligaba a un ALTER por columna, y
SQLite no admite ALTER … IF NOT EXISTS.

**En «Hoy»:** la cola **«Tareas para hoy y vencidas»** (`tareas_pendientes`,
plazo cero como los seguimientos): el día de la fecha en «Hoy», vencida en
Urgente, con «Hecha», «Posponer…» y «Abrir». Son dos colas de dos tablas
(`seguimientos_pendientes` y `tareas_pendientes`): nada se cuenta dos veces.
Vencidas, van en su propio correo diario (`resumen-diario-tareas`) al buzón de
alianzas. Una tarea sin fecha no entra a «Hoy».

### Documentos

El archivo de la fundación: estatutos, RUT, certificado de existencia y
representación legal (Cámara de Comercio), actas, estados financieros, informe
de gestión, registro web del RTE, convenios, pólizas, contratos, políticas, lo
presentado ante la DIAN u otra entidad, y otros. Cada uno con título, año que
cubre, entidad, **fecha de expedición y de vencimiento**, nota y la casilla
«Se puede enseñar», que **es solo una nota: no publica nada**.

**El archivo** (PDF, JPG o PNG, hasta 10 MB) se comprueba **por sus bytes**
(`tipoPorBytes`, lo mismo que el Anexo 1 del convenio): un ejecutable o una
página HTML con la extensión cambiada se rechaza, y un tipo declarado distinto
de lo que dicen los bytes también. Se guarda en R2 (`MEDIA`) con una clave de
128 bits bajo `documentos/`, sin ninguna ruta pública que la sirva, y se
descarga solo desde `/api/admin/documento/<n>/archivo` (Access; como adjunto,
`nosniff`, `no-store`). Queda su huella SHA-256 y la subida va a la auditoría.
**Un archivo no se reemplaza**: la versión nueva se registra como otro
documento y la anterior queda «reemplazada» (para los tipos de los que vale
uno: estatutos, RUT, Cámara, y los que van por año).

**Estados:** vigente, por vencer (30 días o menos), vencido, sin fecha,
reemplazado, no aplica, anulado. **Lo que siempre tiene que haber** sale arriba
como huecos (`documentosEsperados`): estatutos, RUT y certificado de la Cámara;
y cada año desde 2026, el acta de la reunión ordinaria, los estados financieros
y el informe de gestión del ejercicio anterior (31 de marzo) y la actualización
del RTE (30 de junio). Un hueco se llena registrando ese tipo de ese año, o con
**«No aplica»** y su motivo.

**En «Hoy»:** «Documentos vencidos» (Urgente; correo diario a contabilidad,
`resumen-diario-documentos`), «Documentos por vencer» y «Documentos que
faltan» (Esta semana). **El certificado de la Cámara no avisa**: vale 30 días
para licitaciones y se pide cuando hace falta; volverlo alarma sería una alarma
permanente. Su renovación anual sigue en Vencimientos.

**Convenios firmados en línea:** se listan abajo desde `convenio_formularios`
(formulario D firmado), con su PDF y «Ver el convenio». No se copian.

**Vencimientos:** una obligación marcada «Hecho» tiene **«Adjuntar lo
presentado…»** (abre un documento de tipo «Declaración o reporte presentado»
ya atado a ese vencimiento) y su fila enseña lo que se adjuntó. Las que siguen
pendientes tienen «Crear tarea».

### Reportes

Cinco informes por año (selector de año), cada uno en pantalla, **«Descargar
(CSV)»** (mismo formato que los otros: punto y coma, BOM, fórmulas
neutralizadas) e **«Imprimir»** (la hoja de impresión quita barras y botones y
pone el encabezado de la fundación). Todos dicen **«Cifras operativas del
panel, no estados financieros. Solo pagos confirmados. Cada moneda por
separado, sin convertir.»** Una sola función (`datosReporte`) arma lo que se
ve y lo que se descarga. Lo que no es peso ni dólar (los euros de Regalos) va
en una columna «Otras monedas», que solo sale si hay algo.

| reporte | qué trae |
|---|---|
| Donaciones del año | Ingresos confirmados mes a mes, por medio, por destino y por tipo; donantes y donantes nuevos; aparte, lo que entró sin guía y lo reportado sin verificar |
| Donantes del año | Una fila por donante (documento, correo, ciudad, pagos y totales en pesos y dólares) y el estado de su certificado: no lo pidió, pedido sin emitir, emitido falta firma o envío, emitido y enviado. Es para el contador y la exógena: lleva datos personales |
| Voluntariado | Jornadas del año con personas, horas anotadas y beneficiarios que reporta la fundación; mes a mes. Solo cuentan las realizadas o cerradas |
| Mira Mi Casa | Casos recibidos, atendidos (primer concepto de un ingeniero), visitas y cerrados o descartados (por la auditoría del cambio de estado), mes a mes |
| Banco y panel | Abonos y cargos del extracto junto a ingresos confirmados en pesos y egresos netos, la diferencia desarmada como en el Resumen (`resumenBanco`) y mes a mes |

### Pulido de las fases anteriores

- «Registrar una entrega» y «Nueva jornada» se abren en el cajón.
- La lista de jornadas usa la tabla compartida (buscador, estado, puerta, fechas, totales). La de entregas **no**: es la única que se usa en terreno desde un teléfono y se apila (`eco-stack`); la tabla compartida no se apila.
- **El CSV de egresos lleva todos los filtros de la tabla y el buscador.** Sin filtro de estado (el enlace del Resumen) sigue siendo el libro entero.
- **Conciliar › «Aceptar todas las de confianza alta…»**: enseña la lista entera, acepta cada una por la misma ruta que su fila y un solo «Deshacer» las devuelve todas. Desde el 18 dic 2026 las transferencias reportadas sí entran, en un bloque aparte con su propia casilla, desmarcada por defecto: confirmarlas le escribe al donante (ver «Conciliar con el banco › 3»).

### La migración 0044

Dos tablas con `IF NOT EXISTS` y ningún ALTER: `tareas` y `documentos`. **Se
aplica antes de que el código llegue a producción**, con `migrations apply`.
Si el código llegara antes, el panel no se cae: Tareas enseña los próximos
pasos de las fichas y avisa que falta la migración, Documentos enseña los
huecos y los convenios, y las colas nuevas de «Hoy» no salen.

## Cerrar una señal de terreno (desde el 31 ago 2026)

Cuando un ingeniero vuelve de una casa puede dejar tres señales que **no
esperan**: «requiere revisión especializada», la recomendación `x4` («URGENTE: el
peligro parece inminente») y la `e1` («Evacuar la vivienda»). Antes esas banderas
se ponían en 1 y **nada las bajaba**: no había cola que las contara ni forma de
registrar que alguien se había hecho cargo.

Ahora salen en dos sitios:

- **«Salud del ecosistema» → `terreno_sin_atender`.** Es la cola con la
  prioridad más alta de todas, porque es la única donde del otro lado hay alguien
  que ya fue, ya vio, y dijo que corre.
- **«Inspecciones en terreno».** La fila trae el botón **«Ya la atendimos»**.

### Cómo se cierra

1. Pulsa «Ya la atendimos» en la fila.
2. **Escribe qué se hizo.** No es opcional, ni en la pantalla ni en el servidor.
   «Atendido» a secas no sirve: dentro de un mes la pregunta va a ser qué pasó
   con esa casa, no si alguien pulsó un botón.
3. La fila queda con la fecha, tu correo y la nota, y la cola baja.

Si te equivocaste, **«Reabrir»** la devuelve a la cola. Las dos cosas —cerrar y
reabrir— quedan en la auditoría con quién las hizo.

### Lo que esto NO hace, y es a propósito

**No toca el concepto del ingeniero.** `requiere_esp` y las recomendaciones se
quedan exactamente como las dejó quien estuvo en la casa, igual que el PDF
congelado. Marcar «atendida» dice *«el equipo ya respondió a esta señal»*, nunca
*«la señal era falsa»*. Por eso son columnas aparte (`atendida_en`,
`atendida_por`, `atendida_nota`) y no un `UPDATE` sobre las del ingeniero.

Y **no declara nada sobre la casa.** Declarar si una vivienda es habitable le
corresponde a la autoridad municipal, no a nosotros — cerrar la fila en el panel
no es un dictamen.

### Si la cola dice 0 y crees que no debería

La regla vive en **un solo sitio** del código, la constante `TERRENO_URGE` de
`worker.js`, y la bandeja del panel usa esa misma regla vía el campo `urge` que
manda la API. Si alguna vez el contador y la lista no coinciden, es que alguien
duplicó la regla: se arregla volviendo a la constante, no añadiendo una segunda
copia.

Ojo con una diferencia real: la insignia **«PELIGRO INMINENTE»** de la fila es
`x4` y solo `x4`. La cola cuenta las tres señales. No es una incoherencia — son
dos preguntas distintas, y las dos hacen falta.
