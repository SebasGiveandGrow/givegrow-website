# Give&Grow International — Guía del proyecto para Claude Code

Sitio de Fundación Give&Grow International (ESAL, NIT 901.948.930-2, Medellín).
SPA bilingüe (ES/EN) en https://thegiveandgrowproject.org — vanilla JS, sin frameworks.
Deploy: GitHub Actions → Cloudflare Workers, automático al llegar a `main`.

## FLUJO DE TRABAJO OBLIGATORIO (Opción A)

> **Atajo (17 oct 2026):** `node scripts/pr.mjs "Título" -m "Mensaje" --claude`
> hace en orden el cache-bust, la hidratación, el gate, el commit, el sitemap, el
> dry-run del Worker, el push y el PR. `node ops/verificar.mjs <ruta>` saca las
> capturas de día, noche y celular. Guía corta: `.claude/skills/gg-pr/SKILL.md`.
> Lo de abajo explica POR QUÉ de cada paso; no hace falta repetirlo a mano.

1. **NUNCA hacer push directo a `main`.** Todo cambio va en una rama `claude/<tema>`
   (ej. `claude/v5-etapa2-tipografia`).
2. **Flujo rutinario (auto-merge gateado):** push de la rama → abrir PR con la
   etiqueta `automerge`:
   ```bash
   gh pr create --label automerge --title "…" --body "…"
   ```
   El job `automerge` de `.github/workflows/ci.yml` fusiona (squash) **solo cuando
   el gate `validate` pasa** y luego dispara el deploy explícitamente. Nada humano
   toca `main`.
3. **PR que necesita revisión de Claude:** créalo **sin** la etiqueta `automerge`.
   Queda abierto; Claude lo revisa en el chat y recién ahí se le añade la etiqueta
   (o se fusiona) tras el visto bueno.
4. **NUNCA usar `gh pr merge --auto`.** Con la cuenta dueña (`SebasGiveandGrow`) ese
   merge **bypassea la protección de rama** (`enforce_admins=false`) y puede colar
   un merge sin gate en verde. La fusión SIEMPRE la hace el bot vía la etiqueta.
5. `main` despliega solo a producción — por eso está protegido por este flujo.

> Por diseño de GitHub, un push hecho con `GITHUB_TOKEN` (el merge del bot) **no
> dispara** otros workflows; por eso el job `automerge` invoca el deploy con
> `gh workflow run` y `deploy.yml` expone `workflow_dispatch:`.
>
> **Y ese job necesita `actions: write` en sus `permissions`.** Sin ese permiso
> fusiona el PR y falla al disparar el deploy con `HTTP 403: Resource not
> accessible by integration`, dejando `main` por delante de producción **sin que
> nada lo avise**: el PR se ve fusionado y el gate en verde. Ocurrió el 19 de
> agosto de 2026 con el PR #130 y se descubrió comprobando producción a mano.

**COMPROBACIÓN QUE VALE LA PENA TRAS CADA FUSIÓN:** que el código de `main`
esté de verdad en producción.
```bash
node ops/en-produccion.mjs
# ¿Falta código? → gh workflow run "Deploy Give&Grow to Cloudflare" --ref main
```

> **NO sirve `gh run list --limit 1`, que es lo que decía aquí antes.** Desde que
> existe el job `guard`, un run del workflow sale **success** aunque el job
> `Deploy to Cloudflare Workers` haya quedado **skipped**: el guard ve que solo
> cambió la marca de tiempo del inventario y no despliega. El run está verde y su
> `headSha` es el tip de `main`, así que la comparación decía «coinciden, todo
> bien» **sin haber desplegado nada**.
>
> Medido el 14 sep 2026: ese día hubo **26 runs y cero despliegues reales**, y la
> receta vieja daba el mismo SHA para las dos líneas. Basta con que el deploy de
> un PR falle y que después entre uno de los commits horarios del inventario para
> que el fallo quede tapado — la misma familia que la cicatriz del #130, pero
> dentro de la comprobación que existe para atraparla.
>
> `ops/en-produccion.mjs` busca el último run cuyo **job** de deploy terminó en
> success, no el último run, y cuenta aparte los commits del inventario porque
> quedarse atrás en esos es justo lo que el guard busca.

