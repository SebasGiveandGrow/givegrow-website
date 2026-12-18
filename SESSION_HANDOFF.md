# SESSION HANDOFF — estado vigente

> Actualizado: 3 dic 2026. **Este archivo se mantiene corto (menos de 8 KB).**
> Lo que vino antes —jul a sep 2026, 225 KB, unos 60 000 tokens— está en
> `ops/historial/session-handoff-hasta-sep-2026.md`. Se consulta por sección
> (`grep -n "^## " …` y leer solo la que sirve), **nunca entero**: leerlo completo
> al arrancar una sesión era lo que más contexto gastaba antes de escribir una
> línea.
>
> Responder siempre en español. Principio rector: **«evidencia, no promesas»**.

## Dónde vive cada cosa

| Qué | Dónde |
|---|---|
| Reglas del repo y el flujo de PR | `CLAUDE.md`, `.clauderules` |
| Identidad visual | `.claude/skills/givegrow-design-system/`, `DESIGN_SYSTEM.md` |
| Cómo se abre un PR, en un comando | `.claude/skills/gg-pr/` → `node scripts/pr.mjs` |
| Capturas de día, noche y celular | `node ops/verificar.mjs <ruta>` |
| ¿Producción tiene todo `main`? | `git fetch origin` (sin `-q`) y `node ops/en-produccion.mjs` |
| Plan de voluntariado (8 fases) | `PLAN_VOLUNTARIADO.md` — fases 1–7 hechas; sigue la 8 |
| Medición (MEAL) | `MEDICION.md`, módulo en `/admin` |
| Metodología MIRA y salvaguarda | `METODOLOGIA_MIRA.md`, `SALVAGUARDA.md` |
| Incidentes | `ops/runbook-incidentes.md` |
| Respaldo cifrado (Mac) | `ops/respaldo.md` |
| Proyectos propios (/proyectos, calculadora) | `data/proyectos.json` — leer su `_doc`; check #30 del gate |
| Regalos de diciembre | `ops/regalos.md`, pantalla `/admin/regalos` |
| Banco de pruebas de pagos | `node ops/probar-dinero.mjs <batería>`; en CI es el job `dinero`, requisito del automerge |

## Estado al 13 dic 2026

