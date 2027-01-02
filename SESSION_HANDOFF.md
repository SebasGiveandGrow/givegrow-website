# SESSION HANDOFF — estado vigente

> Actualizado: 2 ene 2027. **Este archivo se mantiene corto (menos de 8 KB).**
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

## Estado al 2 ene 2027

- **En producción:** todo el código hasta #791 (comprobado el 2 ene con `ops/en-produccion.mjs`). **Migraciones aplicadas hasta la 0073**; el deploy no sale si falta una.
- **PR abierto:** #530, términos de donación; espera revisión legal.
- **Del 24 dic al 2 ene** (detalle en cada PR):
  - **Dinero:** guías de 2027 desde la 001000 y pagos del 31 en su año (#782); la tarjeta nueva de una membresía se cobra y la vieja se retira (#787); cada membresía se cobra una vez por mes, el día en que empezó (#789); dos avisos del mismo pago dejan un solo aporte (#790); aviso cuando Wompi devuelve un pago (#769).
  - **Certificados:** ninguno sale sin las dos firmas (#783); los de Regalos llevan su destino (#766).
  - **Regalos:** el lote de entrega avisa si quedan regalos aparte (#764); los 3 pedidos tardíos de Leticia pasan con el acta del 8 dic, como «misma entrega» (#784); un correo que falló y luego salió deja de contar como fallido (#791).
  - **Sitio:** ronda visual (#778, #779, #784), textos y celular (#788), y correos, carnets y membresía en el idioma de la persona (#790).
  - **Publicación:** lo que se sirve va sin comentarios internos (#786), así que el md5 de un archivo en producción **ya no es** el del repo. Nada de bases locales en lo publicado (#785).
  - **Mira Mi Casa se cancela** (#777): formularios cerrados desde el 26 dic. Donar para reparar viviendas **sigue abierto** a propósito. No hacer nada más ahí sin que Sebas lo pida.
  - **Internet en las veredas** (#773): el botón de Niños del Futuro va directo al pago de Wompi y entra con su destino, `starlink-veredas`.
- **Panel:** guía en `ops/panel-admin.md`. Certificados en lote, no: se emiten uno por uno. Ojo: Enter sobre el botón «Emitir» enfocado **sí** emite.
- **Regalos, lo que falta** (pasos en `ops/regalos.md`):
  - **Leticia:** los 50 regalos financiados siguen sin marcar «Entregado» y el acta del 8 dic no está en el sistema. Lo hace Sebas: primero el acta, después el lote.
  - **La Guajira (Uribia):** sin entrega registrada. Lo que se compre con el fondo **no** va a «En especie».
  - **Cerrar la campaña a mano** en `/admin/regalos#ajustes`; el público ya la ve cerrada desde el 25 dic.
  - **Borrado, cuando no queden entregas:** resolver los pedidos pendientes → bajar el CSV del recorrido → «Eliminar los datos personales de la campaña» → el mismo día, las copias fuera del sistema. Plazo: seis meses desde la última acta.
- **Respaldo:** el latido y la alerta están en producción (#728), pero la Mac **todavía no respalda** (faltan la llave y el token R2 de solo lectura).
- **Fechas que vienen:**
  - **5 ene, 9:00 a. m.:** reintento de un cobro mensual que Wompi rechazó el 2 ene. Comprobar que salió.
  - **29 ene:** certificados de donación de 2026.
  - **15 abr:** ICA 2026. Las demás, en `ops/obligaciones.md`.
- **Pendiente de Sebas:** llave y token R2 del respaldo; desactivar el enlace viejo de Wompi de la Brigada; `FIRMA_RF_EMAIL`; autorizar el borrado del Worker `givegrow-alma` y su llave; qué hacer con el saldo que sobre de la bolsa común; contador (sin él desde el 30 nov, la firma de certificados lo necesita a él o a la RF); cuándo abre Apadrinamiento; eventos de devolución de PayPal; convenios de Conciencia y Ancla; borrar la fundación de PRUEBA (inscripción 14); sueco y francés con revisor nativo; la base de pruebas (sandbox), 51 migraciones atrás.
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