## GATE OBLIGATORIO ANTES DE CADA COMMIT

```bash
node scripts/validate.mjs
```
Debe pasar TODO: sintaxis JS (app.js, worker.js, documentos.js), JSON válidos,
paridad i18n ES/EN, cobertura data-i18n, balance de tags. Si falla, no se commitea.

El gate NO ve el enlazado de imports: de eso se encarga el `wrangler deploy
--dry-run` de `ci.yml`. Si tocas `worker.js` o `documentos.js`, corre también:
```bash
npm ci && npx wrangler deploy --dry-run --outdir /tmp/gg-bundle
```

**EL GATE TAMPOCO VE EL SITEMAP, y ese es el que más veces ha dejado un PR en
rojo.** `ci.yml` corre aparte `node scripts/sitemap.mjs --check`, y no se puede
meter en `validate.mjs` porque **no daría el mismo resultado**: los `lastmod`
salen de `git log -1 --date=short` sobre cada archivo fuente, así que ANTES de
commitear la fecha nueva todavía no existe y el check dice que todo está al día.
Se vuelve rojo justo después, cuando el commit ya le puso la fecha de hoy.

Por eso el orden es: **commitear primero, regenerar el sitemap después, y
committear eso también** — antes de hacer push:
```bash
git commit -m "…"
node scripts/sitemap.mjs        # ahora sí ve la fecha del commit
git add sitemap.xml && git commit -m "sitemap: lastmod del commit anterior"
```
Solo hace falta cuando el cambio toca un archivo que alimenta una página
(`index.html`, `app.js`, `styles.css`, `data/*.json`…).

**Nota operativa (esta máquina):** `node` y `gh` viven en `/opt/homebrew/bin` y el
shell no interactivo NO los tiene en el PATH. Exporta antes de correr el gate:
```bash
export PATH="/opt/homebrew/bin:$PATH"
```
Sin esto, `validate.mjs` da un falso negativo: su subproceso `node --check app.js`
no encuentra `node` y reporta "app.js sintaxis inválida" aunque el archivo esté bien.

## REGLA CRÍTICA: hidratar index.html tras tocar textos ES

`index.html` debe decir literalmente lo mismo que el diccionario ES de `app.js`.
La SPA rellena los `data-i18n` en runtime, pero el HTML servido es lo que leen
crawlers, previews de enlace y modos lectura. **Si editas un texto del dict ES:**
```bash
node scripts/hydrate-i18n.mjs        # reescribe index.html desde el dict
node scripts/hydrate-i18n.mjs --check # solo reporta, no escribe
```
El check #6 de `validate.mjs` falla el build si divergen. No editar a mano el texto
de un elemento con `data-i18n`: la fuente de verdad es el diccionario.

## REGLA CRÍTICA: cache-bust de assets

`/app.js` y `/styles.css` se sirven con `Cache-Control: immutable` (1 año).
**Si editas app.js o styles.css, DEBES actualizar su hash en index.html:**
```bash
md5sum styles.css | cut -c1-8   # → reemplazar en <link ... ?v=HASH>
md5sum app.js | cut -c1-8       # → reemplazar en <script ... ?v=HASH>
```
Olvidarlo = los usuarios ven la versión vieja hasta 1 año.

## DEPENDENCIAS Y BASE DE DATOS

- **`pdf-lib` es la única dependencia npm** (recibo y certificado de donación).
  Por eso existen `package.json` y `package-lock.json`, y el deploy corre
  `npm ci`. No añadir dependencias sin necesidad real: el resto del sitio es
  vanilla a propósito.
- **`documentos.js`** arma los PDF. La identidad de la entidad (NIT, domicilio,
  firmantes) vive en su constante `ENTIDAD`, en un solo lugar.