- **Producción al día con `main`** (último deploy con código: #738, 6 dic; comprobado con `ops/en-produccion.mjs` el 13 dic). Único PR abierto: #530 (términos de donación, espera revisión legal).
- **Revisión adversarial del 3 dic** sobre #724–#733: 16 errores confirmados, arreglados en #734 (servidor: una campaña cerrada o la Brigada no se cobran, 422 `campana_cerrada`; a una campaña solo aporte único, 422 `campana_unico`; portal de la aliada tras el cierre; latidos), #735 (sitio: «undefined» en la calculadora, idioma, aviso de PayPal sin destino y 6 más) y #736 (privacidad v1.4: lo que ve Positive Potential). #737 añadió el filtro por donante en `/admin/regalos`.
- **Respaldo:** el latido semanal y la alerta están en producción (#728), pero la Mac **todavía no respalda**: faltan la llave y el token R2 de solo lectura (Sebas, sin USB por ahora). La alerta solo suena si el respaldo se instaló alguna vez.
- **Migraciones aplicadas hasta la 0072.** El deploy no sale si falta una.
- **Nuestros proyectos `/proyectos`** (#725–#727): página nueva con fuente única `data/proyectos.json` (campañas y programas propios; los de las aliadas siguen en `partners.json`). Una campaña activa sale sola como bloque en el grupo «Proyectos de Give&Grow» de la calculadora y se pinta cerrada cuando pasa su fecha `hasta`.
  - **Sonrisas al Mar 2** (#727): 80 niñas y niños al mar el 14 dic, con la Fundación Niños del Futuro y Positive Potential. Destino de pago en `/donar` hasta el 18 dic; reel y Vaki con «clic para cargar».
  - **La Brigada del sismo ya no recibe aportes** (#727): figura como cerrada; lo recibido se sigue entregando y reportando con actas.
- **Regalos de diciembre** (activa hasta el 24 dic según `data/proyectos.json` y el cierre en D1; se extendió el 6 dic por regalos imprevistos de La Guajira): hoja de terreno y borrado de datos (0062), especie por zona (0064), portal de la aliada de EE. UU. que confirma los dólares (0067), banco y PayPal (0070), bolsa común y euros (0072), páginas en sueco y francés, regalo rápido (#722). Guía: `ops/regalos.md`.
  - **Leticia entregada (8 dic, 513 regalos en el Amazonas); desde el 18 dic la página recoge solo para La Guajira** (PR de `claude/regalos-guajira`): fondo general de Uribia con montos (1, 2, 5 regalos u otro), galería con fotos y videos de la entrega, y una vitrina de 12 niños de Leticia «Entregado» sin poder escogerlos. Lo que se compre con el fondo **no** va a «En especie» (contaría doble). Detalle en `ops/regalos.md`.
- **Portal de fundaciones:** tema por fundación (0063), necesidades visibles entre fundaciones (0065) y aportes entre ellas (0066), «Tu tarjeta» del HUB (0069). Las **unidades verificadas** (0068) y las **tarjetas aprobadas** (0069) se publican solas: el Worker mezcla D1 sobre `partners.json`. Portal de empresa (#689) y convenio en línea para empresas (#677).
- **Sitio:** cada dirección sirve solo su página y los enlaces son `/ruta` (#665, #678); calculadora como informe, agrupada por fundación (#709–#712); Transparencia y Membresías como informe (#693, #694); Entropika en la red (#697, #698); Donar pide el correo antes de Wompi (#710, #713); boletín a donantes (0061).
- **Fechas que vienen:** 18 dic, Sonrisas al Mar 2 deja de recibir en `/donar` (sola, por su `hasta`); 24 dic, Regalos cierra y el menú de Navidad sale solo; **después del 24, cerrar la campaña a mano en `/admin/regalos`**: sin ese cierre no se habilita el borrado de datos de donantes y niños. 31 dic: ICA 2025.
- **Pendiente de Sebas** (actualizado el 13 dic; los del 30 oct no se volvieron a comprobar): llave y token R2 del respaldo; desactivar el enlace viejo de Wompi de la Brigada; `FIRMA_RF_EMAIL`; autorizar el borrado del Worker `givegrow-alma` y su llave; qué hacer con el saldo que sobre de la bolsa común; contador (sin contador desde el 30 nov: la firma de certificados sigue necesitándolo a él o a la RF); «niño identificado»; documento del voluntario; PayPal (textos e IPN); convenios de Conciencia y Ancla; borrar la fundación de PRUEBA (inscripción 14); sueco y alemán, con revisor nativo.
- **La lista numerada (1–49)** vive en la memoria de Claude (`givegrow-lista-28oct`).
- **SEO:** una ruta nueva va en `RUTAS_INDEXABLES` (worker.js), `RUTAS_PATH` (app.js), `run_worker_first` y el sitemap; el check #28 del gate lo exige.

## Decisiones vigentes (no reabrir sin Sebas)

- **DISCREPA queda fuera** hasta nuevo aviso.
- **Board de Asesores consultivo:** «previo concepto del Board de Asesores», nunca «aprueba».
- **Cifras financieras:** solo las de estados financieros firmados.
- **Impact Journey:** sin cuota de participación (no «sin costo»). Es piloto: todavía no se ha hecho con un equipo de empresa. La vuelta la vivió el fundador como voluntario (2025–2026).
- **Lo que cambia una página pública** va en un PR **sin** `automerge` y lo fusiona Sebas. Lo interno (scripts, docs de trabajo) puede ir con `automerge`.

## Al cerrar una tanda

Actualizar SOLO la sección «Estado» de arriba y, si hubo una decisión nueva,
«Decisiones vigentes». La historia larga de cómo se llegó a algo va en el PR y
en el commit, no aquí.
