# SESSION HANDOFF — estado vigente

> Actualizado: 24 dic 2026. **Este archivo se mantiene corto (menos de 8 KB).**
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

## Estado al 24 dic 2026

- **En producción:** todo el código hasta #763 (comprobado el 24 dic con `ops/en-produccion.mjs`). **Migraciones aplicadas hasta la 0073**; el deploy no sale si falta una.
- **PR abiertos, los fusiona Sebas** (probados juntos, sin conflicto en ningún orden):
  - #764: el lote de entrega avisa si quedan regalos aparte. **Va antes de marcar «Entregado».**
  - #765: ICA 2026 el 15 abr 2027, julio corre al 27, y el egreso se numera con el año del pago.
  - #766: certificado, recibo y reportes de Regalos con su destino. Fusionarlo aprueba la frase del numeral 6. **Hasta entonces no se emiten certificados de Regalos.**
  - #767: el retiro de una autorización deja constancia; una ficha ya no guarda datos de otra.
  - #768: Regalos después del cierre. **Desde el 25 dic.**
  - #769: aviso cuando Wompi devuelve un pago aprobado.
  - #530: términos de donación, espera revisión legal.
- **Entre el 22 y el 24 dic** (#754–#763): fotos grandes de Regalos, página cerrada desde el 25 dic, entrega segura con una sola ronda de correos, autorización retirada, y las migraciones de las pruebas en segundos.
- **Desde el 13 dic** (detalle en cada PR):
  - #740: el borrado de Regalos, auditado antes de usarlo (frena con `409 entregas_pendientes`, plazo desde la fecha del acta, nada entra después del borrado).
  - #741 (0073): certificados con un solo consecutivo con Drive, `CD-2026-NNN`, y reserva del número antes de hacerlo a mano.
  - #742–#746: «Hoy» con su botón, panel en el celular, `/api/admin/salud` en una tanda, errores que dicen la verdad, buscador con EG-/AE-/VC-. **Por comprobar:** que el 304 de `/admin/app.js` pase por Access y el tiempo real de `/api/admin/salud` en Workers Observability; zoom y VoiceOver en un iPhone real.
- **Antes del 13 dic, en breve:** `/proyectos` sale de `data/proyectos.json` (#725–#727; Sonrisas al Mar 2 cerró el 18 dic y la Brigada ya no recibe aportes); portal de fundaciones con tema, necesidades, aportes entre ellas y «Tu tarjeta» (0063–0069), y las unidades verificadas y tarjetas aprobadas se publican solas (D1 sobre `partners.json`); Regalos con banco, PayPal, bolsa común y euros (0070, 0072).
- **Panel con menos clics** (#749–#753; guía en `ops/panel-admin.md`):
  - #749: transferencias y aportes en lote, con la columna «En el extracto», y descarte en lote de pedidos de regalos con la reserva vencida.
  - #750: certificados de seguido («Emitir y enviar (2 de 7)», «Saltar este», «Reenviar…») y filtro «Certificado» en Aportes.
  - #751: menú con bloque «Diario» y grupos plegables, «Ver su ficha» y buscador que abre el cajón con Enter.
  - #752: Regalos con menos clics (`ops/regalos.md`).
  - **Fuera a propósito:** crear un aporte desde un abono (falta decidir cómo queda registrada la autorización del donante); certificados en lote, no: se emiten uno por uno. Ojo: Enter sobre el botón «Emitir» enfocado **sí** emite.
- **Regalos:** Leticia entregada (8 dic, 513 regalos en el Amazonas). Desde el 18 dic (#747, #748) la página recoge solo para el fondo de La Guajira (Uribia): galería de la entrega y vitrina de Leticia «Entregado». Lo que se compre con el fondo **no** va a «En especie». Detalle en `ops/regalos.md`.
- **Respaldo:** el latido y la alerta están en producción (#728), pero la Mac **todavía no respalda** (faltan la llave y el token R2 de solo lectura).
- **Fechas que vienen:**
  - **24 dic:** último día para donar en Regalos; el público la ve cerrada solo y el menú de Navidad sale solo (`data-evento-hasta`).
  - **Entrega de Leticia:** 50 regalos por marcar «Entregado», 47 con el acta del 8 dic y 3 de pedidos del 14 al 16 dic. Falta que Sebas diga qué día se entregaron esos 3: si fue el 8, el sistema los rechaza y **no se hace un acta con otra fecha**. Paso a paso en `ops/regalos.md`.
  - **Después:** cerrarla a mano en `/admin/regalos#ajustes` (Estado «Cerrada» › «Guardar la campaña»). Desde el 25 «Hoy» lo recuerda.
  - **Borrado, cuando no queden entregas:** marcar cada entrega con su acta → resolver los pedidos pendientes → «Bajar el recorrido para el informe (CSV)» → «Eliminar los datos personales de la campaña» (escribir `ELIMINAR`) → el mismo día, las copias fuera del sistema. Plazo: seis meses desde la fecha de la última acta; «Hoy» avisa 30 días antes.
  - **31 dic:** posible plazo del programa de transparencia (PTEE) de la Gobernación; sin confirmar, hay que preguntar (`ops/obligaciones.md`, en #765). El ICA 2025 ya se presentó (18 dic).
  - **29 ene:** certificados de donación de 2026.
- **Pendiente de Sebas** (los del 13 dic siguen sin comprobar de nuevo): llave y token R2 del respaldo; desactivar el enlace viejo de Wompi de la Brigada; `FIRMA_RF_EMAIL`; autorizar el borrado del Worker `givegrow-alma` y su llave; qué hacer con el saldo que sobre de la bolsa común; contador (sin él desde el 30 nov, la firma de certificados lo necesita a él o a la RF); «niño identificado»; documento del voluntario; PayPal (textos, IPN y activar los eventos de devolución); convenios de Conciencia y Ancla; borrar la fundación de PRUEBA (inscripción 14); sueco y alemán con revisor nativo.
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