- **Migraciones D1**: `migrations/`. Se aplican A MANO y **antes** de que el
  código llegue a producción — la 0003 añade `aportes.token`, que `/api/checkout`
  escribe; al revés, el checkout se cae. Detalle en `ops/documentos.md`.
  ```bash
  npx wrangler d1 migrations apply givegrow-privado --remote
  npx wrangler d1 migrations list  givegrow-privado --remote   # debe decir "No migrations to apply!"
  ```
  **`d1 execute --file` NO sirve para esto.** Ejecuta el SQL pero **no lo
  registra** en la tabla de migraciones, así que la tabla queda creada y el
  job `La base está migrada` del deploy la sigue viendo pendiente y **bloquea
  el despliegue**. Pasó el 21 sep 2026 con la 0028: la tabla existía, el deploy
  fallaba, y el mensaje —«Hay migraciones SIN APLICAR»— parecía contradecir la
  realidad. Reaplicar con el comando bueno es seguro si la migración usa
  `IF NOT EXISTS`, que es otra razón para escribirlas así.
  Y hay que correrlo **dentro del repo**: sin `wrangler.toml` a la vista falla
  con «No configuration file found».
- **El certificado de donación NO se emite solo.** Lo firman el Representante
  Legal y la Revisora Fiscal bajo la gravedad de juramento; sale de `/admin`, revisado por una persona. Su
  texto lo suministró la contadora: no se edita sin ella.
- **Su articulado está en DOS archivos y el gate lo vigila.** `documentos.js`
  arma el PDF del sistema; `ops/minutas-certificado.js` genera las minutas en
  `.docx` que se llenan a mano (donaciones que no entraron por el sitio, y las
  que son en especie, que el PDF no cubre). El **check #10** compara las
  cláusulas juradas de los dos y falla el build si divergen — nació de que el
  Drive dijera Art. 125 / 125% mientras el sitio decía Art. 257 / 25% durante
  meses. Cambiar el articulado = cambiar los dos, y con la Revisora Fiscal.
  Los `.docx` **no se commitean**: ver `ops/minutas-certificado.md`.

## ARQUITECTURA DE DATOS

- `data/partners.json` — fuente única de la red (fundaciones, comercios, hub).
  Leer su campo `_doc` antes de editar. Coordenadas de FUNDACIONES a nivel de
  zona/barrio, nunca direcciones exactas. Comercios sí llevan dirección pública.
  **Ojo:** desde la 0068/0069 el Worker sirve `/data/partners.json` mezclando
  encima lo que la bandeja de revisión aprobó en D1 (unidades verificadas y
  tarjetas del HUB): ver `redPublica` en worker.js. El archivo es la base; lo
  que ve el público es archivo + D1 aprobado.
- `data/proyectos.json` — fuente única de los proyectos PROPIOS de Give&Grow
  (campañas y programas): de ahí salen /proyectos y las campañas de la
  calculadora. Su `_doc` explica cada campo; el check #30 lo valida.
- `data/gratitud.json` — comercios del Programa de Gratitud. Un comercio solo
  aparece públicamente si `status === "activa"` (convenio firmado).
- **Alta de un aliado = copiar un objeto en uno de esos dos archivos, y correr
  el gate.** El check #22 revisa cada aliado: id con forma de slug, los dos
  idiomas completos, logo y fotos que existan, fotos solo con
  `consent.photos === true`, ningún dato personal (ni quién autorizó), fecha
  AAAA-MM-DD y coordenadas de fundación con 3 decimales como mucho. Dice qué
  arreglar y dónde. Para las fotos de galería, `node scripts/fotos-galeria.mjs`.
- `inventario.json` — lo escribe la automatización de Apps Script; el sitio aún
  no lo consume del todo. NO confundir con partners.json.
- i18n: diccionario ES embebido en `app.js`; EN en `i18n/en.json` (lazy fetch).
  Toda clave nueva va en AMBOS. La paridad la verifica el gate.

## SEGURIDAD (no negociable)

- **Todo dato de JSON remoto que entre al DOM pasa por `escapeHtml()`** (nombres,
  áreas, URLs, labels). Los JSON nacen de formularios públicos vía pipeline de
  Apps Script: sin escape = XSS.
- CSP estricta en `_headers` (`default-src 'self'`): NO añadir CDNs, scripts
  externos, ni embeds de terceros. Fuentes y librerías se self-hostean en
  `/vendor/`. **Única excepción, aprobada por Sebas el 1 dic 2026:** `frame-src`
  admite `https://www.instagram.com` y `https://vaki.co` para el video y la
  colecta de una campaña en /proyectos, SIEMPRE con «clic para cargar», en
  sandbox y con la URL armada por el código desde un id validado
  (`PRY_MEDIOS` en js/proyectos.js). Nada de scripts de Instagram ni de Vaki,
  y ningún otro origen sin su aprobación.
- Deuda declarada (no tarea): migrar onclick inline a addEventListener para
  quitar 'unsafe-inline'. No emprender sin plan aprobado.

## REGLAS DE CONTENIDO Y MARCA

- **"Evidencia, no promesas"**: nada de cifras no verificables ni promesas sin
  respaldo. Cifras reportadas por terceros se redactan como "reportadas".
- **Cifras financieras: solo las de estados financieros FIRMADOS.** Desde el 29
  sep 2026 se publican los estados financieros 2025 firmados por el Representante
  Legal y la Revisora Fiscal (`docs/estados-financieros-2025.pdf`: año de
  constitución, sin operación). Fuera de esos documentos firmados, ninguna cifra
  financiera ni porcentaje de destino de fondos sin validar la Revisora Fiscal.
  Decisión de Sebas.
- **Gobierno:** no hay junta directiva. El máximo órgano de dirección es el que
  definen los estatutos (hoy, el fundador), con Representante Legal y Revisora
  Fiscal. No escribir «la junta» ni «el consejo» como si existieran.
- **Derechos de imagen**: fotos subidas por las fundaciones = de ellas, solo con
  consentimiento registrado en `consent{}` (menores: protección especial, Ley
  1581). Imágenes que Sebas aporta para la web = uso libre.
- **Identidad visual**: leer `.claude/skills/givegrow-design-system/` ANTES de
  cualquier CSS o dirección visual. Unbounded = display de marca (h1/h2, cifras
  clave, con moderación). Día = papel hueso; noche = verde profundo. No crear
  tokens nuevos sin aprobación. No reintroducir azul navy.
- Secciones comentadas en index.html (stats de zona, contadores en vivo) están
  OCULTAS a propósito, restaurables: no borrarlas ni descomentarlas sin orden.

## VISTA PREVIA LOCAL

```bash
npx wrangler dev --persist-to /tmp/gg-wrangler   # sitio completo con Worker
# o para vista rápida estática:
python3 -m http.server 8080
```

**`--persist-to` NO es opcional.** Sin él, `wrangler dev` entra en un bucle de
recargas infinito y el servidor nunca responde: `[assets] directory = "."` hace
que vigile la raíz del repo, y wrangler escribe su propio estado en `.wrangler/`
dentro de esa raíz — cada escritura dispara una recarga que vuelve a escribir.
Medido el 8 ago 2026: **592 recargas** en una corrida, cero respuestas. Con el
estado fuera del árbol vigilado: **1 recarga** y todo responde.

Revisar SIEMPRE en modo día Y noche (toggle en el nav) antes de abrir PR.

## CONTINUIDAD

- `SESSION_HANDOFF.md` = estado vigente y decisiones abiertas, **corto (menos
  de 8 KB)**. Leerlo al retomar; al cerrar, actualizar solo su sección «Estado».
- `ops/historial/session-handoff-hasta-sep-2026.md` = la historia larga (225 KB).
  Se consulta por sección con `grep -n "^## "`, **nunca entera**.
- Estado del rediseño v5: Etapa 1 (papel/familia) en producción. Pendientes:
  tarjetas→reglas finas (piloto Transparencia/Membresías), Etapa 2 (escala
  tipográfica, cifra monumental), Etapa 3 (foto a sangre, ledger, recorrido).
