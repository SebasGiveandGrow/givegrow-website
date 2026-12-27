/* ===== Give&Grow International - app.js (rebuild v4) ===== */
"use strict";

/* EL ORIGEN CANÓNICO DE LA FUNDACIÓN, con `www`. Existe como constante porque
   estaba escrito a mano en cinco sitios y en dos de ellos SIN el `www`, que es
   justo los dos por los que se sale desde Mira Mi Casa.

   NO ES COSMÉTICO: el ápex y el `www` sirven los dos el sitio entero y ninguno
   redirige al otro —comprobado, los dos devuelven 200—, así que son ORÍGENES
   DISTINTOS para el navegador. Quien sale de aquí por el enlace sin `www`
   aterriza en una copia donde su preferencia de tema y cualquier otra cosa
   guardada en el navegador no existen, y donde el `canonical` le está diciendo
   a Google que la buena es la otra.

   Lo que NO se hace aquí es redirigir el ápex al `www` en el Worker, que sería
   el arreglo de fondo. Tienta, y es exactamente el movimiento que en la mudanza
   de Mira Mi Casa dejó escrita la cicatriz de CORS: una petición XHR o un
   webhook mandado al host viejo muere si le contestan con un 302. Hay webhooks
   de Wompi y de PayPal configurados en paneles que no puedo leer desde aquí, y
   un pago que deja de confirmarse es mucho peor que un enlace sin `www`. Eso se
   decide mirando esos paneles, no adivinando. */
var ORIGIN_FUND = "https://www.thegiveandgrowproject.org";

/* ---------- I18N ---------- */
var I18N = {
  es: {
    "bc.pagina": "Página {a}–{b} de {t} casas publicadas, ordenadas por urgencia.",
    "bc.mas": "Ver las siguientes",
    "bc.ant": "Anteriores",
    "rep.err.espera": "Ya recibimos varios reportes desde este correo hace un momento. Espera unos minutos; si ya enviaste el tuyo, busca tu número de guía en el correo que te llegó.",
    "grat.falla": "No pudimos cargar los comercios aliados en este momento. No quiere decir que no haya: quiere decir que no lo pudimos comprobar. Vuelve a intentar en un rato.",
    "lang.fallo": "Couldn't load English — check your connection · No se pudo cargar el inglés — revisa tu conexión",
    "mod.fallo": "No pudimos cargar esta parte de la página. Revisa tu conexión e inténtalo de nuevo.",
    "nav.menu.aria": "Menú",
    "donar.via.aria": "Con qué pasarela pagar",
    "cv.ej.sirvecerca.alt": "Muro blanco agrietado junto a una puerta, con escombro al pie",
    "cv.ej.sirvelejos.alt": "Una casa completa vista desde la calle, con el piso de arriba en ladrillo a la vista",
    "cv.ej.nocerca.alt": "Una ventana fotografiada tan de cerca que llena todo el cuadro",
    "cv.ej.noangulo.alt": "Un muro fotografiado desde abajo y en diagonal, con cables por delante",
    "ff.web.ph": "https://tufundacion.org",
    "ff.instagram.ph": "@tufundacion",
    "ally.web.ph": "https://tuempresa.com",
    "ally.instagram.ph": "@tuempresa",
    "ally.desc.ph":"En tus propias palabras: quién es y qué hace tu empresa. Aparecerá en la ficha pública de tu empresa si se suma al Programa de Gratitud.",
    "ally.ben.ph": "Ej. 15% de descuento, un postre de cortesía…",
    "ally.nivel.ph": "Ej. Retoño en adelante",
    "ally.redime.ph": "Ej. mostrando la credencial digital",
    "nav.impactos":"ImpactOS",
    "impactos.ey":"La plataforma",
    "impactos.t":"ImpactOS: el registro detrás de cada aporte.",
    "impactos.lead":"ImpactOS ya opera en el registro, el rastreo y los certificados; otros módulos están en construcción. Es la capa que convierte una intención de donar en un registro con destino, evidencia y certificado.",
    "impactos.why.t":"Por qué existe",
    "impactos.why.p":"El problema del sector no es la falta de generosidad: es que casi nadie sostiene el registro. Sin un sistema, cada donación es un favor irrepetible — imposible de auditar, de repetir y de contar con precisión. ImpactOS existe para que dar deje de depender de la memoria de alguien.",
    "impactos.os.t":"Qué es",
    "impactos.os.p":"La capa que reúne en un solo lugar el registro de la red, el cálculo del impacto, la trazabilidad en terreno y los certificados. En español suena a impactos; en inglés significa Impact Operating System.",
    "impactos.using.t":"Ya lo estás usando",
    "impactos.using.p":"No hace falta imaginarlo. Casi todo lo que viste en este sitio sale de ImpactOS:",
    "impactos.live.t":"El HUB SOCIAL",
    "impactos.live.p":"El módulo en terreno: recibe, clasifica y redistribuye las donaciones, y produce el acta y la foto de cada entrega. Todo lo que este sitio puede probar sale de ahí.",
    "impactos.live.link":"Conoce el HUB SOCIAL",
    "impactos.u1.t":"El registro de la red",
    "impactos.u1.p":"El muro de aliadas se dibuja desde una sola fuente verificada: quién entró, en qué zona trabaja y con qué consentimiento se publica su material.",
    "impactos.u1.link":"Ver las fundaciones de la red",
    "impactos.u2.t":"El cálculo del impacto",
    "impactos.u2.p":"La calculadora no estima al aire: usa unidades documentadas por las propias fundaciones. Un plato de comida en Niños del Futuro cuesta $4.000, y de ahí sale la equivalencia que ves.",
    "impactos.u2.link":"Probar la calculadora",
    "impactos.u3.t":"El destino, desde el primer clic",
    "impactos.u3.p":"Cuando entras a donar desde la ficha de una fundación, el registro nace dirigido a ella. No es un campo que alguien llena después: queda en el aporte desde el comienzo.",
    "impactos.u4.t":"ALMA",
    "impactos.u4.p":"La interfaz que responde en lenguaje natural sobre la red, las membresías y el beneficio tributario, leyendo los mismos datos verificados.",
    "impactos.u4.link":"Conversar con ALMA",
    "impactos.rec.t":"Anatomía de un registro",
    "impactos.rec.p":"Esto es lo que ImpactOS guarda de una donación. La primera parte la armas tú con el sitio; la segunda la produce el HUB SOCIAL en terreno.",
    "impactos.rec.a":"Lo que armas con el sitio",
    "impactos.rec.b":"Lo que produce el HUB SOCIAL en terreno",
    "impactos.rec.r1.k":"Monto y moneda",
    "impactos.rec.r1.v":"$200.000 COP",
    "impactos.rec.r2.k":"Frecuencia",
    "impactos.rec.r2.v":"Mensual, anual o único",
    "impactos.rec.r3.k":"Destino",
    "impactos.rec.r3.v":"Dirigida a una fundación o al fondo general",
    "impactos.rec.r4.k":"Proyecto",
    "impactos.rec.r4.v":"Chefs del Futuro",
    "impactos.rec.r5.k":"Equivalencia (costo reportado por la fundación)",
    "impactos.rec.r5.v":"≈ 50 platos de comida al mes",
    "impactos.rec.r6.k":"Beneficio tributario",
    "impactos.rec.r6.v":"Descuento en renta del 25% del valor donado (Art. 257 ET), con el límite del Art. 258, si te aplica",
    "impactos.rec.r7.k":"Acta de recepción",
    "impactos.rec.r7.v":"Con foto de lo recibido",
    "impactos.rec.r8.k":"Acta de entrega",
    "impactos.rec.r8.v":"Firmada por quien recibe",
    "impactos.rec.r9.k":"Reporte fotográfico",
    "impactos.rec.r9.v":"Con cada entrega, en el rastreo",
    "impactos.rec.r10.k":"Certificado de donación",
    "impactos.rec.r10.v":"Revisado y firmado, no automático",
    "impactos.rec.note":"Los valores son un ejemplo; la estructura es la real.",
    "impactos.jor.t":"Anatomía de una jornada",
    "impactos.jor.p":"El registro no es solo de donaciones. Una jornada de voluntariado deja su propio rastro, con la misma estructura: lo que se acuerda antes de pisar terreno, y lo que queda documentado al cerrar.",
    "impactos.jor.a":"Lo que se acuerda antes",
    "impactos.jor.b":"Lo que queda al cerrar",
    "impactos.jor.r1.k":"Fundación anfitriona",
    "impactos.jor.r1.v":"La que acompaña a esa comunidad",
    "impactos.jor.r2.k":"Población acompañada",
    "impactos.jor.r2.v":"Del portafolio del HUB SOCIAL",
    "impactos.jor.r3.k":"Nivel de participación",
    "impactos.jor.r3.v":"Con el HUB SOCIAL, con Give&Grow o mixto",
    "impactos.jor.r4.k":"Verificaciones",
    "impactos.jor.r4.v":"La nuestra y la de la fundación",
    "impactos.jor.r5.k":"Registro de jornada",
    "impactos.jor.r5.v":"Asistentes, horas y actividad",
    "impactos.jor.r6.k":"Acta de entrega",
    "impactos.jor.r6.v":"Si la jornada entregó algo",
    "impactos.jor.r7.k":"Reflexión del voluntario",
    "impactos.jor.r7.v":"Anónima y agregada",
    "impactos.jor.r8.k":"Material fotográfico",
    "impactos.jor.r8.v":"Solo con consentimiento registrado",
    "impactos.jor.r9.k":"Reporte a la empresa",
    "impactos.jor.r9.v":"Redactado en clave de contribución",
    "impactos.jor.note":"Es el mismo principio del registro de una donación: si no quedó documentado, no ocurrió.",
    "impactos.jor.link":"Cómo medimos lo que pasa en una jornada",
    "impactos.next.t":"Hacia dónde va",
    "impactos.next.p":"Hay más módulos en diseño. No los nombramos todavía: un módulo anunciado no es un módulo entregado, y aquí solo publicamos lo que podemos demostrar. Cuando uno empiece a operar, aparecerá en esta página con su primera evidencia.",
    "med.ey":"Medición",
    "med.t":"Hasta dónde podemos afirmar.",
    "med.lead":"El trabajo en territorio es de la fundación aliada; nosotros lo amplificamos, lo registramos y lo reportamos. Esta página dice con qué respaldo hablamos — y dónde termina lo que podemos probar.",
    "med.contrib.t":"Contribución, no atribución",
    "med.contrib.p":"Give&Grow no causa el impacto por sí sola: la fundación hace el trabajo en su comunidad. Por eso todo reporte se redacta en clave de contribución. Es la forma técnicamente correcta y es lo que ya dice el lema: no reemplazamos a las fundaciones, las amplificamos.",
    "med.contrib.yk":"Así lo decimos",
    "med.contrib.yv":"Tu aporte contribuyó a que la fundación entregara N platos, con acta y foto.",
    "med.contrib.nk":"Así no",
    "med.contrib.nv":"Give&Grow alimentó a N niños.",
    "med.contrib.note":"La diferencia parece de redacción y no lo es: en la primera frase el mérito queda donde se hizo el trabajo, y el aporte queda verificable.",
    "med.esc.t":"Los tres peldaños",
    "med.esc.p":"Medir impacto tiene grados, y confundirlos es el error más común del sector. Estos son los tres, con el estado real de cada uno.",
    "med.e1.t":"Costo por unidad verificada",
    "med.e1.s":"Opera hoy",
    "med.e1.p":"Cuánto cuesta una unidad real de servicio. El costo lo reporta la fundación que la presta; cuando lo contrastamos con su soporte queda verificado, y la calculadora dice cuál es cuál. Un filtro de agua para una familia, con Entropika, cuesta $250.000: de ahí sale la equivalencia que ves al donar. Mide lo entregado.",
    "med.e2.t":"Outcomes observados",
    "med.e2.s":"En construcción",
    "med.e2.p":"Qué cambió en las personas, más allá de lo que se entregó. Los instrumentos de MIRA lo registran de forma agregada y anónima. Sin un profesional en el equipo observamos, no diagnosticamos: no emitimos resultados individuales ni conclusiones clínicas.",
    "med.e3.t":"Retorno social (SROI)",
    "med.e3.s":"No existe",
    "med.e3.p":"No lo publicamos, y no es prudencia decorativa: un SROI no es un cálculo, es un estudio. Exige proxies financieros, línea base, consulta a los grupos de interés y cuatro descuentos técnicos —peso muerto, atribución, desplazamiento y decaimiento—. Sin eso, un ratio de retorno social se desarma en la primera reunión, y con él se cae todo lo demás que sí es cierto.",
    "med.esc.note":"El primer peldaño mide lo entregado; el tercero mediría el valor del cambio producido. No son lo mismo. La materia prima ya existe: ImpactOS registra destino, unidad, acta, entrega y reporte. Lo que falta es la capa de resultados y el rigor metodológico, no los datos.",
    "med.pub.t":"Cómo publicamos un número",
    "med.pub.p":"Estas reglas gobiernan cualquier cifra de este sitio y de cualquier reporte que firmemos.",
    "med.pub.1":"Siempre agregado y anónimo: nunca un caso individual identificable.",
    "med.pub.2":"Con consentimiento registrado para cualquier material de la comunidad — foto, testimonio o diario.",
    "med.pub.3":"Con fecha de corte visible: un número sin fecha no es evidencia.",
    "med.pub.4":"Con la fuente declarada: qué instrumento lo produjo, sea acta, registro de jornada u observación.",
    "med.pub.5":"Las cifras de terceros se marcan como reportadas, nunca como propias.",
    "med.pub.6":"Preferimos la recencia al acumulado: cuántas jornadas y hace cuánto fue la última evidencia dice más que un total sin auditar.",
    "med.pub.7":"Sin ratios de retorno social mientras no exista el estudio que los sostenga.",
    "med.rep.ey":"Lo que recibe tu equipo",
    "med.rep.t":"El reporte para la empresa aliada",
    "med.rep.p":"Cuando un equipo participa en una jornada, esto es lo que recibe. La estructura es la real; los campos se llenan con lo que esa jornada haya producido, y nada más.",
    "med.rep.ttl":"Reporte de jornada",
    "med.rep.meta":"Con fecha de corte y número de registro",
    "med.rep.g1":"Lo que ocurrió",
    "med.rep.g1a":"Actividad realizada, con rol activo de la comunidad",
    "med.rep.g1b":"Participantes de la empresa y horas efectivas",
    "med.rep.g2":"Lo que se entregó · contribución verificable",
    "med.rep.g2a":"Unidades entregadas — soporte: acta de entrega",
    "med.rep.g2b":"Capacidad transferida — soporte: registro de aporte",
    "med.rep.g3":"Lo que se observó · agregado y anónimo",
    "med.rep.g3a":"En el equipo de la empresa: síntesis de la reflexión de cierre",
    "med.rep.g3b":"En los participantes: síntesis agregada de la observación",
    "med.rep.g4":"Trazabilidad",
    "med.rep.g4a":"Número de registro en ImpactOS",
    "med.rep.g4b":"Evidencia fotográfica, según el consentimiento otorgado",
    "med.rep.note":"Cada reporte incluye su nota metodológica: describe la contribución de la jornada, el trabajo en territorio es de la fundación aliada, y no constituye un cálculo de retorno social.",
    "med.map.ey":"Para el reporte de tu empresa",
    "med.map.t":"Cómo se traduce a los marcos que ya usa tu empresa",
    "med.map.p":"Ninguna empresa va a adoptar un marco nuevo: ya reporta en ODS, GRI o ESG. Por eso nuestro núcleo de indicadores viene con una capa de traducción.",
    "med.map.h1":"Nuestro indicador",
    "med.map.h2":"ODS",
    "med.map.h3":"GRI (referencia)",
    "med.map.h4":"ESG",
    "med.map.r1a":"Unidades de alimentación entregadas",
    "med.map.r1b":"2 · Hambre cero",
    "med.map.r1c":"413 Comunidades locales",
    "med.map.r1d":"Social",
    "med.map.r2a":"Formación y capacidades",
    "med.map.r2b":"4 · Educación de calidad",
    "med.map.r2c":"404 Formación",
    "med.map.r2d":"Social",
    "med.map.r3a":"Horas de voluntariado corporativo",
    "med.map.r3b":"17 · Alianzas",
    "med.map.r3c":"413 Comunidades locales",
    "med.map.r3d":"Social",
    "med.map.r4a":"Trazabilidad y certificación",
    "med.map.r4b":"16 · Instituciones sólidas",
    "med.map.r4c":"2 Gobernanza",
    "med.map.r4d":"Gobernanza",
    "med.map.r5a":"Alianzas con fundaciones verificadas",
    "med.map.r5b":"17 · Alianzas",
    "med.map.r5c":"2-6 Cadena de valor",
    "med.map.r5d":"Social y gobernanza",
    "med.map.note":"El mapeo se ofrece como referencia para que la empresa integre lo nuestro a su propio reporte. No auditamos ese reporte ni certificamos su cumplimiento.",
    "med.unlock.ey":"Lo que falta",
    "med.unlock.t":"Antes que presupuesto, el segundo peldaño necesita un profesional",
    "med.unlock.p":"Necesita un profesional. Un psicólogo voluntario podría validar los instrumentos de observación y definir hasta dónde se puede afirmar sin sobre-interpretar. El programa de voluntariado ya tiene el canal para recibirlo, sin pisar territorio si no quiere.",
    "med.unlock.cta":"Aportar mi profesión",
    "med.link":"Cómo medimos lo que pasa en una jornada",
    "med.link.os":"Ver el registro detrás de cada aporte",
    "alma.panel.sub":"Asistente de Labor Misional y Alianzas",
    "alma.close":"Cerrar ALMA",
    "alma.intro.t":"Pregúntale a ALMA, por ejemplo:",
    "alma.intro.x":"Cerrar las sugerencias de ALMA",
    "alma.q.rastro":"¿Cómo sé a dónde fue mi aporte?",
    "alma.q.logros":"¿Qué ha logrado Give&Grow hasta ahora?",
    "alma.q.horas":"¿Cuántas horas de voluntariado se han registrado?",
    "alma.q.entrar":"¿Cómo entra una fundación al HUB SOCIAL?",
    "alma.q.empresa":"¿Cómo puede participar mi empresa?",
    "alma.q.transferir":"¿Qué pasa después de transferir?",
    "alma.q.cert":"¿El certificado de donación es automático?",
    "alma.q.renta":"¿Cuánto puedo descontar en renta?",
    "alma.q.recibo":"¿Cuándo llega mi recibo?",
    "alma.q.acta":"¿Cuándo veo el acta y las fotos de la entrega?",
    "alma.q.exterior":"¿Puedo aportar desde el exterior?",
    "alma.q.journey":"¿Cómo funciona el Impact Journey?",
    "alma.q.hubcosto":"¿Cuesta algo aplicar al HUB SOCIAL?",
    "alma.q.hubdespues":"¿Qué le piden a la fundación después de la visita?",
    "alma.q.efirma":"¿Quién firma los estados financieros?",
    "alma.q.comercios":"¿Qué comercios dan beneficio hoy?",
    "alma.q.gratnivel":"¿Desde qué membresía aplica el Programa de Gratitud?",
    "alma.q.habitable":"¿Me dirán si mi casa es habitable?",
    "alma.q.peligro":"¿Qué hago si el peligro es ahora mismo?",
    "alma.q.reserva":"¿Apadrinar me deja elegir una casa?",
    "alma.q.aportar":"¿Qué puedo aportar a la reparación de viviendas?",
    "alma.q.ingque":"¿Qué hace un ingeniero voluntario?",
    "alma.q.ingdecl":"¿El ingeniero declara si una casa es habitable?",
    "alma.q.brigada":"¿Todavía puedo sumarme a la brigada?",
    "alma.q.insumos":"¿Dónde puedo llevar insumos?",
    "alma.q.quien":"¿Quién fundó Give&Grow?",
    "alma.q.desde":"¿Desde cuándo opera la Fundación?",
    "alma.note":"Respuestas generadas con inteligencia artificial. No escribas cédulas, direcciones ni datos de salud. Para datos oficiales, consulta Transparencia.",
    "nav.donar":"Donar",
    "nav.empresas":"Empresas",
    "nav.fundaciones":"Fundaciones",
    "nav.hub":"HUB SOCIAL",
    "nav.gratitud":"Programa de Gratitud",
    "nav.impacto":"Evidencia",
    "nav.origen":"Origen",
    "nav.d.empresas":"RSE, alianzas y empresas aliadas",
    "nav.d.gratitud":"Beneficios de comercios para los miembros",
    "nav.d.aliados":"El formulario para sumar tu empresa",
    "nav.d.membres":"Los cuatro niveles y sus beneficios",
    "nav.d.calc":"Simula tu aporte y tu beneficio tributario",
    "nav.d.track":"Sigue tu donación con su número de guía",
    "nav.miaporte":"Mi aporte",
    "nav.d.miaporte":"Rastrea tu donación y gestiona tu membresía",
    "nav.d.origen":"Cómo y por qué nació la fundación",
    "nav.d.impacto":"Lo que hicimos en 2026, y fotos de terreno",
    "nav.d.impactos":"El sistema que registra cada aporte",
    "nav.medicion":"Cómo medimos",
    "nav.d.medicion":"Hasta dónde podemos afirmar, y con qué respaldo",
    "nav.d.transp":"Registros oficiales y documentos públicos",
    "nav.d.faq":"Respuestas a las dudas más comunes",
    "nav.d.contacto":"Escríbenos o pasa por el HUB SOCIAL",
    "nav.transp":"Transparencia",
    "nav.contacto":"Contacto",
    "nav.faq":"FAQ",
    "bc.ey":"Triaje estructural",
    "bc.t":"Las casas que hemos revisado",
    "bc.lead":"Cada una fue reportada por su familia, revisada por un ingeniero voluntario y clasificada por urgencia. Esto no es una lista de casas que vayamos a reparar: es lo que encontramos.",
    "bc.aviso":"Aparecen sin nombre, sin dirección y sin fotos — solo el barrio o sector. Aparecen únicamente las familias que autorizaron que su caso fuera público, y esa autorización se puede retirar cuando quieran.",
    "bc.n.revisados":"casas revisadas",
    "bc.n.urgentes":"clasificadas urgentes",
    "bc.n.visitados":"ya visitadas",
    "bc.n.publicas":"con permiso para aparecer aquí",
    "bc.tabla.caso":"Caso",
    "bc.tabla.donde":"Dónde",
    "bc.tabla.casa":"La casa",
    "bc.tabla.pri":"Prioridad",
    "bc.tope":"Aquí se enseñan {v} de {t} casas publicadas. Van ordenadas por urgencia, así que las que no aparecen son las menos urgentes.",
    "bc.cl.urgente":"Prioridad de visita: alta",
    "bc.cl.programada":"Prioridad de visita: media",
    "bc.cl.no_requiere":"Prioridad de visita: no prioritaria",
    "bc.piso":"piso",
    "bc.pisos":"pisos",
    "bc.vacio":"Todavía no hay casos públicos. Aparecen cuando un ingeniero los clasifica y la familia autoriza que se muestren.",
    "bc.falla":"No pudimos consultar el banco en este momento. No quiere decir que no haya casas revisadas: quiere decir que no lo pudimos comprobar. Vuelve a intentar en un rato.",
    "bc.cargando":"Cargando…",
    "bc.cierre":"Lo que no decimos: si una casa es habitable. Eso lo define una visita y la autoridad de cada municipio. A cada familia se le escribe un concepto con lo que el ingeniero alcanzó a ver en sus fotos; lo que aparece aquí es solo cuánto corre la prisa.",
    "bc.tuya":"¿Tu casa se afectó y no está aquí?",
    "bc.apadrinar":"¿Quieres ayudar a repararlas?",

    /* DATOS ABIERTOS. El banco ya era público —se veía en una tabla y salía por
       una API— pero no era reutilizable: quien lo quisiera analizar tenía que
       raspar una página. El sector humanitario trabaja con hojas y con CSV. */
    "bc.od.ey":"Datos abiertos",
    "bc.od.t":"Descarga el registro y úsalo",
    "bc.od.p":"Este registro no está solo para mirarlo. Se descarga entero, en el formato que usa el sector, y se puede reutilizar citando la fuente. Lleva exactamente lo mismo que la tabla de arriba: sin nombres, sin direcciones y sin fotografías.",
    "bc.od.csv":"Descargar en CSV",
    "bc.od.json":"Ver la versión en JSON",
    "bc.od.dic.t":"Qué trae cada columna",
    "bc.od.d1":"caso — el número del caso. Es público y no identifica a nadie.",
    "bc.od.d2":"sector — el barrio o la zona que escribió la familia. Es lo único que ubica la vivienda, y a propósito no baja de ahí.",
    "bc.od.d3":"prioridad — urgente, programada, no_requiere o inevaluable. La escribió un ingeniero con matrícula verificada en el registro público del COPNIA.",
    "bc.od.d4":"material_muros — ladrillo, adobe, bahareque, prefabricado, madera o no_se. Va vacío si la familia no lo dijo.",
    "bc.od.d5":"pisos — cuántos pisos tiene, según la familia.",
    "bc.od.d6":"reportado_en — cuándo lo reportó la familia, en UTC. Colombia es UTC−5.",
    "bc.od.nota":"El CSV usa punto y coma como separador y lleva marca de orden de bytes, para que abra bien en Excel sin tocar nada. Se descargan hasta 5.000 registros; si alguna vez sobraran, la respuesta lo dice en sus cabeceras en vez de entregar un archivo corto con cara de completo.",
    "bc.od.uso":"Puedes reutilizar estos datos, incluso con fines comerciales, citando como fuente a Fundación Give&Grow International. Lo que te pedimos a cambio es lo mismo que nos exigimos: no afirmar con ellos más de lo que dicen. Una clasificación es un concepto hecho sobre fotografías, no un dictamen de habitabilidad.",
    "tbl.region":"Tabla que se desliza en horizontal. Con el teclado, usa las flechas.",
    "nav.casas":"Casas revisadas",
    "nav.d.casas":"El registro público del triaje, sin nombres ni direcciones",
    "mmc.nav.casa":"Revisa tu casa",
    "mmc.nav.casas":"Casas revisadas",
    "mmc.nav.ing":"Ingenieros",
    "mmc.nav.apad":"Apadrinar",
    "nav.idioma": "Idioma",
    "mmc.p.idx.t": "En esta página",
    "mmc.p.idx.aria": "Índice de esta página",
    "mmc.p.idx.reg": "Casas ya revisadas",
    "ing.fila.ey": "La fila ahora mismo",
    "ing.fila.cargando": "Consultando la fila…",
    "ing.fila.falla": "No pudimos consultar la fila en este momento. No quiere decir que esté vacía: quiere decir que no lo pudimos comprobar.",
    "ing.fila.vacia.t": "No hay ningún caso esperando.",
    "ing.fila.vacia.p": "Postúlate igual. Cuando entre el primero te escribimos, y solo entonces: el aviso sale cuando la fila pasa de vacía a tener algo, no por cada caso.",
    "ing.fila.uno": "caso espera a que alguien lo mire.",
    "ing.fila.varios": "casos esperan a que alguien los mire.",
    "ing.fila.espera": "El más antiguo lleva {d} días esperando.",
    "ing.fila.hoy": "El más antiguo entró hoy.",
    "mmc.perdido.t": "¿Ya reportaste tu casa y perdiste el enlace?",
    "mmc.perdido.wa": "Escríbenos por WhatsApp y te lo devolvemos.",
    "mmc.perdido.texto": "Hola, reporté mi casa en Mira Mi Casa y perdí el enlace. Mi nombre es ____ y mi barrio o vereda es ____.",
    "mmc.mio.t": "Ya tienes un caso guardado en este teléfono",
    "mmc.mio.abrir": "Abrir mi caso",
    "mmc.mio.olvidar": "Olvidarlo en este teléfono",
    "mmc.mio.nota": "Guardado solo en este teléfono, no en nuestros servidores. Quien use este teléfono puede abrirlo.",
    "cv.ok.wa": "Mandármelo por WhatsApp",
    "cv.wa.texto": "Este es el enlace de mi caso en Mira Mi Casa:",
    "mmc.wa.texto": "Hola, escribo por Mira Mi Casa.",
    "mmc.foot.t": "Mira Mi Casa",
    "mmc.foot.quien": "Quién responde",
    "mmc.foot.fuera": "En el sitio de la fundación, que es la entidad que responde por esto:",
    "mmc.aval":"La plataforma de Cimientos que Unen, un proyecto de Fundación Give&Grow International · NIT 901.948.930-2",
    "mmc.marca":"Mira Mi Casa",
    "mmc.nav.que":"Qué es esto",

    /* LA PUERTA DE ENTRADA DE MIRA MI CASA (`mmc.p.*`, de portada).
       Hasta hoy la raíz del subdominio caía directo en el paso 1 del formulario
       —«Antes de empezar», la lista de no te subas al techo—, así que el sitio
       nunca decía qué es esto, quién lo hace ni qué papeles existen. Quien no
       era una familia con la casa rota —un ingeniero, una empresa que quiere
       aportar— aterrizaba en un formulario que no es el suyo y tenía que
       deducir el resto del menú. */
    "mmc.p.ey":"Qué es Mira Mi Casa",
    "mmc.p.hero.ey":"Tras el sismo del 10 de agosto",
    "mmc.p.hero.alt":"Vivienda de dos plantas visitada por la brigada en Ansermanuevo, con el segundo piso en ladrillo a la vista",
    "mmc.p.b1.t":"Revisa tu casa",
    "mmc.p.b1.s":"Se afectó y quiero un concepto",
    "mmc.p.b2.t":"Soy ingeniero",
    "mmc.p.b2.s":"Quiero revisar casos",
    "mmc.p.b3.t":"Quiero apadrinar",
    "mmc.p.b3.s":"Puedo aportar a una reparación",
    "mmc.p.b.pie":"Las tres puertas del proyecto. Si no sabes cuál es la tuya, empieza por la primera.",
    "mmc.p.hero.pie":"Ansermanuevo, agosto de 2026. Una de las viviendas que visitó la brigada.",
    "mmc.p.pas.alt":"Edificio apuntalado con maderos y acordonado con cinta en El Águila, agosto de 2026",
    "mmc.p.pas.pie":"El Águila, agosto de 2026. Un muro apuntalado es exactamente el tipo de precaución que un ingeniero escribe en su concepto.",
    "mmc.p.t":"Tu casa, revisada por un ingeniero.",
    "mmc.p.lead":"Sin costo y desde tu teléfono. Subes fotos y un ingeniero voluntario con matrícula te escribe si hay señales para no permanecer en la casa o en una parte de ella, qué precauciones tomar y con qué materiales conviene reparar.",

    "mmc.p.rol.ey":"Quién hace qué",
    "mmc.p.rol.t":"Para que una casa avance hacen falta tres personas distintas",
    "mmc.p.rol.lead":"Cada una entra por su propia puerta y ninguna hace el trabajo de la otra.",
    "mmc.p.rol1.k":"Si tu casa se afectó",
    "mmc.p.rol1.t":"La familia reporta",
    "mmc.p.rol1.p":"Subes fotos desde el teléfono, sin cuenta y sin contraseña. Recibes un número de caso y un enlace privado: ahí ves en qué va tu caso y puedes sumar más fotos si te las piden. Es gratis, y en ninguna pantalla se te va a pedir dinero.",
    "mmc.p.rol1.cta":"Revisa tu casa",
    "mmc.p.rol2.k":"Si eres ingeniero o arquitecto",
    "mmc.p.rol2.t":"El ingeniero da el concepto",
    "mmc.p.rol2.p":"Te postulas con tu matrícula del COPNIA y la verificamos a mano en su registro público. Después miras los casos que quieras, cuando puedas, y escribes un concepto a distancia. No ves el nombre, el teléfono ni la dirección de la familia.",
    "mmc.p.rol2.cta":"Postularme como ingeniero",
    "mmc.p.rol3.k":"Si puedes aportar",
    "mmc.p.rol3.t":"Alguien apadrina la reparación",
    "mmc.p.rol3.p":"Materiales, mano de obra, transporte o dinero para las casas que ya tienen concepto. Registras lo que puedes dar y una persona del equipo te escribe. Aquí no se cobra nada en línea y no se reserva una casa concreta: el orden lo ponen los conceptos de los ingenieros, no las fotos.",
    "mmc.p.rol3.cta":"Quiero apadrinar",
    "mmc.p.rol.cierre":"Ninguna de las tres funciona sola: sin fotos no hay concepto, sin concepto no se sabe qué comprar, y sin materiales el concepto se queda en un papel.",

    "mmc.p.alc.ey":"El alcance",
    "mmc.p.alc.t":"Orientar, no dictaminar",
    "mmc.p.alc.lead":"Esta distinción gobierna el proyecto entero, así que va en la entrada y no en letra chica al final.",
    "mmc.p.si.t":"Lo que sí recibe una familia",
    "mmc.p.si.p":"Un concepto escrito y firmado por un ingeniero con matrícula: si hay señales para no permanecer en la casa o en alguna parte de ella, qué precauciones tomar mientras tanto, con qué materiales y en qué orden conviene repararla, y con qué prioridad conviene visitarla. Llega a su enlace privado, con el nombre y la matrícula de quien lo firmó.",
    "mmc.p.no.t":"Lo que no va a recibir",
    "mmc.p.no.p":"Una declaratoria de habitabilidad, que no es nuestra: evacuar o demoler lo decide la autoridad de cada municipio, por la Ley 1523 de 2012. Tampoco una visita garantizada, una fecha de respuesta ni la promesa de que su casa se repare. Buscaremos gestionar ayuda para todas las que podamos, y no podemos comprometerla casa por casa.",
    "mmc.p.alc.fotos":"Y hay un límite que ningún ingeniero puede saltarse: sobre fotos no se ve la cimentación, ni el suelo, ni si ese muro carga. Por eso «no puedo evaluar con esto» es una respuesta de primera clase del sistema, y al marcarla obliga a decir qué falta y se le pide a la familia.",

    "mmc.p.conf.ey":"Quiénes somos y qué no somos",
    "mmc.p.conf.t":"Esto es gratuito y no somos el Gobierno",
    "mmc.p.conf.lead":"Una marca nueva pidiendo fotos de tu casa en zona de desastre se parece bastante a una estafa. Así que lo decimos de frente y con qué comprobarlo.",
    "mmc.p.conf1.t":"Nunca te vamos a pedir dinero",
    "mmc.p.conf1.p":"Ni una cuota, ni un trámite, ni los datos de tu tarjeta o de tu cuenta. Este sitio no le cobra nada a una familia en ninguna pantalla. Si alguien te pide plata a nombre de Mira Mi Casa, no somos nosotros.",
    "mmc.p.conf2.t":"No gestionamos subsidios",
    "mmc.p.conf2.p":"No tenemos relación con los programas de vivienda del Estado y no tramitamos ayudas oficiales. Si lo que buscas es un subsidio, el camino es tu alcaldía. Aquí damos un concepto técnico y buscamos materiales, y eso es todo lo que hacemos.",
    "mmc.p.conf3.t":"Quién ve tus datos",
    "mmc.p.conf3.p":"Tu nombre, tu teléfono y tu dirección los ve el equipo que coordina la visita, y nadie más: el ingeniero que revisa tus fotos no los ve, porque para dar el concepto no hacen falta. En el registro público de casas solo aparece el barrio, y solo si lo autorizaste.",
    "mmc.p.conf.quien":"Mira Mi Casa es la plataforma de Cimientos que Unen, un proyecto de Fundación Give&Grow International: entidad sin ánimo de lucro con domicilio en Medellín, NIT 901.948.930-2. Si llegaste por uno de esos nombres y aterrizaste en otro, esa es la cadena, y no un cambiazo.",
    "mmc.p.conf.link":"Ver el registro y los documentos públicos de la fundación",

    "mmc.p.pas.ey":"Cómo avanza un caso",
    "mmc.p.pas.t":"Del teléfono de una familia al concepto de un ingeniero",
    "mmc.p.pas1.t":"Reportas tu casa",
    "mmc.p.pas1.p":"Unos datos, unas fotos y dos autorizaciones. Al final te quedan tu número de caso y tu enlace privado. Guárdalo: es con lo que vuelves.",
    "mmc.p.pas2.t":"Tu caso entra a la fila",
    "mmc.p.pas2.p":"No es orden de llegada: se mira primero lo que parece más grave según lo que contaste —si hubo heridos, si vive gente ahí, de qué son los muros—. Tu enlace te dice dos datos que puedes comprobar — cuántos días llevas esperando y cuántos casos siguen sin abrir.",
    "mmc.p.pas3.t":"Un ingeniero lo abre",
    "mmc.p.pas3.p":"Mira tus fotos y escribe el concepto. Si con lo que enviaste no alcanza, marca que no puede evaluar y te pedimos exactamente lo que falta: por eso el enlace también sirve para subir más.",
    "mmc.p.pas4.t":"El concepto llega a tu enlace",
    "mmc.p.pas4.p":"Con el nombre y la matrícula de quien lo firmó. A partir de ahí tu casa tiene algo concreto que pedir, y es lo que le mostramos a quien quiera apadrinar una reparación.",
    "mmc.p.pas.fecha":"Lo que no vas a encontrar es una fecha prometida. Los ingenieros son voluntarios y son menos que las casas: preferimos decírtelo a inventarte un plazo.",

    "mmc.p.fin.t":"Lo que ya se revisó está publicado",
    "mmc.p.fin.p":"Cada casa revisada aparece en un registro público sin nombres, sin direcciones y sin fotos: solo el sector y cuánta prisa corre. Es la forma que tenemos de probar lo que decimos en vez de pedirte que nos creas.",
    "mmc.p.fin.cta":"Ver las casas revisadas",
    "nav.estandares":"Marco de actuación",
    "nav.d.estandares":"Bajo qué normas trabajamos, y qué no afirmamos",
    "nav.g.emergencia":"Emergencia",
    "nav.regalos":"Regalos",
    "nav.regalos.m":"Mil regalos de Navidad",
    "nav.g.navidad":"Navidad",
    "nav.proyectos":"Nuestros proyectos",
    "nav.proyectos.c":"Proyectos",
    "nav.g.proyectos":"Proyectos",
    "pry.ey":"Nuestros proyectos",
    "pry.h1":"Lo que tenemos en marcha, y lo que ya entregamos.",
    "pry.lead":"Estos son los proyectos propios de la Fundación: campañas con fecha de cierre, programas que no se detienen y lo que ya cerramos. Los programas de las fundaciones aliadas están en el HUB SOCIAL, con su nombre: el crédito es de ellas.",
    "pry.curso.h":"En curso",
    "pry.perm.h":"Programas permanentes",
    "pry.cerr.h":"Lo que ya cerramos",
    "pry.cargando":"Cargando los proyectos…",
    "pry.error":"No pudimos cargar los proyectos. Revisa tu conexión y vuelve a intentarlo.",
    "pry.nota":"Las cifras de la red y de los programas se leen en vivo; las de lo que ya cerramos son datos fijos. Si una no carga, no la reemplazamos por un número a ojo.",
    "pry.vacio.curso":"Ahora mismo no hay una campaña abierta. Hoy puedes apoyar los programas de las fundaciones aliadas.",
    "pry.vacio.a1":"Donar a un programa",
    "pry.est.activa":"En curso",
    "pry.est.permanente":"Permanente",
    "pry.est.cerrada":"Cerrado",
    "pry.hasta":"Cierra el {f}",
    "pry.hoy":"Cierra hoy",
    "pry.quedan":"Quedan {n} días",
    "pry.queda1":"Queda 1 día",
    "pry.cerro":"Del {a} al {b}",
    "pry.a":"al",
    "pry.ver":"Ver el proyecto",
    "pry.av.regalos":"de {m} regalos ya tienen quien los regale",
    "pry.av.casas":"casas revisadas por ingenieros voluntarios",
    "pry.av.apu1":"unidad con su costo verificado, lista para apadrinar",
    "pry.av.apun":"unidades con su costo verificado, listas para apadrinar",
    "pry.av.red1":"fundación en la red",
    "pry.av.redn":"fundaciones en la red",
    "nav.g.red":"Red",
    "nav.brigada":"Brigada del sismo, agosto 2026",
    "nav.d.brigada":"El informe: qué se llevó y cómo se entregó",
    "nav.d.vivienda":"Sube fotos y recibe un concepto: si hay señales para no permanecer y con qué reparar",
    "nav.d.ingenieros":"Postúlate: mira fotos, di qué precauciones tomar y con qué reparar",
    "hero.eyebrow":"Colombia · ESAL · NIT 901.948.930-2",
    "hero.title":"Una alianza, muchas realidades.",
    "hero.lead":"Llevamos tu aporte a fundaciones de base verificadas en Colombia y te mostramos a dónde llegó. No las reemplazamos: las amplificamos. Y aquí, quien da también crece.",
    "hero.cta.donar":"Donar",
    "hero.cta.hub":"Conocer el HUB SOCIAL",
    "path.donar.t":"Quiero donar",
    "path.donar.s":"Como persona natural",
    "path.emp.t":"RSE empresarial",
    "path.emp.s":"Para mi empresa",
    "path.fund.t":"Somos fundación",
    "path.fund.s":"Unirme al HUB SOCIAL",
    "stat.rutas":"Rutas del modelo",
    "stat.pobl":"Poblaciones que buscamos alcanzar",
    "stat.traz":"Trazabilidad",
    "stat.fund":"Año de fundación",
    "hub.aliadas.soon.t":"Más fundaciones en camino",
    "hub.aliadas.soon.p":"Cada aliada entra una a una, con verificación y convenio. Estamos sumando con evidencia, no con promesas.",
    "home.hub.ey":"Cómo funciona",
    "home.hub.t":"Entras una vez. Llegas a varias realidades.",
    "home.hub.p":"Somos el puente entre tu aporte y fundaciones de base verificadas. Ese puente es el HUB SOCIAL, nuestra red de fundaciones verificadas, y cada aporte se rastrea con su número de guía.",
    "home.vuelta.t":"Y algo te vuelve",
    "home.vuelta.p":"Tu beneficio tributario, la evidencia de tu aporte y, si quieres, la invitación a una jornada.",
    "home.funds.ey":"La red, hoy",
    "home.funds.t":"Conoce las fundaciones",
    "home.funds.p":"Cada una entra con verificación y convenio; algunas son proyectos comunitarios de base, y lo decimos en su ficha. El costo de su unidad de impacto lo reporta la fundación. Donde dice «verificada», ya lo contrastamos con su soporte.",
    "home.funds.btn":"Ver todas en el HUB SOCIAL",
    "home.funds.una":"Una unidad verificada",
    "home.funds.rep":"Costo reportado por la fundación",
    "home.funds.vacio":"Estamos sumando las primeras fundaciones aliadas.",
    "home.hub.s1t":"Tú das","home.hub.s1p":"Eliges a dónde va tu aporte, con total claridad.",
    "home.hub.s2t":"El HUB SOCIAL conecta","home.hub.s2p":"Visitamos a cada fundación en territorio y firmamos convenio antes de canalizar tu aporte.",
    "home.hub.s3t":"La fundación entrega","home.hub.s3p":"El apoyo llega a la comunidad, con acta y registro.",
    "home.hub.s4t":"Recibes la evidencia","home.hub.s4p":"Recibo y número de guía al confirmarse el pago; el acta firmada y sus fotos aparecen en tu rastreo cuando la fundación entrega.",
    "home.hub.btn":"Conoce cómo funciona el HUB SOCIAL",
    "model.ey":"El modelo",
    "model.t":"El sector social opera fragmentado. Somos el puente.",
    "model.p":"Potenciamos fundaciones en campo, conectamos donantes con causas verificadas y creamos un ecosistema donde dar tiene beneficios reales para quien contribuye.",
    "model.btn":"Ver el HUB SOCIAL",
    "feat.hub.t":"HUB SOCIAL",
    "feat.hub.p":"Centro operativo. Cinco rutas que conectan alianzas, donaciones e impacto medible.",
    "feat.hub.tag":"Activo hoy",
    "feat.grat.t":"Programa de Gratitud",
    "feat.grat.p":"Red de empresas aliadas con descuentos exclusivos para todos los miembros activos.",
    "feat.grat.tag":"Nuevo",
    "feat.tax.t":"Beneficio tributario",
    "feat.tax.p":"Tu donación puede darte derecho a un descuento en renta equivalente al 25% del valor donado (Art. 257 ET), con el límite del Art. 258. Aplica a contribuyentes de renta en Colombia, depende de tu situación tributaria y requiere el certificado de donación.",
    "feat.tax.tag":"Para donantes",
    "traz.ey":"Cómo funciona",
    "traz.t":"Trazabilidad completa, de principio a fin.",
    "traz.btn":"Rastrea tu donación",
    "vis.lema":"Dar para crecer, crecer para dar más.",
    "traz.1.t":"Visita de contexto",
    "traz.1.p":"Conocemos a la fundación y la comunidad en terreno.",
    "traz.2.t":"Onboarding",
    "traz.2.p":"Perfil digital y convenio firmado entre las partes.",
    "traz.3.t":"Gestión de necesidades",
    "traz.3.p":"Conectamos la necesidad concreta con el donante adecuado.",
    "traz.4.t":"Entrega con acta",
    "traz.4.p":"Cada entrega queda documentada y verificada.",
    "traz.5.t":"Reporte fotográfico",
    "traz.5.p":"Cuando la fundación aliada entrega, su acta firmada y sus fotos quedan en el rastreo de tu aporte.",
    "origen.ey":"Nuestro origen",
    "origen.t":"Todo empezó con una tonelada de comida.",
    "origen.p1":"Tras semanas de gestión, una campaña alcanzó su meta: una tonelada de alimento para entregar a una fundación. Pero al llegar, la fundación no tenía cómo almacenar ni repartir todo ese alimento. Casi la mitad se perdió. Ver esa comida desperdiciarse —comida que a pocas cuadras alguien necesitaba— dejó una pregunta que no soltó al fundador: ¿cómo cierro la brecha entre los recursos y la necesidad, con lo que tengo a la mano?",
    "origen.p2":"Esa pregunta se volvió método. Give&Grow International nace de casi cuatro años de experiencia de campo de Juan Sebastián Navarro Osorio en La Guajira, la Sierra Nevada y las comunas de Medellín, anteriores a la Fundación. Se constituye por documento privado el 11 de abril de 2025, con registro en la Cámara de Comercio de Medellín el 19 de mayo de 2025, como Entidad Sin Ánimo de Lucro (ESAL), y la DIAN la califica en el Régimen Tributario Especial. El propósito: restaurar la confianza en el acto de dar, con trazabilidad y sin intermediarios opacos.",
    "e404.t":"Esta página no existe (todavía)",
    "e404.p":"El enlace que seguiste no lleva a ningún lugar de nuestro ecosistema. Pero cada camino aquí lleva a algo que sí importa.",
    "e404.home":"Volver al inicio","e404.hub":"Conocer el HUB SOCIAL",
    "live.donaciones":"Donaciones registradas",
    "live.entregas":"Entregas con evidencia",
    "live.trazable":"Cada una, rastreable",
    "live.note":"Números reales, actualizados desde nuestro registro. Empezamos con lo que podemos probar.",
    "track.cta.t":"¿Ya donaste? Sigue tu donación",
    "track.cta.p":"Con tu número de guía puedes ver en qué punto va tu aporte, hasta la evidencia de entrega.",
    "track.cta.btn":"Rastrear mi donación",
    "ally.ey":"Alianza empresarial",
    "ally.t":"Quiero ser aliado",
    "ally.lead":"Tu empresa puede apoyar el impacto de la forma que elija — sin costo, sin exclusividad, y con reconocimiento. Cuéntanos y te enviaremos el Convenio Marco de Alianza para revisar y firmar.",
    "ally.s.empresa":"Datos de la empresa",
    "ally.f.razon":"Razón social o nombre del emprendimiento *",
    "ally.f.nit":"NIT o documento",
    "ally.f.rep":"Representante legal",
    "ally.f.contacto":"Contacto (nombre y cargo) *",
    "ally.mas":"Cuéntanos más de tu empresa (opcional)",
    "ally.f.correo":"Correo *",
    "ally.f.tel":"Celular o WhatsApp *",
    "ally.f.ciudad":"Ciudad",
    "ally.f.web":"Sitio web",
    "ally.f.instagram":"Instagram",
    "ally.f.sector":"Sector o industria",
    "ally.sector.ph":"Selecciona…",
    "ally.sector.gastro":"Gastronomía",
    "ally.sector.moda":"Moda",
    "ally.sector.belleza":"Belleza y bienestar",
    "ally.sector.salud":"Salud y odontología",
    "ally.sector.serv":"Servicios profesionales",
    "ally.sector.comercio":"Comercio y retail",
    "ally.sector.otro":"Otro",
    "ally.sector.edu":"Educación",
    "ally.sector.tec":"Tecnología",
    "ally.sector.cons":"Construcción e inmobiliario",
    "ally.sector.ind":"Industria y manufactura",
    "ally.sector.fin":"Financiero y seguros",
    "ally.sector.log":"Energía, transporte y logística",
    "ally.sector.agro":"Agro y alimentos",
    "ally.f.sector.otro":"¿Cuál?",
    "ally.f.porque":"¿Por qué quiere aliarse tu empresa? (opcional)",
    "ally.porque.ph":"Qué mueve a tu empresa a apoyar, y si hay una causa o un territorio que le importe en particular.",
    "ally.porque.help":"Si la alianza se firma, esto es lo que cuenta la ficha de tu empresa en el sitio. Con tus palabras es mejor que con las nuestras.",
    "ally.f.aporta":"En una frase, ¿qué aporta tu empresa?",
    "ally.f.aporta.ph":"Ej. Padrinazgo de 200 platos al mes",
    "ally.f.desc":"Descripción del negocio (en tus propias palabras)",
    "ally.s.mods":"¿Cómo quieres apoyar? (elige una o varias)",
    "ally.m.don.t":"Donación",
    "ally.m.don.p":"En dinero o en especie, con certificado.",
    "ally.m.rse.t":"RSE",
    "ally.m.rse.p":"Canaliza tu responsabilidad social con impacto medible.",
    "ally.m.grat.t":"Programa de Gratitud",
    "ally.m.grat.p":"Ofrece un beneficio a la comunidad de la fundación.",
    "ally.m.serv.t":"Servicios",
    "ally.m.serv.p":"Gratuitos o con beneficio para población vulnerable.",
    "ally.m.vol.t":"Voluntariado corporativo",
    "ally.m.vol.p":"Tus colaboradores participan en jornadas diseñadas, con protocolo de cuidado.",
    "ally.m.dif.t":"Difusión",
    "ally.m.dif.p":"Das a conocer la labor en tus canales.",
    "ally.s.ficha":"Ficha del Beneficio (Programa de Gratitud)",
    "ally.f.ben":"¿Qué beneficio ofreces?",
    "ally.f.nivel":"¿Desde qué nivel de membresía?",
    "ally.f.redime":"¿Cómo se redime?",
    "ally.f.cond":"Condiciones o vigencia",
    "ally.s.serv":"Servicio para población vulnerable",
    "ally.f.servdet":"Describe el servicio",
    "ally.s.aut":"Autorizaciones",
    "ally.a.marca":"Autorizo mostrar públicamente el nombre, el logo y las redes de mi empresa para difundir la alianza. (Opcional: si no la marcas, tu empresa puede aportar de forma anónima.)",
    "ally.a.datos":"Autorizo el tratamiento de los datos conforme a la Ley 1581 de 2012.",
    "ally.a.licitud":"Declaro que la información es veraz y que los recursos y la actividad son de origen lícito.",
    "ally.submit":"Enviar solicitud",
    "ally.legal":"Enviar esta solicitud no constituye la alianza. La alianza se perfecciona con la firma del Convenio Marco, que te enviaremos a tu correo.",
    "ally.sending":"Enviando tu solicitud…",
    "ally.ok":"¡Recibimos tu solicitud! Te enviamos un correo de confirmación y pronto recibirás el Convenio Marco para firmar.",
    "ally.err.aut":"Para continuar, marca las dos autorizaciones obligatorias: la de datos y la de licitud.",
    "ally.err.mod":"Marca al menos una forma de apoyar.",
    "ally.err.ben":"Cuéntanos qué beneficio ofreces para el Programa de Gratitud.",
    "ally.err.serv":"Describe el servicio que ofreces a la población vulnerable.",
    "ally.err.send":"No pudimos enviar tu solicitud. Vuelve a intentarlo en un momento, o escríbenos a contacto@thegiveandgrowproject.org.",
    "ally.err.razon":"Nos falta la razón social o el nombre del emprendimiento.",
    "ally.err.contacto":"Escribe el nombre de la persona a quien le respondemos.",
    "ally.err.email":"Revisa el correo: parece que tiene algo raro.",
    "form.err.muchas":"Ya recibimos varios envíos desde este correo hace un momento. Si ya mandaste el tuyo, no hace falta repetirlo: te escribimos a ese correo. Si no, espera unos minutos y vuelve a intentarlo.",
    "form.lim.lleno":"llegaste al límite. Si pegaste un texto, revisa que no se haya cortado el final.",
    "rep.ey":"Ya transferí",
    "rep.t":"Repórtanos tu transferencia",
    "rep.lead":"Una transferencia no nos avisa sola. Repórtala aquí y te damos un número de guía al instante: con él sigues tu aporte, y cuando la verifiquemos contra el extracto te llega el recibo — y el certificado, si lo pediste.",
    "rep.monto":"Monto transferido (COP)",
    "rep.fecha":"Fecha de la transferencia",
    "rep.ref":"Número del comprobante (opcional, ayuda mucho)",
    "rep.ref.ph":"El número que aparece en tu comprobante o extracto",
    "rep.dest":"¿A dónde va?",
    "rep.nombre":"Nombre o razón social",
    "rep.email":"Correo",
    "rep.cert":"Quiero certificado de donación",
    "rep.datos":"Autorizo el tratamiento de mis datos para registrar y verificar este aporte, conforme a la Política de Privacidad.",
    "rep.btn":"Reportar mi transferencia",
    "rep.sending":"Registrando…",
    "rep.err":"No pudimos registrarlo. Intenta de nuevo o escríbenos.",
    "rep.err.monto":"Escribe el monto que transferiste.",
    "rep.err.min":"Aquí se reportan transferencias desde $5.000. Revisa que no le falten ceros al monto.",
    "rep.err.max":"Aquí se reportan transferencias de hasta $20.000.000. Si la tuya fue mayor, escríbenos y la registramos contigo.",
    "rep.err.fecha":"Falta la fecha de la transferencia.",
    "rep.err.nombre":"Falta tu nombre.",
    "rep.err.email":"Ese correo no parece válido.",
    "rep.err.datos":"Necesitamos tu autorización para tratar los datos.",
    "rep.ok.t":"Listo. Tu número de guía es",
    "rep.ok.p":"Guárdalo: con él sigues tu aporte en el rastreo. Todavía no está confirmado — verificamos cada transferencia contra el extracto antes de registrarla como recibida.",
    "rep.sube":"Sube tu comprobante (opcional)",
    "rep.sube.p":"Imagen o PDF, hasta 5 MB. Con el comprobante la verificación es directa: el equipo la cuadra contra el extracto sin tener que buscarla. Sin él hay que rastrearla a mano, y tarda más. En los dos casos la confirma una persona.",
    "rep.sube.ok":"Comprobante recibido. Gracias.",
    "rep.sube.err":"No pudimos subir el archivo.",
    "rep.link":"¿Ya transferiste? Repórtalo aquí",
    "cv.t":"Revisa tu casa",
    "cv.lead":"Si tu casa se afectó por el sismo, sube unas fotos. Un ingeniero voluntario te dice si hay señales para no permanecer en ella, qué precauciones tomar y con qué materiales conviene repararla.",
    "cv.aviso":"Esto no reemplaza una visita ni la declaratoria de tu municipio. Un ingeniero voluntario mira tus fotos y te escribe lo que alcance a ver desde ahí: qué precauciones tomar mientras tanto y, cuando puede decirlo con lo que enviaste, por dónde conviene empezar a reparar. Sobre fotos no se ve todo, así que hay cosas que ningún ingeniero va a firmar sin ir hasta la casa.",
    "cv.gestion":"Buscaremos gestionar ayuda para todas las casas que podamos, y no podemos comprometerla casa por casa. Preferimos decírtelo antes que prometerte algo que no depende solo de nosotros.",
    "cv.s1.t":"Antes de empezar",
    "cv.s1.0":"Si el peligro es AHORA —un muro a punto de caer, olor a gas, alguien atrapado— esto no es lo que necesitas: llama al 123 y a tu alcaldía. Un concepto sobre fotos no tiene fecha, y una emergencia no espera.",
    "cv.s1.1":"No entres si ves muros caídos, techos hundidos o columnas partidas. Toma las fotos desde afuera.",
    "cv.s1.2":"No te subas al techo ni a escaleras.",
    "cv.s1.3":"No muevas escombros para mostrar mejor el daño.",
    "cv.s1.4":"Si hueles a gas, sal y avisa. No prendas nada.",
    "cv.s1.5":"Si hay réplicas, espera. La casa va a seguir ahí.",
    "cv.s1.fin":"Mejor una foto de menos que un accidente. Si algo te da miedo, no lo hagas: escríbelo y ya.",
    "cv.s1.btn":"Entendido, continuar",
    "cv.s2.t":"Tu casa",
    "cv.nombre":"Tu nombre",
    "cv.tel":"Tu WhatsApp",
    "cv.tel.h":"Lo usamos para contactarte si necesitamos más fotos o para coordinar una visita.",
    "cv.email":"Correo (opcional)",
    "cv.sector":"Barrio o sector",
    "cv.sector.h":"Ejemplo: Cali, comuna 18. Esto es lo único que podría hacerse público algún día.",
    "cv.dir":"Dirección (solo para la visita)",
    "cv.dir.h":"No se publica nunca. Solo la ve el equipo para poder llegar.",
    "cv.material":"¿De qué son los muros?",
    "cv.mat.elige":"Elige una",
    "cv.mat.ladrillo":"Ladrillo o bloque",
    "cv.mat.adobe":"Adobe o tapia",
    "cv.mat.bahareque":"Bahareque",
    "cv.mat.prefabricado":"Prefabricado",
    "cv.mat.madera":"Madera",
    "cv.mat.no_se":"No sé",
    "cv.pisos":"¿Cuántos pisos?",
    "cv.anio":"¿De qué año es, más o menos?",
    "cv.anio.h":"Sirve una respuesta como «hace unos 20 años».",
    "cv.previo":"¿Tenía grietas ANTES del sismo?",
    "cv.habitada":"¿Vive alguien ahí ahora?",
    "cv.heridos":"¿Alguien se lastimó? (opcional)",
    "cv.heridos.h":"Es un dato de salud, así que contestarlo es opcional. Si lo marcas, tu caso se mira antes.",
    "cv.filtra":"¿Le entra agua cuando llueve?",
    "cv.nota":"¿Algo más que quieras contarnos?",
    "cv.nota.h":"Esto lo lee el ingeniero: no escribas aquí nombres, teléfonos ni direcciones.",
    "cv.s2.btn":"Siguiente",
    "cv.s3.t":"Las fotos",
    "cv.s3.h":"Las fotos se envían al final, cuando toques «Enviar mi caso». Mientras llegues hasta allá sin cerrar la página, no pierdes nada. Que no salgan personas en las fotos, y menos niños o niñas: lo que se necesita ver es la casa.",
    "cv.ej.h":"Estas cuatro son de casas que visitamos. Las dos primeras se pueden leer; las otras dos no, y con ellas habría que pedirte más.",
    "cv.ej.si":"SIRVE",
    "cv.ej.no":"NO ALCANZA",
    "cv.ej.1":"El daño de cerca: se ve por dónde va la grieta y qué tan ancha es.",
    "cv.ej.2":"Y la casa entera, para saber en qué parte está el daño.",
    "cv.ej.3":"Tan cerca que solo se ve la ventana. No se sabe en qué muro está ni qué le pasó.",
    "cv.ej.4":"De muy abajo y en diagonal: el muro sale torcido y el daño, si lo hay, no se alcanza a ver.",
    "cv.ej.fin":"Si no puedes tomar alguna sin arriesgarte, no lo hagas: cuéntalo en las observaciones y ya.",
    "cv.cat.conjunto":"La casa completa",
    "cv.cat.conjunto.h":"De lejos, que se vea entera.",
    "cv.cat.estructura":"Esquinas y columnas",
    "cv.cat.estructura.h":"De arriba abajo.",
    "cv.cat.dano":"Cada grieta",
    "cv.cat.dano.h":"Dos fotos: una de lejos y otra de cerca, con una moneda al lado para el tamaño.",
    "cv.cat.entorno":"El terreno alrededor",
    "cv.cat.entorno.h":"Si hay grietas en el suelo o un talud cerca.",
    "cv.add":"Agregar",
    "cv.video.h":"También puedes subir un video corto, de unos 30 segundos. Ojo: un video puede guardar el lugar donde se grabó; las fotos no, porque se lo quitamos antes de enviarlas.",
    "cv.subiendo":"Subiendo…",
    "cv.sub.prog":"Enviando tus fotos: {n} de {t}. No cierres esta página. El botón para mandarte el enlace por WhatsApp aparece al terminar.",
    "cv.sub.ok":"Listas. Ya tenemos tus {t} fotos.",
    "cv.sub.parcial":"Guardamos {n} de {t}. Aquí abajo te decimos cuáles no entraron y por qué; las puedes agregar desde tu enlace.",
    "cv.sub.nada":"No pudimos guardar tus fotos, pero tu caso quedó creado. Aquí abajo te decimos por qué; puedes agregarlas desde tu enlace.",
    "cv.sub.espera":"Sin señal por ahora: quedan {n} por enviar. Seguimos intentando solos; no cierres esta página.",
    "cv.sub.reintentar":"Reintentar ahora",
    "cv.err.sinfotos":"Sin fotos un ingeniero no puede evaluar tu casa. ¿Seguro que quieres enviarlo así?",
    "cv.err.espera":"Ya recibimos varios casos desde este número hace un momento. Espera unos minutos; si ya enviaste el tuyo, revisa el enlace que te dimos.",
    "cv.err.correo":"Revisa tu correo: parece incompleto. También puedes dejarlo vacío.",

    "cv.subido":"Guardada",
    "cv.err.grande":"pesa más de {mb} MB, que es el máximo. Si es video, grábalo más corto, de unos 30 segundos.",
    "cv.err.subir":"no se pudo subir. Intenta otra vez.",
    "cv.err.heic":"es una foto HEIC y este navegador no la puede leer. En el iPhone ve a Ajustes › Cámara › Formatos y elige «Más compatible», o toma una captura de pantalla de la foto y sube esa.",
    "cv.err.tipo":"ese formato no lo podemos recibir. Sirven fotos JPG, PNG o WebP y videos MP4 o MOV.",
    "cv.err.nofoto":"no se pudo leer como foto. Vuelve a tomarla con la cámara del teléfono y súbela otra vez.",
    "cv.err.cerrado":"el caso está cerrado y ya no recibe fotos.",
    "cv.err.archivo":"Un archivo",
    "cv.s3.btn":"Siguiente",
    "cv.s4.t":"Permisos",
    "cv.c1":"Autorizo que un ingeniero voluntario revise mis fotos para darme un concepto sobre mi casa: si hay señales para no permanecer en ella, qué precauciones tomar, con qué materiales conviene repararla, y con qué prioridad conviene visitarla.",
    "cv.c1.h":"Necesario para poder revisar tu caso.",
    "cv.c2":"Autorizo que mi caso aparezca, SIN mi nombre ni mi dirección, para buscar quién pueda ayudar con la reparación.",
    "cv.c2.h":"Opcional. Puedes retirarlo cuando quieras escribiéndonos.",
    "cv.enviar":"Enviar mi caso",
    "cv.enviando":"Enviando…",
    "cv.ok.t":"Listo. Este es tu número de caso",
    "cv.ok.enlace":"Este es el enlace de tu caso. Guárdalo o mándatelo por WhatsApp: cuando un ingeniero lo revise, aquí aparecerá su concepto.",
    "cv.ok.p":"Guárdalo. Con él puedes consultar tu caso cuando quieras.",
    "cv.ok.espera":"Un ingeniero voluntario lo va a revisar. Cuando tenga su concepto, aparecerá en tu enlace.",
    "cv.ok.copiar":"Copiar mi enlace",
    "cv.ok.copiado":"Enlace copiado",
    "cv.err.raro":"Algo en el formulario nos confundió y no llegó tu caso. Recarga la página e inténtalo otra vez; si vuelve a pasar, escríbenos.",
    "cv.err.envio":"No pudimos registrar tu caso. Revisa los datos e intenta otra vez.",
    "cv.err.nombre":"Falta tu nombre. Con eso el ingeniero sabe a quién le está escribiendo.",
    "cv.err.tel":"Falta tu WhatsApp, o tiene muy pocos números. Es por donde te avisamos: sin él no hay forma de volver a ti.",
    "cv.err.sector":"Falta el barrio o el sector. Sin eso no sabemos a dónde iría una visita.",
    "cv.err.consent":"Necesitamos tu autorización para que un ingeniero revise el caso.",
    "mc.t":"Tu caso",
    "mc.lead":"Aquí ves en qué va tu caso y puedes agregar fotos si hacen falta.",
    "mc.queja":"¿Algo no está bien con la atención que recibiste, o quieres dejarnos una sugerencia?",
    "mc.queja.link":"Escríbenos en el canal de quejas. Puedes hacerlo sin identificarte.",
    "mc.cargando":"Buscando tu caso…",
    "mc.err":"Ese enlace no abre ningún caso. Revisa que lo hayas copiado completo, hasta el final.",
    /* DISTINTA DE «mc.err» A PROPÓSITO. «Tu enlace está mal» es exactamente lo
       que NO hay que decirle a una familia cuando el enlace está bien y lo que
       falló fue la red: la manda a buscar un problema que no existe, y en zona
       de desastre con mala señal ese es el caso frecuente, no el raro. */
    "mc.err.red":"No pudimos cargar tu caso ahora mismo. Puede ser la señal: vuelve a intentarlo en un momento. Tu caso y tus fotos siguen guardados.",
    "mc.donde":"Dónde",
    "mc.fotos":"Fotos que enviaste",
    "mc.sin.t":"Todavía no lo ha revisado un ingeniero",
    "mc.sin.p":"Los casos se ordenan por lo que parece más grave según lo que contaste —si hubo heridos, si vive gente ahí, de qué son los muros— y después por espera. Cuando un ingeniero voluntario lo mire, la respuesta aparece en esta misma página.",
    "mc.falta.t":"Necesitamos un par de fotos más",
    "mc.falta.p":"Un ingeniero miró tu caso, pero con estas fotos no puede formarse un criterio. Esto es lo que hace falta:",
    "mc.res.t":"Un ingeniero ya revisó tu caso",
    "mc.res.reco":"Qué hacer, y con qué reparar:",
    "mc.aviso":"Esto no reemplaza una visita ni la declaratoria de tu municipio: es un concepto hecho a distancia, sobre las fotos que enviaste. Buscaremos gestionar ayuda para todas las casas que podamos, y no podemos comprometerla casa por casa.",
    "mc.respaldo.t":"Ya lo revisó un ingeniero.",
    "mc.respaldo.p":"Antes de entregarte el concepto estamos comprobando su matrícula en el registro del COPNIA, y eso lo hace una persona. En cuanto quede verificada, el concepto aparece aquí — no tienes que hacer nada.",
        "mc.informe":"Ver mi concepto en PDF",
    "mc.cl.urgente":"Prioridad de visita: alta",
    "mc.cl.programada":"Prioridad de visita: media",
    "mc.cl.no_requiere":"Prioridad de visita: no prioritaria",
    "mc.cl.inevaluable":"No se pudo evaluar con las fotos enviadas",
    "mc.cl.nota":"Esto no agenda una visita: dice qué tan pronto convendría que alguien fuera, no que alguien vaya a ir.",
    "mc.cl.urge":"Como la prioridad es alta, informa a tu alcaldía o al consejo municipal de gestión del riesgo. Si las cosas empeoran —la grieta crece, algo cruje, hay olor a gas— sal de la casa y llama al 123.",
    "mc.add.t":"Agregar fotos",
    "mc.add.p":"Puedes sumar fotos cuando quieras: si te pidieron algo, si el daño cambió, o si te faltó una parte de la casa.",
    "mc.add.seg":"Antes de tomarlas, lo mismo de siempre: no entres si ves muros caídos, techos hundidos o columnas partidas, no te subas al techo y no muevas escombros. Mejor una foto de menos que un accidente. Y que no salgan personas, sobre todo niños o niñas.",
    "mc.add.enviar":"Enviar las fotos",
    "mc.add.nada":"Elige al menos una foto.",
    "mc.add.subiendo":"Subiendo tus fotos… no cierres esta página.",
    "mc.add.ok":"Listo, ya las tenemos. Un ingeniero las va a ver.",
    "mc.add.pasa":"Elegiste {n} y solo caben {q} más. Quita algunas, o mándalas en dos veces.",
    "mc.sub.prog":"Enviando: {n} de {t}. No cierres esta página.",
    "mc.sub.parcial":"Guardamos {n} de {t}. Estas no entraron:",
    "mc.sub.nada":"No pudimos guardar ninguna. Tu caso está bien. Esto fue lo que pasó:",
    "mc.add.tope":"Este caso ya llegó al máximo de archivos. Escríbenos si necesitas cambiar alguno.",
    "mc.cerrado":"Este caso está cerrado. Si algo cambió en tu casa, escríbenos por WhatsApp con tu número de caso: el equipo revisa si corresponde reabrirlo.",
    "mc.fin.cerrado.t":"Este caso está cerrado",
    "mc.fin.cerrado.p":"Cerrarlo no es un concepto sobre tu casa ni dice si se puede habitar: significa que desde aquí no hay un paso más que dar con él. Si ya tenías un concepto, sigue abajo.",
    "mc.fin.descartado.t":"Este caso no siguió adelante",
    "mc.fin.descartado.p":"El equipo no continuó con este caso. Si crees que es un error, escríbenos por WhatsApp con tu número de caso y lo revisamos.",
    "mc.fin.dup":"Tenemos otro caso tuyo, el {n}, y ese es el que sigue abierto: el concepto aparece allí cuando esté. Si tienes su enlace, ábrelo ahí.",
    "mc.fin.visitado.t":"Alguien del equipo ya estuvo en tu casa",
    "mc.fin.visitado.p":"La visita quedó registrada. Lo que se vio allí lo tiene el equipo; si hay un concepto de las fotos, aparece en esta página.",
    "mc.espera.hoy":"Lo enviaste hoy.",
    "mc.espera.dia":"Lleva un día esperando.",
    "mc.espera.dias":"Lleva {d} días esperando.",
    "mc.espera.cola":"Ahora mismo hay {n} casos sin abrir. Se ordenan por lo que parece más grave y después por antigüedad, no por turno de llegada.",
    "mc.espera.solo":"Es el único caso sin abrir en este momento.",
    "mc.espera.sin":"No te damos una fecha porque no la tenemos, y prometerte una sería peor que decírtelo así.",
    "cv.ing.link":"¿Eres ingeniero o arquitecto y quieres revisar casos?",
    "ing.ey":"Ingenieros voluntarios",
    "ing.t":"Hay más casas dañadas que ingenieros para visitarlas.",
    "ing.lead":"Después del sismo del 10 de agosto llegan más solicitudes de las que un equipo alcanza a atender en terreno. Lo que pedimos no es que dictamines a distancia: es que mires unas fotos, digas si hay señales para no permanecer y qué conviene reparar y con qué.",
    /* LA PUERTA DEL INGENIERO QUE YA ENTRÓ UNA VEZ. Hasta hoy no existía: el
       enlace del triaje solo llegaba por correo al verificarle la matrícula, así
       que quien lo perdía no tenía DÓNDE buscarlo — ni en el subdominio, que es
       el nombre que reparte el proyecto, ni en ninguna otra parte del sitio.

       VA AQUÍ Y NO EN UNA SECCIÓN PROPIA. Esta página ya gasta su audacia en los
       pasos numerados y en la banda de «lo que va con tu nombre»; el sistema de
       diseño pide un solo elemento firma por pieza, así que esto es una línea
       discreta bajo la entrada y nada más. Y va ARRIBA, no al final: alguien que
       vuelve no debería recorrer el formulario de postulación —que no es para
       él— para encontrar su herramienta.

       EL COPY DICE LA CONDICIÓN, no solo la invitación. Si la matrícula no está
       verificada, Access va a negar la entrada; prometer «entrar» sin decir de
       qué depende sería mandar a alguien a una puerta cerrada sin avisarle. */
    "ing.volver.p":"Si ya te postulaste y verificamos tu matrícula, tu puerta es esta.",
    "ing.volver.cta":"Entrar al triaje",
    "ing.q.ey":"El alcance",
    "ing.q.t":"Orientar, no dictaminar",
    "ing.q.p":"Esta distinción no es una advertencia legal al pie: gobierna el proyecto entero, hasta el nombre de las columnas de la base. Si no la compartes, este no es el lugar — y preferimos decírtelo antes.",
    "ing.q1.t":"Lo que haces",
    "ing.q1.p":"Das un concepto a distancia: si hay señales para no permanecer en la casa o en una parte de ella, qué precauciones tomar mientras tanto, y con qué materiales y en qué orden conviene repararla. Y ordenas la fila: visita urgente, programada, no requiere por ahora, o no se puede evaluar con este material.",
    "ing.q2.t":"Lo que no haces",
    "ing.q2.p":"No declaras habitable ni inhabitable una vivienda, y nadie te va a pedir que firmes eso aquí: la declaratoria con efectos —evacuar, demoler— es de la autoridad municipal, por la Ley 1523 de 2012. Recomendar que no se use una parte de la casa mientras se revisa no es declararla inhabitable: es una precaución, y así queda escrita.",
    "ing.q3.t":"Por qué las fotos no alcanzan",
    "ing.q3.p":"No ves la cimentación, no ves el suelo y no sabes si ese muro carga. Por eso «no puedo evaluar con esto» es una respuesta de primera clase, y no un fracaso: al marcarla, el sistema te obliga a decir qué falta y se lo pide a la familia.",
    "ing.c.ey":"Cómo funciona",
    "ing.c.t":"De la postulación al primer caso",
    "ing.p1.t":"Te postulas",
    "ing.p1.p":"Con tu nombre, tu matrícula profesional y tu ciudad. Dos minutos.",
    "ing.p2.t":"Verificamos tu matrícula",
    "ing.p2.p":"La buscamos en el registro público del COPNIA. Lo hace una persona, así que no es inmediato: es el único filtro que tiene el proyecto y no lo queremos automático.",
    "ing.p3.t":"Te abrimos el acceso",
    "ing.p3.p":"Con tu correo, el que quieras — de la universidad, de la empresa o particular. Sin cuenta y sin contraseña: pides un código, te llega al buzón y entras.",
    "ing.p4.t":"Entras a la cola",
    "ing.p4.p":"Abres un caso, ves sus fotos y lo clasificas. No ves el nombre, ni el teléfono, ni la dirección de la familia: para dar el concepto no hacen falta, y quien las necesita para ir a visitar es el equipo de terreno.",
    "ing.f.t":"Lo que va con tu nombre",
    "ing.f.p":"La familia recibe un PDF con tu nombre, tu matrícula y lo que escribiste. Por eso puedes revisar los casos que quieras y ninguno que no quieras, y por eso siempre está abierta la salida de pedir más material. Nada de esto se cobra, en ninguna dirección.",
    "ing.form.ey":"Postularte",
    "ing.form.t":"Cuéntanos quién eres",
    "ing.form.lead":"No hay mínimo de casos ni horario. Lo que sí hay es una verificación antes de empezar.",
    "ing.nombre":"Nombre completo",
    "ing.email":"Correo",
    "ing.email.h":"Con este mismo correo entrarías a la plataforma. Puede ser de universidad, de empresa o particular.",
    "ing.tel":"Celular o WhatsApp",
    "ing.ciudad":"Ciudad",
    "ing.matricula":"Matrícula profesional",
    "ing.matricula.h":"La que aparece en tu tarjeta del COPNIA. Es lo que vamos a verificar en su registro público.",
    "ing.esp":"Tu especialidad",
    "ing.esp.estructural":"Ingeniería estructural",
    "ing.esp.civil":"Ingeniería civil",
    "ing.esp.geotecnia":"Geotecnia",
    "ing.esp.arquitectura":"Arquitectura",
    "ing.esp.otra":"Otra",
    "ing.esp.cual":"¿Cuál?",
    "ing.posgrado":"Especialización, maestría o doctorado (opcional)",
    "ing.posgrado.ph":"Especialización en estructuras, Universidad Nacional",
    "ing.posgrado.h":"Si tienes varios, sepáralos con comas.",
    "ing.diplomados":"Diplomados o cursos (opcional)",
    "ing.diplomados.ph":"Evaluación de daños post-sismo, patología de estructuras…",
    "ing.diplomados.h":"Cuentan los cortos y los de gremio. Si es sobre evaluación post-sismo, dilo: eso pesa aquí.",
    "ing.otros":"Otros conocimientos, dentro o fuera de la ingeniería (opcional)",
    "ing.otros.ph":"Construcción en bahareque o tapia, trabajo con comunidad, lengua indígena, gestión del riesgo…",
    "ing.otros.h":"Nos sirve tanto como un título. Muchas de estas casas son de adobe o bahareque, y quien sabe leerlas no siempre lo aprendió en la universidad.",
    "ing.exp":"Años de ejercicio (opcional)",
    "ing.exp.ph":"Sirve una respuesta como «unos 12 años».",
    "ing.disp":"Cuántos casos podrías mirar por semana (opcional)",
    "ing.disp.ph":"Dos o tres, cinco, los que lleguen…",
    "ing.msg":"¿Algo que quieras contarnos? (opcional)",
    "ing.msg.ph":"Experiencia en evaluación post-sismo, en qué zona estás, qué dudas tienes.",
    "ing.alcance":"Entiendo que doy un concepto a distancia —permanencia, precauciones, materiales y prioridad de visita— y que NO es un dictamen de habitabilidad: esa declaratoria es de la autoridad municipal. Recomendar que no se use una parte de la casa mientras se revisa es una precaución, no una declaratoria.",
    "ing.alcance.h":"Es la condición del proyecto. La declaratoria con efectos le corresponde a la autoridad municipal, y nunca se te va a pedir que la firmes a distancia.",
    "ing.datos":"Autorizo el tratamiento de mis datos para que Give&Grow verifique mi matrícula y me contacte sobre el triaje, conforme a la Ley 1581 de 2012 y a su Política de Privacidad.",
    "ing.submit":"Enviar mi postulación",
    "ing.nada":"Nada de esto se cobra, en ninguna dirección.",
    "ing.sending":"Enviando…",
    "ing.ok":"Recibimos tu postulación. Te escribimos cuando verifiquemos tu matrícula.",
    "ing.err.nombre":"Falta tu nombre.",
    "ing.err.email":"Revisa tu correo: no parece una dirección válida.",
    "ing.err.matricula":"Falta tu matrícula profesional. Es lo que vamos a verificar.",
    "ing.err.esp":"Dinos cuál es tu especialidad.",
    "ing.err.ciudad":"Falta tu ciudad.",
    "ing.err.alcance":"Necesitamos que confirmes el alcance: das un concepto a distancia, no un dictamen de habitabilidad.",
    "ing.err.datos":"Sin tu autorización de datos no podemos guardar la postulación.",
    "ing.err.send":"No pudimos enviar tu postulación. Revisa los datos e intenta otra vez.",
    "ap.ey":"Apadrinar",
    "ap.t":"Ayudar a reparar una casa",
    "ap.lead":"Hay familias que ya tienen el concepto de un ingeniero y saben qué necesita su casa: unas tejas, un muro apuntalado, cemento, una puerta. Lo que falta es con qué. Aquí registras lo que puedes aportar y alguien del equipo te escribe.",
    "ap.no.t":"Lo que apadrinar aquí no es",
    "ap.no.1.t":"No eliges la casa",
    "ap.no.1.p":"Qué casas se atienden lo ordenan los conceptos escritos de los ingenieros. La necesidad tiene un orden y una fotografía no es ese orden: dejar elegir pondría primero la casa más fotografiable, no la más urgente.",
    "ap.no.2.t":"No declara nada habitable",
    "ap.no.2.p":"Ni el concepto del ingeniero ni una reparación declaran que una vivienda se pueda habitar. Esa declaratoria, con efectos como evacuar o demoler, es de la autoridad municipal por la Ley 1523 de 2012.",
    "ap.no.3.t":"No se cobra aquí",
    "ap.no.3.p":"Este formulario no pide datos de pago ni cobra nada. Registra lo que ofreces y una persona del equipo te contacta para acordar los detalles.",
    "ap.ev.ey":"Qué vuelve",
    "ap.ev.t":"Evidencia, no un agradecimiento",
    "ap.ev.p":"Recibo y número de guía al confirmarse el pago; el acta firmada y sus fotos aparecen en el rastreo cuando la fundación entrega: qué se entregó, dónde y con qué fundación del territorio. No prometemos una casa con tu nombre; publicamos lo que efectivamente se hizo.",
    "ap.ev.link":"Ver las casas revisadas",
    "ap.form.ey":"Tu ofrecimiento",
    "ap.form.t":"Cuéntanos qué puedes aportar",
    "ap.form.lead":"No hay mínimo. Un bulto de cemento sirve, y una empresa que done treinta también.",
    "ap.nombre":"Nombre completo",
    "ap.email":"Correo",
    "ap.tel":"Celular o WhatsApp",
    "ap.ciudad":"Desde qué ciudad escribes (opcional)",
    "ap.quien":"Escribes como",
    "ap.quien.persona":"Persona",
    "ap.quien.empresa":"Empresa u organización",
    "ap.org":"Nombre de la empresa u organización",
    "ap.aporte":"Qué puedes aportar",
    "ap.aporte.materiales":"Materiales de reparación",
    "ap.aporte.mano_obra":"Mano de obra",
    "ap.aporte.transporte":"Transporte de materiales",
    "ap.aporte.dinero":"Un aporte en dinero",
    "ap.aporte.otra":"Otra forma",
    "ap.detalle":"Qué exactamente",
    "ap.detalle.ph":"Tejas de zinc, cemento, una cuadrilla de dos albañiles un sábado, un camión que suba al Quindío.",
    "ap.detalle.h":"Sé concreto si puedes. Es lo que nos permite cruzarlo con lo que los ingenieros escribieron que hace falta.",
    "ap.alcance":"Cuánto o cuándo (opcional)",
    "ap.alcance.ph":"Veinte bultos, una vez al mes, disponible desde septiembre.",
    "ap.sector":"Territorio, si tienes preferencia",
    "ap.sector.cualquiera":"Donde más se necesite",
    "ap.sector.cali":"Cali",
    "ap.sector.pereira":"Pereira",
    "ap.sector.manizales":"Manizales",
    "ap.sector.armenia":"Armenia",
    "ap.sector.choco":"Chocó",
    "ap.sector.h":"Lo tenemos en cuenta, pero no es un compromiso: la prioridad la siguen ordenando los conceptos de los ingenieros.",
    "ap.concepto":"Entiendo que apadrinar NO reserva una casa concreta y que Give&Grow decide qué viviendas se atienden con los conceptos de los ingenieros.",
    "ap.concepto.h":"Es la condición del proyecto, y está aquí para que no haya malentendido después. Si lo que buscas es apoyar una casa que ya conoces, escríbenos y lo hablamos de frente.",
    "ap.datos":"Autorizo el tratamiento de mis datos para que Give&Grow me contacte sobre este ofrecimiento, conforme a la Ley 1581 de 2012 y a su Política de Privacidad.",
    "ap.submit":"Enviar mi ofrecimiento",
    "ap.nada":"Este formulario no cobra nada ni pide datos de pago.",
    "ap.sending":"Enviando…",
    "ap.ok":"Recibimos tu ofrecimiento. Alguien del equipo te escribe para acordar los detalles.",
    "ap.err.nombre":"Falta tu nombre.","ap.err.aporte":"Elige qué puedes aportar: materiales, mano de obra, transporte o dinero.",
    "ap.err.email":"Revisa tu correo: no parece una dirección válida.",
    "ap.err.detalle":"Cuéntanos qué puedes aportar, aunque sea en una línea.",
    "ap.err.concepto":"Necesitamos que confirmes esto: apadrinar no reserva una casa concreta.",
    "ap.err.datos":"Sin tu autorización de datos no podemos guardar el ofrecimiento.",
    "ap.err.send":"No pudimos enviar tu ofrecimiento. Revisa los datos e intenta otra vez.",
    "track.ey":"Trazabilidad real",
    "track.t":"Rastrea tu donación",
    "track.lead":"Tu recibo trae un número de guía único. Escríbelo y sigue el recorrido de tu aporte, de principio a fin.",
    "track.ph":"GG-2026-000001",
    "track.aria":"Número de guía de tu donación",
    "calc.slider.aria":"Ajusta el monto de tu donación",
    "calc.manual.aria":"Escribe el monto de tu donación",
    "track.btn":"Rastrear",
    "track.noguide":"No tengo mi guía",
    "donar.foto.alt":"Territorio wayuu en la Alta Guajira, con burros de carga bajo los árboles",
    "donar.conf.1":"ESAL · NIT 901.948.930-2",
    "donar.conf.2":"Régimen Tributario Especial",
    "donar.conf.3":"Certificado de donación si lo pides, con la firma del Representante Legal y la Revisora Fiscal",
    "donar.conf.4":"Rastreo con número de guía",
    "franja.ey":"Verifica antes de pagar",
    "franja.1.k":"Entidad",
    "franja.1.v":"ESAL · NIT 901.948.930-2 · vigilada por la Gobernación de Antioquia.",
    "franja.1.a":"Consultar en el RUES",
    "franja.2.k":"Régimen Tributario Especial",
    "franja.2.v":"Si declaras renta en Colombia, tu aporte puede servir para el descuento del Art. 257 ET, con el certificado que firman el Representante Legal y la Revisora Fiscal.",
    "franja.2.a":"Cuándo aplica el descuento",
    "franja.3.k":"Trazabilidad",
    "franja.3.v":"Cada aporte lleva su número de guía, y con él lo rastreas.",
    "franja.3.a":"Rastrear una guía",
    "franja.4.k":"Cuentas",
    "franja.4.v":"Estados financieros 2025, publicados y firmados.",
    "franja.4.a":"Ver los estados financieros (PDF)",
    "track.foto.alt":"Equipo de la brigada frente a una vivienda en Marsella, agosto de 2026",
    "track.ej.ey":"Antes de buscar",
    "track.ej.t":"Así se ve un aporte de principio a fin",
    "track.ej.1.t":"Recibida",
    "track.ej.1.p":"Cuando el pago se confirma, te llega el recibo con tu número de guía. Con él vuelves aquí.",
    "track.ej.2.t":"En distribución",
    "track.ej.2.p":"Tu aporte pasa a la fundación aliada o al destino que elegiste.",
    "track.ej.3.t":"Entregada",
    "track.ej.3.p":"Cuando la aliada entrega, el acta firmada y las fotos de las entregas de tu destino aparecen en tu rastreo.",
    "track.ej.cert":"Si pediste certificado de donación, se emite aparte: lo firman el Representante Legal y la Revisora Fiscal, y te lo enviamos cuando esté firmado.",
    "track.loading":"Buscando tu donación…",
    "track.err.load":"No pudimos cargar la información en este momento. Intenta de nuevo en un momento.",
    "track.nf.t":"No encontramos esa guía",
    "track.nf.p":"No hay ninguna donación con la guía {guia}. Revisa que esté bien escrita (formato GG-AAAA-000000) o solicita que te la reenviemos.",
    "track.since":"Registrada el",
    "track.type.dinero":"Donación en dinero",
    "track.type.especie":"Donación en especie",
    "track.mode.fondo":"Fondo general",
    "track.mode.dirigida":"Donación dirigida",
    "track.delivered.t":"Entregada con evidencia",
    "track.foot":"Cada cambio de estado queda registrado. Cuando tu donación se entregue, aquí verás el acta y el reporte.",
    "track.qr.alt":"C\u00f3digo QR que abre el rastreo de este aporte",
    "track.qr.p":"Gu\u00e1rdalo o comp\u00e1rtelo: lleva directo a esta pantalla, sin teclear la gu\u00eda.",
    "track.ng.t":"¿Perdiste tu número de guía?",
    "track.ng.p":"Escribe el correo con el que donaste y te dejamos el mensaje listo para enviárnoslo. Te respondemos con tu número de guía.",
    "track.ng.btn":"Solicitar mi guía",
    "track.ng.invalid":"Escribe un correo válido, por favor.",
    "track.ng.sent":"Abrimos tu correo con la solicitud lista para enviar. Te responderemos con tu guía.",
    "track.ng.mailsubj":"Solicitud de guía de donación",
    "track.ng.mailbody":"Hola, hice una donación con el correo {email} y quiero solicitar mi número de guía para rastrearla. Gracias.",
    "ma.ey":"Para quien ya aportó",
    "ma.t":"Mi aporte",
    "ma.lead":"Lo tuyo, en un solo lugar: el recorrido de cada donación, tu membresía y tu certificado. No hay cuenta ni contraseña que recordar: basta tu número de guía o el correo con el que te inscribiste.",
    "ma.track.t":"Rastrear mi donación",
    "ma.track.p":"Escribe el número de guía que llegó con tu recibo y mira en qué va: recibida, en distribución o entregada, con el acta firmada cuando la fundación entrega.",
    "ma.track.ng":"¿No tienes tu guía? Pídela aquí →",
    "ma.mem.t":"Mi membresía",
    "ma.mem.p":"Escribe el correo con el que te inscribiste y te enviamos un enlace privado a tu membresía, y el de tu carnet digital. Desde ahí ves su estado, el último cobro y la tarjeta, y la terminas cuando quieras, sin escribirle a nadie.",
    "ma.mem.btn":"Recibir el enlace",
    "ma.mem.href":"/membresia",
    "ma.mem.tarjeta":"¿Cambiaste de tarjeta? Actualízala →",
    "ma.mem.paypal":"Si te hiciste miembro por PayPal, con el mismo correo te enviamos el enlace a tu carnet. La suscripción se gestiona desde tu propia cuenta de PayPal: desde aquí no podemos detenerla.",
    "verif.door.t":"¿Atiendes un comercio aliado?",
    "verif.door.p":"Comprueba que el carnet de un miembro esté vigente: escribe su código o su número de cédula, o escanea su QR con tu propio celular.",
    "verif.door.a":"Verificar un carnet de membresía",
    "verif.door.href":"/verificar",
    "foot.verificar":"Verificar un carnet",
    "foot.portal":"Portal de fundaciones",
    "ma.cert.t":"¿Necesitas tu certificado de donación?",
    "ma.cert.p":"Se pide al donar, marcando «Quiero certificado de donación». No sale automático: lo firman el Representante Legal y la Revisora Fiscal, y te lo enviamos al correo cuando está firmado. Aplica a donaciones en pesos, para el impuesto de renta en Colombia.",
    "ma.cert.p2":"¿No lo marcaste, o ya pasó un tiempo y no te ha llegado? Escríbenos con tu número de guía y lo revisamos.",
    "ma.cert.btn":"Escribirnos →",
    "a11y.skip":"Saltar al contenido",
    "hub.intro.ey":"El HUB SOCIAL",
    "hub.intro.t":"¿Qué es un HUB?",
    "hub.hero.t":"El puente entre quien da y quien ya trabaja en terreno.",
    "hub.hero.p":"Conectamos a donantes y empresas con fundaciones de base, verificadas una a una. Cada entrega se documenta con acta y se sigue con número de guía.",
    "hub.hero.f1":"Verificación una a una",
    "hub.hero.f2":"Convenio gratuito",
    "hub.hero.f3":"Acta y número de guía",
    "hub.intro.p1":"Un HUB es un punto de encuentro: un lugar donde se conectan personas, recursos y capacidades que por separado no se encontrarían. No reemplaza a quienes ya trabajan; los articula para que su esfuerzo llegue más lejos.",
    "hub.intro.t2":"Entonces, ¿qué es el HUB SOCIAL de Give&Grow?",
    "hub.intro.p2":"Es nuestro motor operativo en terreno: el puente que conecta la generosidad de donantes y empresas con fundaciones de base verificadas, de forma trazable y sostenible. Recibes recibo y número de guía al confirmarse el pago; el acta firmada y sus fotos aparecen en tu rastreo cuando la fundación entrega.",
    "hub.found.ey":"Fundaciones del HUB SOCIAL",
    "hub.found.t":"Quiénes forman la red hoy",
    "hub.found.p":"Hoy la red reúne fundaciones aliadas y otras en proceso de vinculación. Cada una entra una a una, con verificación y convenio — sin nombres ni cifras infladas.",
    "hub.aporta.ey":"Aliadas que aportan",
    "hub.aporta.t":"Fundaciones que fortalecen el HUB SOCIAL",
    "hub.aporta.p":"No todas las aliadas entran a recibir. Algunas fundaciones suman capacidades, servicios y conocimiento que hacen más fuerte al HUB SOCIAL y a Give&Grow — y así llegan mejor a las comunidades.",
    "hub.aporta.empty":"Estamos formalizando las primeras aliadas que aportan al HUB SOCIAL. Aquí verás qué le entrega cada una — con evidencia, no promesas.",
    "net.type.foundation.aporta":"Aliada que aporta",
    "hub.routes.ey":"Cómo operamos",
    "hub.t":"Cinco rutas. Un solo propósito.",
    "hub.lead":"El centro operativo donde alianzas, donaciones e impacto se encuentran.",
    "hub.r1.t":"Alianzas con Fundaciones",
    "hub.r1.p":"Fortalecemos a fundaciones verificadas con logística y visibilidad, sin reemplazar su labor. Ejemplo real: Fundación Niños del Futuro, en Manrique (Medellín), con Chefs del Futuro y Borboletas.",
    "hub.r2.t":"Gestión de Donaciones",
    "hub.r2.p":"Donaciones en especie y monetarias con trazabilidad completa: acta, foto y reporte. Ejemplo real: en la Fundación Niños del Futuro un plato de comida cuesta $4.000 y tu aporte se traduce en platos entregados, con evidencia.",
    "hub.r3.t":"Social Grow",
    "hub.r3.p":"Fortalecer las capacidades de las propias fundaciones aliadas: esa línea la estamos construyendo. La formación que ya ocurre en la red la hacen ellas — nuestro papel es canalizar recursos, documentarla y darle visibilidad.",
    "hub.form.ey":"Formación",
    "hub.form.t":"La red ya forma",
    "hub.form.p":"Give&Grow no dicta estos programas: los diseñan y los sostienen las fundaciones aliadas, que conocen a su gente. Nuestro papel es canalizar recursos, documentar lo que ocurre y darle visibilidad. El crédito y el mérito son suyos.",
    "hub.form.mira":"Todos comparten algo con MIRA: no se quedan en enseñar una técnica. Buscan que la persona descubra que es capaz — y eso es lo que le amplía la mirada sobre su propio futuro.",
    "hub.form.link":"Conocer la fundación",

    "hub.r4.t":"Impact Journey",
    "hub.r4.p":"Voluntariado en doble vía: los equipos aliados van al territorio con comunidades reales, y las comunidades van a las empresas a conocer cómo se trabaja y cómo se llega ahí. Con reporte de impacto. Ya hicimos las primeras jornadas con donantes individuales; ahora abrimos el formato a equipos de empresa.",
    "hub.r5.t":"Conexión Laboral",
    "hub.r5.p":"Puente hacia el empleo para poblaciones vulnerables. Fase futura. Ejemplo: acompañamiento de 12 a 18 meses a una persona saliendo de reclusión, conectada con formación (R3) y con las empresas aliadas de la red.",
    "hub.pob.t":"Las poblaciones que queremos alcanzar",
    "hub.pob.note":"Nuestra misión apunta a impactar todo tipo de población vulnerable a través de las fundaciones que se suman al HUB SOCIAL. Estas son las que hoy guían nuestro objeto social; la cobertura real crece con cada aliada que entra con trabajo y evidencia.",
    "hub.pob.list":"Niñez en riesgo - Comunidades indígenas - Comunidades campesinas - Personas en situación de calle - Adultos mayores - Animales en maltrato - Personas en rehabilitación - Personas privadas de la libertad",
    "emp.ey":"RSE empresarial",
    "emp.t":"Tu empresa, con propósito y trazabilidad.",
    "emp.lead":"Tres formas de aliarte, todas con reporte verificable. Las donaciones, además, dan derecho a certificado.",
    "emp.foto.alt":"Una camioneta de la Policía Nacional rodeada de familias wayuu mientras el equipo reparte alimentos y juguetes desde el platón",
    "emp.foto.pie":"Entrega en una comunidad wayuu con apoyo de la Policía Nacional, Alta Guajira, enero de 2025. Jornada anterior a la constitución de la fundación.",
    "emp.piloto.ey":"Impact Journey · piloto",
    "emp.piloto.t":"Te proponemos un piloto, con la ida y la vuelta.",
    "emp.piloto.p":"Tu equipo va a una fundación del HUB SOCIAL, y después esa comunidad visita tu empresa para ver cómo se trabaja ahí. Ya hicimos jornadas con donantes individuales; con un equipo de empresa todavía no, y por eso es un piloto: lo diseñamos juntos.",
    "emp.piloto.btn":"Proponer el piloto",
    "emp.piloto.href":"/socialfest?desde=empresas#sf-empresa",
    "emp.aliadas.ey":"Red de empresas aliadas",
    "emp.aliadas.t":"Empresas que crecen dando",
    "emp.aliadas.lead":"Aquí verás las empresas que ya suman al impacto, cada una con lo que aporta y con su autorización para aparecer.",
    "emp.aliadas.empty":"Todavía no hay empresas con convenio firmado. La primera aparecerá aquí el día que firme, con lo que aporta y su reporte.",
    "emp.aliadas.cta":"Quiero aliar mi empresa",
    "emp.card.aporta":"Aporta",
    "emp.card.recibe":"Recibe",
    "emp.mod.padrinazgo":"Padrinazgo de Impacto",
    "emp.mod.journey":"Impact Journey",
    "emp.mod.alianza":"Alianza a medida",
    "emp.mod.gratitud":"Programa de Gratitud",
    "emp.back":"Volver a Empresas",
    "emp.tipo":"Empresa aliada",
    "emp.k.sector":"Sector",
    "emp.k.mod":"Cómo participa",
    "emp.alianza.t":"La alianza",
    "empf.cta.ey":"Empresas con propósito",
    "empf.cta.t":"¿Tu empresa también quiere sumarse?",
    "empf.cta.p":"Padrinazgo de Impacto, Impact Journey o una alianza a medida: todas con reporte verificable. Las donaciones, además, dan derecho a certificado.",
    "empf.cta.btn":"Aliar mi empresa",
    "emp.p1.t":"Padrinazgo de Impacto",
    "emp.p1.p":"Defines un presupuesto y, con la Calculadora de Impacto, lo traduces en unidades reales y verificables. Recibes certificado de donación y reporte de impacto con evidencia.",
    "emp.p2.t":"Impact Journey",
    "emp.p2.p":"Voluntariado corporativo en doble vía: tu equipo va a conocer la realidad de una comunidad del HUB SOCIAL, y esa comunidad viene a tu empresa a conocer la vida de quienes trabajan en ella y cómo se llega hasta ahí. Ya hicimos las primeras jornadas con donantes individuales; ahora estamos abriendo el formato a equipos de empresa — escríbenos para diseñar la primera.",
    "emp.p3.t":"Alianza a medida",
    "emp.p3.p":"Un canal abierto para co-crear juntos programas, campañas o formas de cooperación ajustadas a la realidad de tu empresa.",
    "nav.voluntariado":"Voluntariado e Impact Journey",
    "nav.d.voluntariado":"Cinco formas de participar",
    "vol.ey":"Voluntariado",
    "vol.t":"Aquí nadie viene a mirar.",
    "vol.lead":"Buscamos que quien llega amplíe su mirada, y que la fundación quede con algo que antes no tenía. Las dos cosas, en la misma jornada.",
    "vol.foto.alt":"Una voluntaria toma de la mano a una mujer mayor en un hogar de adultos mayores",
    "vol.foto.pie":"Hogar de adultos mayores, mayo de 2023. Una jornada de antes de constituir la Fundación.",
    "vol.cta.emp":"Vengo con mi empresa",
    "vol.pu.ey":"Cómo sumarte",
    "vol.pu.t":"Cinco puertas",
    "vol.pu.p":"Entras por lo que eres: con tu empresa, por tu cuenta, con tu oficio técnico o cuando pasa una emergencia.",
    "vol.pu.ij.tag":"Para empresas",
    "vol.pu.ij.t":"Impact Journey",
    "vol.pu.ij.s":"Voluntariado en doble vía",
    "vol.pu.ij.p":"Ida y vuelta. En la ida, tu equipo va a una fundación del HUB SOCIAL y trabaja junto a su comunidad. En la vuelta, esa comunidad va a tu empresa a conocer cómo se trabaja ahí y qué camino lleva a cada cargo. Las dos, diseñadas con MIRA.",
    "vol.pu.ij.cta":"Traer a mi equipo",
    "vol.pu.per":"Para personas",
    "vol.pu.te.t":"En terreno",
    "vol.pu.te.p":"Con una fundación del HUB SOCIAL, en su territorio y junto a su equipo. Ellos conocen a su comunidad y deciden cuándo una visita suma.",
    "vol.pu.te.cta":"Inscribirme en terreno",
    "vol.pu.ad.t":"Administrativo",
    "vol.pu.ad.p":"En la sede de Give&Grow. Derecho, contabilidad, diseño, desarrollo, comunicación o formación: tu oficio sostiene la red que hace posible todo lo demás.",
    "vol.pu.ad.cta":"Inscribirme en la sede",
    "vol.pu.ing":"Para ingenieros",
    "vol.pu.tec.t":"Técnico · Mira Mi Casa",
    "vol.pu.tec.p":"Con tu matrícula del COPNIA, das un concepto a distancia, sobre fotos, a familias cuya casa se afectó con el sismo.",
    "vol.pu.tec.cta":"Postularme como ingeniero",
    "vol.pu.cua":"Cuando pasa algo",
    "vol.pu.em.t":"De emergencia",
    "vol.pu.em.p":"Acopio y brigadas. Se abre solo cuando hay una emergencia activa; la última fue la brigada del sismo de agosto de 2026.",
    "vol.pu.em.cta":"Cómo fue la brigada",
    "vol.ru.ey":"Qué pasa después",
    "vol.ru.t":"La ruta, paso a paso",
    "vol.ru.p":"Te escribimos en máximo cinco días. Lo que sigue depende de dónde vas a estar.",
    "vol.ru.te.t":"En terreno e Impact Journey",
    "vol.ru.te.1.t":"Te inscribes",
    "vol.ru.te.1.p":"Con el formulario de abajo. Las empresas, con el de alianza.",
    "vol.ru.te.2.t":"Conversamos",
    "vol.ru.te.2.p":"Te conocemos y vemos juntos qué experiencia encaja contigo.",
    "vol.ru.te.3.t":"Nuestra verificación",
    "vol.ru.te.3.p":"Identidad, antecedentes según lo que exige la ley para trabajar con niñas, niños y jóvenes, y la firma del acuerdo de voluntariado y del protocolo de protección.",
    "vol.ru.te.4.t":"La de la fundación",
    "vol.ru.te.4.p":"Define la actividad, cuántas personas, el momento y quién te acompaña durante toda la jornada.",
    "vol.ru.te.5.t":"Sesión de Marco",
    "vol.ru.te.5.p":"Obligatoria antes de pisar terreno: el contexto real, el protocolo y el reto.",
    "vol.ru.te.6.t":"La jornada",
    "vol.ru.te.6.p":"Inmersión, Reflexión y Anclaje: la vives, la pones en palabras y te llevas un compromiso pequeño.",
    "vol.ru.ad.t":"Administrativo, en la sede",
    "vol.ru.ad.1.p":"Con el formulario de abajo.",
    "vol.ru.ad.2.p":"Qué sabes hacer y qué necesita la red ahora.",
    "vol.ru.ad.3.t":"El acuerdo",
    "vol.ru.ad.3.p":"Firmas el acuerdo de voluntariado: qué vas a hacer, cuánto tiempo y con quién.",
    "vol.ru.ad.4.t":"Empiezas",
    "vol.ru.ad.4.p":"En la sede de Give&Grow, con una persona del equipo que te acompaña.",
    "vol.edad.t":"La edad",
    "vol.edad.p":"Desde los 18 años puedes venir por tu cuenta. Si eres menor de edad, vienes con tu acudiente o con su autorización firmada, y es tu acudiente quien autoriza este registro.",
    "vf.edad.lbl":"¿Tienes 18 años o más?",
    "vf.edad.si":"Sí",
    "vf.edad.no":"No, soy menor de edad",
    "vf.menor.aviso":"Vienes con tu acudiente o con su autorización firmada. La ley protege de forma especial los datos de un menor: tu acudiente recibe un enlace para autorizar esta inscripción —por correo, o por WhatsApp de nuestro equipo si nos dejas su celular— y sin su autorización la borramos a los 30 días. Hasta entonces guardamos solo lo mínimo: tu celular, tu ciudad, tu disponibilidad y tu mensaje no los guardamos.",
    "vf.acu.nombre":"Nombre de tu acudiente",
    "vf.acu.contacto":"Correo o teléfono de tu acudiente",
    "vf.acu.acompana":"Vendré con mi acudiente",
    "vf.acu.autoriza":"Vendré con su autorización firmada",
    "vf.acu.sabe":"Mi acudiente sabe que me estoy inscribiendo",
    "vf.err.edad":"Dinos si tienes 18 años o más.",
    "vf.err.acu":"Necesitamos el nombre y un contacto de tu acudiente.",
    "vf.err.acu.modo":"Dinos si vendrás con tu acudiente o con su autorización firmada.",
    "vf.err.acu.sabe":"Tu acudiente tiene que saber que te estás inscribiendo.",
    "vf.err.acu.contacto":"Escribe el correo o el celular de tu acudiente: por ahí le llega el enlace para autorizar.",
    "vf.err.acu.propio":"El contacto de tu acudiente no puede ser tu mismo correo o celular.",
    "rep.tel":"Celular o WhatsApp",
    "mi.tel":"Celular o WhatsApp, con el código de tu país",
    "form.err.tel":"Déjanos un celular o WhatsApp: es por donde te escribimos más rápido.",
    "form.tel":"Celular o WhatsApp",
    "vol.mira.ey":"El método",
    "vol.mira.t":"MIRA: dos miradas que se amplían",
    "vol.mira.p":"Le llamamos MIRA porque de eso se trata: ampliar la mirada. Y porque la sigla nombra sus cuatro fases — Marco, Inmersión, Reflexión y Anclaje.",
    "vol.mira.obj":"Su nombre técnico lo precisa: metodología de ampliación del campo perceptual a través de experiencias significativas.",
    "vol.mira.def.t":"Qué significa ampliar la mirada",
    "vol.mira.def.p":"El campo perceptual es todo lo que una persona alcanza a ver como posible — para sí misma y para su entorno. Cuando alguien crece creyendo que ciertas cosas «no son para él», ese límite muchas veces no es de capacidad: es de percepción. Y lo mismo pasa al otro lado: quien nunca ha estado en un barrio no alcanza a ver lo que allí ya funciona.",
    "vol.mira.def.p2":"MIRA trabaja justo ahí. No da un discurso: diseña una experiencia donde la persona hace algo que no creía posible, y después la acompaña a ponerlo en palabras. Lo que se amplía no es la información que tiene: es lo que alcanza a ver como posible.",
    "vol.mira.sigla.t":"Las cuatro fases, letra por letra",
    "vol.f1.q":"Abre el campo. Un campo en estado de defensa no admite percepción nueva: primero se acuerda un espacio seguro y se plantea un reto que rompe la expectativa.",
    "vol.f2.q":"Lo tensiona. La experiencia introduce algo que el campo actual no puede explicar. Esa incomodidad es la que obliga a ampliar — por eso el reto tiene que ser exigente, aunque alcanzable.",
    "vol.f3.q":"Lo consolida. La vivencia se vuelve percepción cuando se pone en palabras. Sin esta fase la experiencia se olvida y el campo se cierra otra vez.",
    "vol.f4.q":"Lo fija. Un compromiso pequeño y realizable lleva la mirada ampliada a la vida cotidiana, para que no se quede en el día que pasó.",
    "vol.mira.why.t":"Por qué cuatro y no una",
    "vol.mira.why.p":"Porque quitar cualquiera rompe la cadena. Sin Marco no hay apertura. Sin Inmersión no hay nada nuevo que explicar. Sin Reflexión no hay significado, solo una anécdota. Y sin Anclaje no hay transferencia: la jornada se queda en el día que pasó. Eso es lo que separa a MIRA de una jornada bonita.",
    "vol.mira.teo":"No es una idea nueva: se apoya en la psicología del campo perceptual (Combs y Snygg), en la autoeficacia de Bandura y en el ciclo de aprendizaje experiencial de Kolb. Lo propio nuestro es aplicarla en doble vía.",
    "vol.mira.iv.t":"Ida y vuelta",
    "vol.mira.iv.p":"En Impact Journey la doble vía es literal. En la ida, el equipo de una empresa va a una fundación del HUB SOCIAL y trabaja al lado de su comunidad. En la vuelta, que es el corazón del método, niñas, niños, jóvenes y familias de la fundación van a la empresa: conocen cómo es la vida de quienes trabajan ahí, qué hace cada área, qué estudió cada persona y qué camino recorrió hasta su cargo.",
    "vol.mira.iv.p2":"Para alguien que nunca ha entrado a una oficina o a una planta, ver que ese trabajo existe y cómo se alcanza amplía lo que cree posible para sí. Esa es la experiencia significativa que da nombre al método. La fundación acompaña siempre a su gente en la vuelta, con el mismo cuidado que en la ida.",
    "vol.mira.dv.t":"En cada encuentro, dos miradas",
    "vol.mira.vol":"Quien llega",
    "vol.mira.par":"Quien participa",
    "vol.f1":"Marco",
    "vol.f1.v":"Vienes a aprender de quien sabe algo que tú no sabes.",
    "vol.f1.p":"«Vas a resolver algo que no habías intentado.»",
    "vol.f2":"Inmersión",
    "vol.f2.v":"Trabajas al lado, no por encima.",
    "vol.f2.p":"Rol protagónico en el reto, no de espectador.",
    "vol.f3":"Reflexión",
    "vol.f3.v":"«¿Qué creía antes de llegar que hoy ya no creo?»",
    "vol.f3.p":"«¿Qué descubrí en mí que no sabía que tenía?»",
    "vol.f4":"Anclaje",
    "vol.f4.v":"Qué vas a aportar de vuelta.",
    "vol.f4.p":"Un compromiso pequeño en su propio entorno.",
    "vol.mira.cierre":"Dos miradas que se amplían la una hacia la otra. Eso es dar para crecer, y crecer para dar más.",
    "vol.cuid.ey":"Lo primero",
    "vol.cuid.t":"Primero, el cuidado",
    "vol.cuid.p":"Trabajamos con niñas, niños y jóvenes. Por eso el cuidado no es una cláusula al final: está en el diseño.",
    "vol.cuid.1":"Dos verificaciones antes de pisar terreno: la nuestra y la de la fundación que acompaña a esa comunidad.",
    "vol.cuid.2":"Nunca a solas: cada actividad ocurre acompañada por el equipo de la fundación.",
    "vol.cuid.3":"El consentimiento va primero que la cámara. Las fotos las deciden la fundación y las familias, nunca quien visita.",
    "vol.cuid.4":"Si la fundación considera que no es el momento, esperamos. El ritmo lo pone la comunidad.",
    "vol.port.ey":"Dónde puedes estar",
    "vol.port.t":"Una red, muchas realidades",
    "vol.port.p":"Un solo acuerdo con Give&Grow abre varias experiencias distintas. Ninguna fundación sola puede ofrecer eso.",
    "vol.port.note":"Así está diseñado el modelo. Cada experiencia se abre cuando hay una fundación aliada verificada para esa población — y la red crece una alianza a la vez.",
    "vol.hoy.ey":"Dónde estamos hoy",
    "vol.hoy.t":"Contado sin adornos",
    "vol.hoy.p":"Ya hicimos las primeras jornadas con donantes individuales. Con equipos de empresa estamos abriendo Impact Journey: si tu equipo quiere ser el primero, conversemos. Nada de esto se cobra.",
    "vol.cta":"Quiero participar",
    "vf.ey":"Sumarte",
    "vf.t":"Cuéntanos quién eres",
    "vf.lead":"No hay mínimo de horas ni compromiso obligado. Lo que sí hay es una conversación antes de empezar: queremos conocerte y encontrar juntos dónde encajas mejor.",
    "vf.nombre":"Nombre completo",
    "vf.email":"Correo",
    "vf.tel":"Celular o WhatsApp",
    "vf.ciudad":"Ciudad (opcional)",
    "vf.nivel.lbl":"¿Dónde quieres estar?",
    "vf.nivel.help":"Tu oficio puede ser el mismo en las dos: lo que cambia es si vas al territorio. Ir a terreno tiene su propia ruta, con verificaciones y sesión de Marco.",
    "vf.nivel.hub":"En terreno — con una fundación del HUB SOCIAL",
    "vf.nivel.est":"Administrativo — en la sede de Give&Grow",
    "vf.nivel.mix":"Las dos",
    "vf.oficio":"Tu oficio o área",
    "vf.oficio.ph":"Derecho, contabilidad, salud, desarrollo, docencia, comunicación…",
    "vf.disp":"Disponibilidad (opcional)",
    "vf.disp.ph":"Un sábado al mes, dos horas a la semana, por proyecto…",
    "vf.captura":"Voy a fotografiar o grabar",
    "vf.captura.help":"Marcarlo no es un problema, es lo que activa el protocolo de imagen. El consentimiento va primero que la cámara, y lo deciden la fundación y las familias — nunca quien visita.",
    "vf.msg":"¿Algo que quieras contarnos? (opcional)",
    "vf.msg.ph":"Qué te mueve, qué te gustaría hacer, qué dudas tienes.",
    "vf.datos":"Autorizo el tratamiento de mis datos para que Give&Grow me contacte sobre voluntariado, conforme a la Ley 1581 de 2012 y a su Política de Privacidad.",
    "vf.terreno.aviso":"Como estarías en terreno, antes de cualquier jornada pasan dos verificaciones —la nuestra y la de la fundación que acompaña a esa comunidad— y una sesión de Marco. La fundación tiene la última palabra sobre cuándo una visita suma: no es un filtro, es la anfitriona.",
    "vf.submit":"Enviar mis datos",
    "vf.sending":"Enviando…",
    "vf.ok":"Listo. Te escribimos pronto al correo que dejaste, y ahí te contamos los siguientes pasos.",
    "vf.ok.menor":"Listo. Tu acudiente va a recibir el enlace para autorizar tu inscripción; sin su autorización, la borramos a los 30 días. Te escribimos al correo que dejaste.",
    "vf.err.nombre":"Nos falta tu nombre.",
    "vf.err.email":"Revisa el correo: parece que tiene algo raro.",
    "vf.err.nivel":"Elige cómo quieres participar.",
    "vf.err.oficio":"Cuéntanos tu oficio o área.",
    "vf.reg.help":"La ley nos pide llevar un registro de voluntarios con tu documento y tu nivel de estudios (Decreto 4290 de 2005). Solo lo ve el equipo de Give&Grow.",
    "vf.doc.tipo":"Tipo de documento",
    "vf.doc.cc":"Cédula de ciudadanía",
    "vf.doc.ce":"Cédula de extranjería",
    "vf.doc.ppt":"Permiso por Protección Temporal",
    "vf.doc.pa":"Pasaporte",
    "vf.doc.num":"Número de documento",
    "vf.escol":"Último nivel de estudios que terminaste",
    "vf.escol.elige":"Elige…",
    "vf.escol.primaria":"Primaria",
    "vf.escol.bach":"Bachillerato",
    "vf.escol.tec":"Técnico o tecnólogo",
    "vf.escol.prof":"Profesional (pregrado)",
    "vf.escol.pos":"Posgrado",
    "vf.escol.ninguno":"Sin estudios formales",
    "vf.err.doc":"Escribe tu número de documento: la ley nos pide llevar un registro de voluntarios.",
    "vf.err.escol":"Elige tu último nivel de estudios.",
    "vf.err.datos":"Necesitamos tu autorización para guardar tus datos y poder escribirte.",
    "vf.err.send":"No pudimos enviar tus datos. Vuelve a intentarlo, o escríbenos a contacto@thegiveandgrowproject.org.",
    "vf.nada":"Nada de esto se cobra, en ninguna dirección.",
    "vf.origen.brig":"Vienes de la página de la brigada del terremoto, que ya terminó. Te marcamos «Administrativo»; puedes cambiarlo si prefieres otro nivel.",
    "ff.ey":"Aplicar al HUB SOCIAL",
    "ff.t":"Cuéntanos quién es tu fundación",
    "ff.lead":"Esto es la aplicación, no la vinculación: con lo que escribas aquí revisamos si encajamos, y si encajamos vamos a conocerte a tu territorio. Solo te pedimos texto — el logo, las fotos y las cifras de costos se ven después, cuando ya nos conozcamos.",
    "ff.sigue":"Seguimos donde ibas. Lo que escribiste está guardado solo en esta pestaña y todavía no se ha enviado. Las autorizaciones del final se marcan de nuevo.",
    "ff.sigue.borrar":"Borrar lo escrito",
    "ff.sigue.seguro":"¿Borrar todo lo que escribiste en esta solicitud? No se puede recuperar.",
    "ff.s.id":"Quiénes son",
    "ff.nombre":"Nombre oficial de la fundación",
    "ff.nombre.help":"Tal como debe aparecer publicado si algún día publicamos su perfil.",
    "ff.sigla":"Nombre corto o sigla (opcional)",
    "ff.lider":"Quién lidera la fundación",
    "ff.cargo":"Su cargo (opcional)",
    "ff.cargo.ph":"Directora y fundadora, representante legal…",
    "ff.anio":"¿Desde qué año trabaja? (opcional)",
    "ff.pers.lbl":"¿La fundación está constituida legalmente (registrada en Cámara de Comercio)?",
    "ff.pers.help":"Cualquier respuesta sirve para aplicar. Esto no define si entra: define qué versión del convenio de cooperación aplica en el paso 4 y cómo describimos a la organización si algún día publicamos su perfil.",
    "ff.pers.nit":"Sí",
    "ff.pers.tramite":"En trámite",
    "ff.pers.base":"No — es un proyecto social sin registro",
    "ff.rol.lbl":"¿Cómo quiere participar la fundación en la red?",
    "ff.rol.help":"Cualquier respuesta sirve para aplicar. Define qué portal y qué convenio le corresponden; se puede cambiar después.",
    "ff.rol.recibe":"Recibir apoyo para sus programas",
    "ff.rol.aporta":"Aportar a otras fundaciones de la red",
    "ff.rol.ambas":"Las dos cosas",
    "ff.dan.lbl":"¿Qué puede aportar? Marque todo lo que aplique (opcional)",
    "ff.dan.dinero":"Dinero",
    "ff.dan.especie":"Donaciones en especie",
    "ff.dan.voluntariado":"Voluntariado",
    "ff.dan.conocimiento":"Conocimiento o formación",
    "ff.dan.espacios":"Espacios",
    "ff.dan.logistica":"Logística o transporte",
    "ff.dan.visibilidad":"Visibilidad y contactos",
    "ff.nit":"NIT de la fundación (opcional)",
    "ff.nit.ph":"900123456-8",
    "ff.nit.help":"Como aparece en el RUT, con el dígito de verificación después del guion.",
    "ff.zona":"Barrio o sector y ciudad donde trabaja",
    "ff.zona.ph":"Ej. La Honda, Manrique, Medellín",
    "ff.zona.help":"El sector, no la dirección exacta. En el sitio publicamos el barrio, nunca la puerta.",
    "ff.ciudad":"Ciudad (opcional)",
    "ff.email":"Correo de contacto",
    "ff.tel":"Celular o WhatsApp",
    "ff.tel.help":"Los datos de contacto son para coordinar entre nosotros. No se publican en el sitio.",
    "ff.s.hist":"Qué hace y por qué",
    "ff.historia":"La historia de la fundación, en un párrafo",
    "ff.historia.ph":"Cómo nació, quién la lidera, a quién sirve y qué la hace distinta.",
    "ff.mision":"La misión, en una o dos frases",
    "ff.s.pob":"A quién llega",
    "ff.pob.lbl":"¿A quiénes atiende la fundación?",
    "ff.pob.ninos":"Niños y niñas",
    "ff.pob.adolescentes":"Adolescentes",
    "ff.pob.jovenes":"Jóvenes",
    "ff.pob.madres":"Madres cabeza de familia",
    "ff.pob.mayores":"Adultos mayores",
    "ff.pob.familias":"Familias",
    "ff.pob.migrante":"Población migrante",
    "ff.pob.discapacidad":"Personas con discapacidad",
    "ff.pob.otra":"Otra",
    "ff.pob.otra.lbl":"¿Cuál?",
    "ff.atiende":"¿A cuántas personas atiende de forma regular?",
    "ff.atiende.help":"El número real, aunque sea aproximado. Si es estimado lo publicamos con «≈»: preferimos un número honesto a uno redondo.",
    "ff.conteo":"¿Cómo lleva esa cuenta? (opcional)",
    "ff.conteo.ph":"Planillas de asistencia, registro digital, listados por programa, conteo aproximado…",
    "ff.conteo.help":"Esto decide si la cifra se publica exacta o con «≈». No es una prueba: es lo que nos permite no inflar su trabajo.",
    "ff.s.prog":"Un programa",
    "ff.prog.help":"El que mejor represente su labor diaria. Los demás los vemos cuando nos conozcamos.",
    "ff.prog":"Nombre del programa (opcional)",
    "ff.prog.ph":"Ej. Chefs del Futuro",
    "ff.prog.desc":"¿Qué hace y a cuántas personas llega? (opcional)",
    "ff.prog.desc.ph":"Con números reales y frecuencia. Ej. cerca de 100 niños reciben almuerzo cada día, de lunes a viernes.",
    "ff.evid":"¿Qué evidencia tiene de que funciona? (opcional)",
    "ff.evid.ph":"Registro fotográfico, planillas de asistencia, facturas, testimonios, informes…",
    "ff.s.red":"Dónde encontrarla",
    "ff.web":"Página web (opcional)",
    "ff.instagram":"Instagram (opcional)",
    "ff.s.aut":"Antes de enviar",
    "ff.datos":"Autorizo el tratamiento de estos datos para que Give&Grow nos contacte sobre la aplicación al HUB SOCIAL, conforme a la Ley 1581 de 2012 y a su Política de Privacidad.",
    "ff.veraz":"Declaro que la información es veraz, que las cifras corresponden a la realidad de la fundación y que estoy facultado(a) para aplicar en su nombre.",
    "ff.despues":"Todavía no pedimos logo, fotos ni soportes de costos. Eso viene después de la visita de contexto, junto con las autorizaciones de derechos de imagen — la imagen de los menores está protegida por la Ley 1098 y no publicamos nada sin consentimiento escrito.",
    "ff.submit":"Enviar la aplicación",
    "ff.sending":"Enviando…",
    "ff.ok":"Recibimos tu aplicación. Te llega un correo de confirmación y una persona de Give&Grow te escribe para seguir la conversación.",
    "ff.legal":"Aplicar no es entrar. Lo que sigue es la revisión, la visita de contexto y, si encajamos, el convenio de cooperación — gratuito, como todo lo demás.",
    "ff.err.nombre":"Nos falta el nombre de la fundación.",
    "ff.err.email":"Revisa el correo: parece que tiene algo raro.",
    "ff.err.lider":"Cuéntanos quién lidera la fundación.",
    "ff.err.pers":"Dinos si la fundación está registrada en Cámara de Comercio. Cualquier respuesta sirve.",
    "ff.err.rol":"Dinos cómo quiere participar la fundación en la red. Cualquier respuesta sirve.",
    "ff.err.nit":"Ese NIT no cuadra. Escríbelo como en el RUT, con el guion y el dígito de verificación (ej. 900123456-8). Si no lo tienes a mano, déjalo vacío.",
    "ff.err.zona":"Dinos el barrio o sector y la ciudad donde trabaja.",
    "ff.err.historia":"Cuéntanos la historia de la fundación, aunque sea en pocas líneas.",
    "ff.err.mision":"Nos falta la misión.",
    "ff.err.pob":"Marca al menos una población que atienda.",
    "ff.err.atiende":"Dinos a cuántas personas llega, aunque sea aproximado.",
    "ff.err.datos":"Necesitamos la autorización de datos para poder escribirte.",
    "ff.err.veraz":"Necesitamos la declaración de veracidad para recibir la aplicación.",
    "ff.err.send":"No pudimos enviar la aplicación. Vuelve a intentarlo, o escríbenos a contacto@thegiveandgrowproject.org.",
    "vol.link":"Ver el programa de voluntariado",
    "fund.ey":"Para fundaciones",
    "fund.t":"Aplica al HUB SOCIAL.",
    "fund.lead":"Hoy la red reúne fundaciones aliadas y otras en proceso de vinculación. Cada una entra una a una, con verificación y convenio.",
    "fund.portal":"¿Ya aceptamos tu solicitud? Entra a tu portal →",
    "fund.rec.t":"Qué recibe tu fundación",
    "fund.rec.p":"Donaciones dirigidas a tus programas, con número de guía. Una ficha pública en este sitio, que se publica cuando la autorizas. Y, desde que aceptamos tu solicitud, un portal propio: ahí sigues el proceso, subes tus documentos y, después de la visita, actualizas tu perfil.",
    "fund.rec.link":"Ver una ficha publicada →",
    "fund.cost.t":"Cuánto cuesta",
    "fund.cost.p":"Nada: ni la vinculación ni el convenio tienen costo.",
    "fund.req.t":"Qué buscamos",
    "fund.req.p":"Fundaciones y proyectos comunitarios de base, con trabajo verificable en campo y disposición a la trazabilidad. Cada una entra con verificación y convenio; algunas son proyectos comunitarios de base, y lo decimos en su ficha.",
    "fund.give.t":"Aliadas que aportan",
    "fund.give.p":"Algunas fundaciones aportan servicios al HUB SOCIAL, además de recibir apoyo.",
    "fund.proto.t":"Protocolo de cumplimiento",
    "fund.proto.p":"Faltas leves van a revisión con Give&Grow, con tres oportunidades; las faltas graves, como el mal uso de recursos, terminan la alianza.",
    "fund.btn":"Quiero aplicar",
    "grat.ey":"Programa de Gratitud",
    "grat.t":"Quien da, también recibe.",
    "grat.lead":"Una red de empresas aliadas que ofrecen beneficios voluntarios a los miembros activos, desde el nivel Retoño, y para los miembros de honor.",
    "imp.ey":"Impacto",
    "imp.t":"Evidencia, no promesas.",
    "hizo.ey":"Evidencia, no promesas",
    "hizo.t":"Lo que hicimos en 2026.",
    "hizo.mar.q":"niñas y niños viajaron al mar",
    "hizo.mar.c":"14 de diciembre, junto a la Fundación Niños del Futuro y",
    "hizo.mar.a":"Ver el proyecto",
    "hizo.reg.q":"regalos entregados en el Amazonas",
    "hizo.reg.c":"8 de diciembre, en Leticia y San Antonio de los Lagos, junto a Fundación Ancla Colombia, Entropika y Positive Potential.",
    "hizo.reg.a":"Ver las fotos y los videos",
    "hizo.brig.n":"12,5 t",
    "hizo.brig.q":"de ayuda despachadas tras el sismo",
    "hizo.brig.c":"Agosto, según el inventario de carga de la brigada.",
    "hizo.brig.a":"Ver la brigada",
    "imp.fotos.t":"Fotos de terreno",
    "imp.fotos.todas":"Ver las {n} fotos",
    "track.real.t":"Una entrega que ya puedes ver:",
    "track.real.p":"el 8 de diciembre de 2026 llegaron 513 regalos al Amazonas.",
    "alma.placeholder":"Escribe tu pregunta...",
    "hero.imgalt":"Padre e hijo juegan con un balón entregado en jornada, en su comunidad wayuu de la Alta Guajira",
    "banner.ey":"La Guajira · enero de 2025 · trabajo de campo del fundador, antes de constituir la Fundación",
    "banner.quote":"De aquí viene la pregunta que hoy es la Fundación.",
    "banner.link":"Ver más evidencia",
    "banner.imgalt":"Niña wayuu a contraluz durante una jornada al atardecer en la Alta Guajira",
    "hero.tour":"¿Primera vez aquí? Haz el recorrido completo",
    "hero.cred.ey":"Entidad verificable",
    "hero.cred.t":"Fundación Give&Grow International",
    "hero.cred.nat.k":"Naturaleza",
    "hero.cred.nat.v":"ESAL · Régimen Tributario Especial",
    "hero.cred.vig.k":"Vigilada por",
    "hero.cred.vig.v":"Gobernación de Antioquia",
    "hero.cred.link":"Ver registro y gobernanza →",
    "hub.cta.t":"El HUB SOCIAL crece con cada aliado.",
    "hub.cta.p":"Si diriges una fundación, este puente es para ti. Y si quieres fortalecer la red, tu aporte la hace crecer.",
    "hub.cta.b1":"Quiero aplicar al HUB SOCIAL",
    "hub.cta.b2":"Quiero donar",
    "imp.cta.t":"La evidencia crece contigo.",
    "imp.cta.p":"Cada aporte se convierte en un dato verificable más: un plato, un kit, una jornada con acta y foto.",
    "imp.cta.b1":"Donar ahora",
    "imp.cta.b2":"Ver membresías",
    "faq.cta2.t":"¿Quedó alguna pregunta?",
    "faq.cta2.p":"ALMA te responde al instante, o escríbenos directamente: una persona real te contesta.",
    "faq.cta2.b1":"Hablar con ALMA",
    "faq.cta2.b2":"Ir a contacto",
    "don.cta.t":"¿Dudas antes de dar el paso?",
    "don.cta.p":"Es normal. Pregunta lo que necesites: para eso están ALMA y nuestro equipo.",
    "don.cta.b1":"Hablar con ALMA",
    "don.cta.b2":"Escribirnos",
    "alma.fab":"Habla con ALMA, nuestra asistente",
    "journey.t":"El recorrido",
    "journey.next":"Siguiente",
    "journey.done":"Recorrido completo. Gracias por conocernos de principio a fin.",
    "nav.inicio":"Inicio",
    "theme.auto":"Tema: automático, como tu dispositivo. Clic para modo claro",
    "theme.light":"Tema: claro. Clic para modo oscuro",
    "theme.dark":"Tema: oscuro. Clic para modo automático",
    "alma.send":"Enviar",
    "alma.err.red":"Lo siento, no pude conectarme ahora. Puedes reintentar o escribirnos por",
    "alma.err.contacto":"Contacto",
    "alma.retry":"Reintentar",
    "alma.hello":"Hola, soy ALMA. Puedo contarte cómo donar, los beneficios tributarios, las membresías o cómo aplica tu fundación al HUB SOCIAL. ¿En qué te ayudo?",
    "donar.ey":"Donar",
    "donar.t":"Tu donación, con destino claro.",
    "donar.lead":"Calcula tu impacto y tu beneficio tributario, luego elige cómo aportar.",
    "calc.tipo.lbl":"¿Aportas como persona o empresa?",
    "calc.tab.ind":"Persona",
    "calc.tab.emp":"Empresa",
    "calc.tax":"Descuento posible (25% del valor donado)",
    "calc.tax.legal":"Tu donación puede darte derecho a un descuento en renta equivalente al 25% del valor donado (Art. 257 ET), con el límite del Art. 258. Aplica a contribuyentes de renta en Colombia, depende de tu situación tributaria y requiere el certificado de donación.",
    "calc.net":"Costo neto estimado, si te aplica",
    "calc.annual":"Equivalente anual",
    "calc.freq.m":"Mensual",
    "calc.freq.a":"Anual",
    "calc.freq.u":"Único",
    "pay.now.ey":"Pago en línea",
    "pay.now.t":"Tarjeta o Botón Bancolombia",
    "pay.now.p":"Sales a Wompi, la pasarela de pagos de Bancolombia, y vuelves con tu número de guía. Nosotros nunca vemos ni guardamos los datos de tu medio de pago.",
    "pay.now.btn":"Continuar al pago",
    "pay.via.wompi":"Tarjeta",
    "pay.via.paypal":"PayPal",
    "pay.now.t.pp":"PayPal, en dólares",
    "pay.now.p.pp.u":"Para quien no está en Colombia. El monto lo escribes en la página de PayPal, que cobra en dólares. Su comisión internacional se lleva cerca del 10 %.",
    "pay.now.p.pp":"Para quien no está en Colombia. Convertimos tu aporte con la TRM oficial del día y PayPal cobra en dólares. Su comisión internacional se lleva cerca del 10 %.",
    "pay.pp.min":"Con PayPal el mínimo es US$5 al mes, que hoy son unos {cop}. Por debajo, su comisión fija se lleva demasiado.",
    "pay.pp.max":"Ese monto es muy alto para PayPal. Escríbenos: una transferencia te deja más.",
    "pay.pp.unico":"Te llevamos a la página de donación de PayPal, donde escribes el monto.",
    "pay.pp.sintrm":"No pudimos consultar la TRM, así que no podemos convertir tu aporte a dólares. Vuelve a intentarlo en un momento.",
    "pay.pp.correo":"Para una membresía por PayPal necesitamos tu correo: ahí te llega el recibo de cada mes.",
    "pay.now.wait":"Preparando tu pago…",
    "pay.now.err":"No pudimos abrir la pasarela. Vuelve a intentarlo, o aporta por transferencia con los datos de abajo.",
    "pay.now.cerrado":"El pago en línea está cerrado en este momento, así que reintentar no va a servir. Aporta por transferencia con los datos de abajo: recibes tu número de guía al instante y subes ahí mismo el comprobante.",
    "pay.now.monto":"Ese monto está fuera de lo que acepta la pasarela: el mínimo es $5.000 y el máximo $20.000.000. Si quieres aportar más, escríbenos y lo coordinamos.",
    "pay.now.rec.m":"La membresía mensual es un débito automático de verdad: al continuar registras tu tarjeta en la página segura de Wompi, el primer cobro sale hoy y los siguientes cada mes. Va al fondo general y la terminas cuando quieras.",
    "pay.now.rec.m.dest":"La membresía mensual es un débito automático de verdad: al continuar registras tu tarjeta en la página segura de Wompi, el primer cobro sale hoy y los siguientes cada mes. Va a {destino} y la terminas cuando quieras.",
    "pay.now.rec.a":"Un aporte anual se cobra una sola vez, hoy: no es un débito automático. Si quieres repetirlo el año que viene, vuelves y lo haces de nuevo.",
    "pay.cert":"Quiero certificado de donación",
    "pay.cert.h":"Opcional. Sirve para el descuento tributario en Colombia y lo firman el Representante Legal y la Revisora Fiscal.",
    "pay.cert.tipo":"Tipo de documento",
    "pay.cert.cc":"Cédula de ciudadanía",
    "pay.cert.ce":"Cédula de extranjería",
    "pay.cert.nit":"NIT (empresa)",
    "pay.cert.pp":"Pasaporte",
    "pay.cert.ti":"Tarjeta de identidad",
    "pay.cert.ppt":"Permiso por protección temporal",
    "pay.cert.num":"Número de documento",
    "pay.cert.ciudad":"Ciudad de domicilio",
    "pay.cert.err":"Para el certificado necesitamos el número de documento (solo números y letras) y tu ciudad.",
    "pay.other":"Otras formas de aportar",
    "pay.other.p":"Si prefieres transferir a nuestra cuenta, si aportas con PayPal desde fuera de Colombia, o si tu aporte no es dinero.",
    "pay.other.money":"Transferencia o PayPal",
    "give.extra.t":"Más allá del dinero",
    "give.extra.p":"También puedes ayudar de otras formas. Voluntariado y servicios pro-bono tienen su propia página; en las otras tres se abre WhatsApp con el mensaje empezado.",
    "give.extra.c1":"Voluntariado",
    "give.extra.c2":"Donación en especie",
    "give.extra.c2.h":"https://wa.me/573153305028?text=Hola%2C%20Give%26Grow.%20Quiero%20hacer%20una%20donaci%C3%B3n%20en%20especie.%20Lo%20que%20tengo%20es%3A%20",
    "give.extra.c3":"Conexiones y alianzas",
    "give.extra.c3.h":"https://wa.me/573153305028?text=Hola%2C%20Give%26Grow.%20Quiero%20presentarles%20a%20una%20persona%20o%20a%20una%20organizaci%C3%B3n.%20Se%20trata%20de%3A%20",
    "give.extra.c4":"Difusión",
    "give.extra.c4.h":"https://wa.me/573153305028?text=Hola%2C%20Give%26Grow.%20Quiero%20ayudar%20a%20difundir%20lo%20que%20hacen.%20Puedo%20hacerlo%20en%3A%20",
    "give.extra.c5":"Servicios pro-bono",
    "give.extra.p2":"¿Escribes a nombre de una empresa? Ese es otro camino, con su propio formulario.",
    "give.extra.btn":"Mi empresa quiere ser aliada",
    "gracias.ey":"Tu aporte",
    "gracias.t":"Estamos confirmando tu pago.",
    "gracias.lead":"Ningún medio de pago confirma al instante, así que preferimos decirte la verdad en vez de darte las gracias por algo que todavía no está confirmado. Esta página se actualiza sola.",
    "gracias.guia":"Número de guía",
    "gracias.estado":"Estado",
    "gracias.monto":"Monto",
    "gracias.destino":"Destino",
    "gracias.fondo":"Fondo general",
    "gracias.e.confirmando":"Confirmando",
    "gracias.e.aprobada":"Confirmado",
    "gracias.e.rechazada":"Rechazado",
    "gracias.e.error":"Con problema",
    "gracias.ok.t":"Confirmado. Gracias.",
    "gracias.ok.p":"Tu aporte quedó registrado con su número de guía. Con ese número puedes seguir su recorrido en cualquier momento, y ahí aparecerá el acta cuando se entregue.",
    "gracias.no.t":"El pago no se completó.",
    "gracias.no.p":"No se hizo ningún cobro. Puedes intentarlo de nuevo, o aportar por transferencia; si algo quedó raro, escríbenos con tu número de guía y lo revisamos.",
    "gracias.slow":"La confirmación está tardando más de lo normal. No cierres esta página con prisa: guarda tu número de guía y consúltalo en «Rastrea tu donación» en unos minutos. Si el cobro se hizo, aparecerá.",
    "gracias.save":"Guarda tu número de guía. Es el mismo con el que puedes rastrear tu aporte de principio a fin.",
    "gracias.track":"Rastrear mi aporte",
    "gracias.retry":"Intentar de nuevo",
    "gracias.home":"Volver al inicio",
    "gracias.miaporte":"Tu membresía, tu certificado y el rastreo de tus aportes están en Mi aporte →",
    "gracias.sub.t":"Tu membresía quedó registrada.",
    "gracias.sub.p":"PayPal confirma el primer cobro y ahí te llega el recibo con tu número de guía. No es inmediato, así que preferimos decírtelo en vez de darte las gracias por algo que todavía no está cobrado. Puedes cancelarla cuando quieras desde tu propia cuenta de PayPal.",
    "gracias.sub.programa":"Programa",
    "gracias.sub.e.pendiente":"Esperando el primer cobro",
    "gracias.sub.e.activa":"Activa",
    "gracias.sub.e.suspendida":"Suspendida",
    "gracias.sub.e.cerrada":"Cancelada",
    "gracias.sub.e.otra":"En revisión",
    "gracias.pp.t":"Gracias. Tu donación quedó en PayPal.",
    "gracias.pp.p":"Por este camino tu aporte no lleva número de guía nuestro: el comprobante te lo envía PayPal a tu correo. Si la hiciste mensual, la pausas o la cancelas desde tu propia cuenta de PayPal, sin escribirnos. El certificado de donación aplica a donaciones en pesos colombianos para el impuesto de renta en Colombia, así que un aporte en dólares por PayPal no lo lleva.",
    "gracias.lost.t":"No encontramos esa transacción.",
    "gracias.lost.p":"Puede que el enlace haya perdido su identificador. Si hiciste un aporte, busca tu número de guía en el correo de confirmación y consúltalo en «Rastrea tu donación».",
    "pay.tab.banco":"Transferencia bancaria",
    "pay.tab.paypal":"PayPal",
    "pay.banco.note":"Transfiere y repórtalo en el sitio: recibes tu número de guía al instante y subes ahí mismo el comprobante. Lo contrastamos contra el extracto y te llega tu recibo; si lo pediste, después el certificado firmado.",
    "pay.bank":"Banco",
    "pay.acc":"Cuenta de Ahorros",
    "pay.holder":"Titular",
    "pay.nit":"NIT",
    "copy":"Copiar",
    "copied":"Copiado",
    "pay.paypal.note":"Para donantes fuera de Colombia, en dólares. Su comisión internacional se lleva cerca del 10 %; en la página de PayPal puedes sumarla para que el aporte llegue completo. Si es grande, escríbenos y te pasamos los datos bancarios: llega más.",
    "pay.paypal.cta":"Donar con PayPal",
    "transp.ey":"Transparencia",
    "transp.docs.dl":"Descargar PDF",
    "transp.docs.5n":"Informe de gestión 2025: año de constitución, sin proyectos ejecutados",
    "transp.docs.6n":"Hoja de ejemplo: cómo se arma un acta de entrega",
    "transp.docs.3n":"Estados financieros 2025, firmados por el Representante Legal y la Revisora Fiscal",
    "transp.trace.3p":"Si lo pides: revisado y firmado.",
    "transp.trace.3t":"Certificado de donación",
    "transp.trace.2p":"En tu rastreo, cuando la fundación entrega.",
    "transp.trace.2t":"Acta firmada y fotos",
    "transp.trace.1p":"Al confirmarse el pago.",
    "transp.trace.1t":"Recibo y número de guía",
    "transp.trace.sub":"En este orden, y cada paso con su documento.",
    "transp.funds.prop.p":"La publicamos cuando la valide la Revisora Fiscal. Evidencia, no promesas.",
    "transp.funds.pend":"Pendiente de validar",
    "transp.funds.prop.t":"La proporción entre las tres",
    "transp.funds.uso.p":"La misión: fundaciones, comunidades y la logística de entrega. La operación del HUB SOCIAL: bodega, transporte, verificación y trazabilidad. Y la administración indispensable.",
    "transp.funds.uso.t":"En qué se usa",
    "transp.sol":"A solicitud",
    "transp.obl.4c":"Se pide al donar",
    "transp.obl.4b":"Por cada aporte que lo pida, firmado por el Representante Legal y la Revisora Fiscal",
    "transp.obl.4a":"Certificado de donación",
    "transp.obl.3c":"Registro público de la DIAN",
    "transp.obl.3b":"DIAN, cada año",
    "transp.obl.3a":"Actualización del Registro Web RTE (formato 5245)",
    "transp.obl.2b":"DIAN, cada año",
    "transp.obl.2a":"Declaración de renta (formulario 110)",
    "transp.obl.1c":"2025, en PDF",
    "transp.obl.1b":"Firmados por el Representante Legal y la Revisora Fiscal",
    "transp.obl.1a":"Estados financieros bajo NIIF, Grupo II",
    "transp.obl.c3":"Dónde verlo",
    "transp.obl.c2":"Ante quién",
    "transp.obl.c1":"Obligación",
    "transp.obl.p":"Lo que una ESAL del Régimen Tributario Especial tiene que cumplir, y dónde se puede ver.",
    "transp.obl.t":"Obligaciones",
    "transp.nit.est":"ESAL · Régimen Tributario Especial · vigilada por la Gobernación de Antioquia",
    "transp.nit.p":"El número con que cualquiera puede comprobar que existimos, quién nos representa y que estamos al día.",
    "transp.nit.t":"Número de identificación tributaria",
    "transp.sub":"Informe de la entidad",
    "transp.sello.rte":"Régimen Tributario Especial",
    "transp.pie":"thegiveandgrowproject.org · contabilidad@thegiveandgrowproject.org · Fundación Give&Grow International, Medellín, Colombia",
    "transp.impreso":"Impreso el",

    /* MARCO DE ACTUACIÓN (`std.*`). La página que traduce lo que ya hacemos al
       idioma en el que lo evalúa un aliado institucional. Los ODS ya estaban en
       «Cómo medimos» y están escritos para una empresa; esto es la otra mitad,
       la humanitaria, que es la que corresponde a un programa de alojamiento
       después de un sismo.

       EL CUADRO DE LA NORMA HUMANITARIA ESENCIAL NO ESTÁ TODO EN VERDE Y ESO ES
       EL PUNTO. Tres compromisos van a medias y uno no existe todavía. Un cuadro
       entero cumplido sería comprobable y falso en diez minutos; este resiste la
       comprobación, que es lo único que sirve. */
    "std.ey":"Marco de actuación",
    "std.t":"Bajo qué normas trabajamos, y qué no afirmamos.",
    "std.lead":"Give&Grow International es una entidad colombiana sin ánimo de lucro que hoy opera dos cosas: un hub de donaciones con trazabilidad documental, y un triaje estructural de viviendas tras el sismo del 10 de agosto de 2026. Esta página reúne lo que un aliado institucional necesita comprobar antes de trabajar con nosotros, incluidos los vacíos que todavía estamos cerrando.",
    "std.ident":"La identidad legal, la gobernanza y los documentos públicos",

    "std.chs.ey":"Norma Humanitaria Esencial · edición de 2014",
    "std.chs.t":"Los nueve compromisos, uno por uno",
    "std.chs.p":"La Norma Humanitaria Esencial en materia de calidad y rendición de cuentas es el marco con el que se mide a una organización que responde a una emergencia. Lo que sigue es dónde estamos en cada compromiso, con lo que se puede comprobar y sin redondear hacia arriba.",
    "std.chs.h1":"Compromiso",
    "std.chs.h2":"Qué existe hoy",
    "std.chs.h3":"Estado",
    "std.est.op":"Operando",
    "std.est.par":"Parcial",
    "std.est.con":"En construcción",
    "std.chs.c1":"1 · Respuesta pertinente",
    "std.chs.c1.p":"El triaje ordena por gravedad y no por orden de llegada, y cada clasificación la firma un ingeniero con matrícula verificada. Qué se entrega en territorio lo define la fundación aliada que está allí, no nosotros desde Medellín.",
    "std.chs.c2":"2 · Respuesta oportuna",
    "std.chs.c2.p":"No prometemos fechas porque no las tenemos: los ingenieros son voluntarios y son menos que las casas. Lo que sí damos es el dato comprobable en la pantalla de cada familia — los días que lleva esperando y cuántos casos siguen sin abrir.",
    "std.chs.c3":"3 · No causar daño",
    "std.chs.c3.p":"No declaramos si una vivienda es habitable: esa competencia es de la autoridad municipal por la Ley 1523 de 2012, y extralimitarnos sería el daño. Los programas los ejecutan las fundaciones del territorio y el crédito es suyo, con su nombre.",
    "std.chs.c4":"4 · Comunicación y participación",
    "std.chs.c4.p":"Cada familia recibe un enlace privado donde ve en qué va su caso y puede sumar material si se lo piden. Y publicamos lo que NO va a recibir con el mismo énfasis que lo que sí: no hay letra chica al final.",
    "std.chs.c5":"5 · Quejas atendidas",
    "std.chs.c5.p":"Ya existe el canal para recibir quejas, sugerencias y reportes, con una ruta confidencial separada de la ordinaria y la opción de no identificarse. Los plazos de respuesta ya están fijados internamente. Lo que sigue pendiente es la política que lo gobierna —con el punto focal de salvaguarda y esos plazos—, que debe adoptar el máximo órgano de dirección que definen los estatutos, que hoy es el fundador: la Fundación todavía no tiene junta directiva.",
    "std.chs.c6":"6 · Respuesta coordinada",
    "std.chs.c6.p":"Trabajamos con fundaciones aliadas verificadas y remitimos a la autoridad municipal lo que le corresponde. Todavía no participamos en mecanismos formales de coordinación humanitaria.",
    "std.chs.c7":"7 · Aprendizaje continuo",
    "std.chs.c7.p":"El sistema registra los casos que un ingeniero no pudo evaluar y qué material faltaba, y eso realimenta lo que se le pide a la siguiente familia. No hay todavía un ciclo de evaluación externa.",
    "std.chs.c8":"8 · Personal competente",
    "std.chs.c8.p":"La matrícula de cada ingeniero se verifica a mano en el registro público del COPNIA. Es el único filtro del proyecto y no lo queremos automático. El código de conducta está redactado y pendiente de adopción por el máximo órgano de dirección que definen los estatutos (hoy, el fundador).",
    "std.chs.c9":"9 · Recursos bien manejados",
    "std.chs.c9.p":"Ningún voluntario recibe ni custodia dinero: todo aporte entra por pasarela o por cuenta bancaria a nombre de la Fundación, queda registrado y su entrega se documenta con acta firmada por quien recibe. El certificado de donación lo firman el Representante Legal y la Revisora Fiscal bajo la gravedad de juramento.",
    "std.chs.nota":"Ningún compromiso aparece aquí como cumplido si no podemos mostrar con qué. Cinco van a medias: decirlo es más útil, para quien nos evalúa y para nosotros, que un cuadro entero en verde que no resistiría diez minutos de comprobación.",
    "nav.quejas":"Quejas y sugerencias",
    "qj.ey":"Quejas y sugerencias",
    "qj.t":"Dinos qué salió mal, qué podemos mejorar o qué salió bien.",
    "qj.lead":"Cada mensaje lo lee una persona de la fundación. Puedes escribir sin decir quién eres: al enviar recibes un código, y con él consultas aquí en qué va.",
    "qj.ir.conf":"¿Es sobre una conducta inapropiada, un abuso o un acto de corrupción? Hay una ruta confidencial aparte",
    "qj.cat":"¿Qué quieres contarnos?",
    "qj.cat.queja":"Una queja",
    "qj.cat.sug":"Una sugerencia",
    "qj.cat.fel":"Una felicitación",
    "qj.rel":"¿Sobre qué? (opcional)",
    "qj.rel.no":"Prefiero no decirlo",
    "qj.rel.mmc":"Mira Mi Casa",
    "qj.rel.brigada":"La brigada de emergencia",
    "qj.rel.vol":"Voluntariado",
    "qj.rel.don":"Donaciones",
    "qj.rel.hub":"El HUB o una fundación aliada",
    "qj.rel.sitio":"Este sitio web",
    "qj.rel.otro":"Otra cosa",
    "qj.msg":"Tu mensaje",
    "qj.msg.a":"Cuéntanos qué pasó, cuándo y dónde. No hace falta que pongas tu nombre.",
    "qj.quiere":"Quiero que me respondan por correo o WhatsApp",
    "qj.nombre":"Nombre (opcional)",
    "qj.contacto":"Correo o WhatsApp",
    "qj.datos":"Autorizo usar este contacto solo para responderme sobre este mensaje, conforme a la Política de Privacidad.",
    "qj.btn":"Enviar",
    "qj.ok.t":"Recibido. Tu código es",
    "qj.ok.p":"Guárdalo: con él consultas en qué va, más abajo en esta página. Si no dejaste contacto, es la única forma de ver nuestra respuesta.",
    "qj.sending":"Enviando…",
    "qj.err":"No se pudo enviar. Revisa tu conexión e inténtalo de nuevo, o escríbenos por WhatsApp.",
    "qj.err.cat":"Elige si es una queja, una sugerencia o una felicitación.",
    "qj.err.msg":"Escribe tu mensaje (al menos unas palabras).",
    "qj.err.contacto":"Escribe un correo o un número de WhatsApp para responderte, o desmarca la casilla para enviarlo sin contacto.",
    "qj.err.datos":"Para guardar tu contacto necesitamos tu autorización. Si prefieres, desmarca la casilla y envíalo sin contacto.",
    "qj.err.espera":"Hoy ya recibimos muchas solicitudes desde esta conexión. Inténtalo mañana, o escríbenos por WhatsApp.",
    "qjc.ey":"Ruta confidencial",
    "qjc.t":"Conductas inapropiadas, abuso o corrupción",
    "qjc.lead":"Si alguien que actúa en nombre de Give&Grow —equipo, voluntario, ingeniero, fundación aliada o proveedor— se comportó de forma inapropiada, pidió algo a cambio de la ayuda, abusó de alguien o manejó mal los recursos, puedes contarlo aquí.",
    "qjc.ya.t":"Si alguien está en peligro ahora",
    "qjc.ya.123":"Emergencias: línea 123.",
    "qjc.ya.141":"Para proteger a un niño, niña o adolescente: línea 141 del ICBF, gratuita.",
    "qjc.ya.155":"Violencia contra las mujeres: línea 155.",
    "qjc.salir":"Salir rápido de esta página",
    "qjc.salir.n":"Te lleva a un buscador y esta página no queda al volver atrás. No borra el historial del navegador: si te preocupa, usa una ventana privada.",
    "qjc.pasa.t":"Qué pasa después de enviarlo",
    "qjc.pasa.1":"Se guarda aparte de las demás solicitudes y no viaja por correo: lo lee una persona de la fundación dentro de un sistema interno.",
    "qjc.pasa.2":"Puedes enviarlo sin decir quién eres. Si dejas un contacto, se usa solo para responderte sobre esto.",
    "qjc.pasa.3":"Si lo que cuentas puede ser un delito, la ley colombiana obliga a ponerlo en conocimiento de las autoridades: no se resuelve solo dentro de la fundación.",
    "qjc.pasa.4":"Recibes un código para consultar en qué va, en esta misma página.",
    "qjc.pasa.5":"No tienes que pasar por nosotros: también puedes acudir directamente a la Fiscalía, a la Policía o al ICBF.",
    "qjc.rel":"¿En qué actividad o programa? (opcional)",
    "qjc.msg":"Qué pasó",
    "qjc.msg.a":"Cuenta qué pasó, cuándo, dónde y, si lo sabes, quién lo hizo. No escribas el nombre ni ningún dato de un niño, niña o adolescente: basta con decir que había un menor de edad.",
    "qjc.quiere":"Quiero que me contacten (si no lo marcas, el reporte es anónimo)",
    "qjc.btn":"Enviar por la ruta confidencial",
    "qjc.ok.p":"Guárdalo en un lugar seguro: con él consultas en qué va, aquí abajo. Gracias por contarlo.",
    "qjq.ey":"Consultar",
    "qjq.t":"¿Ya escribiste? Mira en qué va",
    "qjq.codigo":"Tu código",
    "qjq.btn":"Consultar",
    "qjq.estado":"Estado",
    "qjq.resp":"La respuesta de la fundación",
    "qjq.buscando":"Buscando…",
    "qjq.err.codigo":"El código tiene 8 letras y números, como K7Q3-M9XA.",
    "qjq.err.no":"No encontramos ese código. Revisa que esté bien escrito.",
    "qjq.err.espera":"Hoy ya hubo muchas consultas desde esta conexión. Inténtalo mañana.",
    "qjq.est.recibida":"Recibida",
    "qjq.est.en_revision":"En revisión",
    "qjq.est.respondida":"Respondida",
    "qjq.est.descartada":"Cerrada",
    "qjq.f.recibida":"Recibida el",
    "qjq.f.en_revision":"En revisión desde el",
    "qjq.f.respondida":"Respondida el",
    "qjq.f.cerrada":"Cerrada el",
    "qjq.sin.resp":"La fundación registró una respuesta por el medio de contacto que dejaste.",

    "std.dnh.ey":"El límite que nos pusimos",
    "std.dnh.t":"Orientar, no dictaminar",
    "std.dnh.p":"Un ingeniero voluntario mira las fotografías de una vivienda afectada y escribe si hay señales para no permanecer en ella, qué precauciones tomar y con qué materiales conviene repararla. Lo que nunca escribe es si la casa es habitable.",
    "std.dnh.p2":"Esa declaratoria tiene efectos —evacuar, demoler— y en Colombia le corresponde a la autoridad de cada municipio por la Ley 1523 de 2012. Un privado que la emitiera a distancia estaría desplazando a quien sí responde por ella, y la familia quedaría con un papel que no la protege de nada. Por eso la distinción no es una advertencia al pie: gobierna el proyecto entero, hasta el nombre de las columnas de la base de datos, y es una casilla obligatoria que cada ingeniero acepta antes de ver su primer caso.",

    "std.dat.ey":"Datos personales",
    "std.dat.t":"Minimización, y no solo consentimiento",
    "std.dat.p":"El tratamiento se rige por la Ley 1581 de 2012 y su Decreto 1377 de 2013. Más allá del consentimiento, el sistema está construido para que cada quien vea lo mínimo:",
    "std.dat.1":"El ingeniero que evalúa una vivienda no ve el nombre, el teléfono ni la dirección de la familia. Para dar el concepto no hacen falta, y quien sí los necesita para ir a visitar es el equipo de terreno.",
    "std.dat.2":"El registro público de casas revisadas no lleva nombres, direcciones ni fotografías: solo el sector y la prioridad. Y solo aparece la familia que lo autorizó.",
    "std.dat.3":"Toda autorización se puede retirar, y retirarla obliga a despublicar. Las fotografías de menores tienen protección reforzada por la Ley 1098 de 2006.",

    "std.no.ey":"Los límites de lo que decimos",
    "std.no.t":"Lo que no vamos a afirmar",
    "std.no.1.t":"Cifras financieras",
    "std.no.1.p":"Publicamos los estados financieros 2025 firmados por el Representante Legal y la Revisora Fiscal. Son los de un año de constitución, sin operación: la Fundación empezó a operar en 2026. No publicamos cifras de impacto que no estén respaldadas.",
    "std.no.2.t":"Cifras de impacto",
    "std.no.2.p":"Solo publicamos lo que podemos probar con un documento. Lo que reporta un tercero se marca como reportado por un tercero, y no lo presentamos como nuestro.",
    "std.no.3.t":"Nuestro tamaño",
    "std.no.3.p":"Somos una fundación joven, constituida en 2025. No tenemos una década de programas ni un equipo grande, y preferimos decirlo antes que se note.",

    "std.ver.ey":"Cómo comprobarlo",
    "std.ver.t":"Nada de esto pide que nos creas",
    "std.ver.1":"El registro oficial, la gobernanza y los documentos públicos",
    "std.ver.2":"El registro público de viviendas revisadas",
    "std.ver.3":"Cómo medimos, y el mapeo a ODS, GRI y ESG",
    "transp.t":"Cuentas claras.",
    "transp.p1":"Somos una Entidad Sin Ánimo de Lucro (ESAL) colombiana, constituida formalmente y bajo inspección del Estado. Aquí están nuestros datos de registro, gobernanza y compromisos financieros, verificables de forma independiente.",
    "transp.p2":"Creemos que la confianza se demuestra con hechos y documentos, no con promesas.",
    "transp.reg.t":"Registro oficial",
    "transp.reg.razon":"Razón social",
    "transp.reg.nit":"NIT",
    "transp.reg.nat":"Naturaleza jurídica",
    "transp.reg.nat.v":"ESAL - Régimen Tributario Especial (Código 04, DIAN)",
    "transp.reg.insc":"Inscripción Cámara de Comercio",
    "transp.reg.const":"Constitución",
    "transp.reg.const.v":"Documento privado del 11 de abril de 2025, registrado el 19 de mayo de 2025 (No. 1889, Libro I).",
    "transp.reg.dom":"Domicilio principal",
    "transp.reg.dur":"Duración",
    "transp.reg.dur.v":"Indefinida",
    "transp.reg.niif":"Grupo NIIF",
    "transp.reg.niif.v":"Grupo II",
    "transp.gov.t":"Gobernanza y control",
    "transp.gov.p":"La Fundación no puede distribuir excedentes: la totalidad de su patrimonio se destina a su objeto social. Su máximo órgano de dirección es el que definen sus estatutos: hoy, el fundador. Tiene Representante Legal y Revisora Fiscal, y todavía no tiene junta directiva; la acompaña una Junta de Asesores consultiva.",
    "transp.gov.rep":"Representante legal y fundador",
    "transp.gov.rf":"Revisora Fiscal",
    "transp.gov.ba":"Junta de Asesores",
    "transp.gov.ba.v":"Cinco personas, de carácter consultivo: emite conceptos y recomendaciones previas; no aprueba ni dirige.",
    "transp.gov.over":"Inspección, vigilancia y control",
    "transp.gov.over.v":"Gobernación de Antioquia",
    "transp.gov.surplus":"Destinación de excedentes",
    "transp.gov.surplus.v":"Prohibida su distribución; los excedentes se reinvierten en el objeto social, como exige la ley.",
    "transp.trace.t":"El recorrido de un aporte",
    "transp.verify.btn":"Consultar en el RUES",
    "transp.docs.t":"Documentos públicos",
    "transp.docs.p":"Los que están publicados se descargan aquí; el resto te lo enviamos por correo.",
    "transp.docs.1":"Certificado de Existencia y Representación Legal",
    "transp.docs.2":"Registro Único Tributario (RUT)",
    "transp.docs.4":"Declaración de renta (Formulario 110)",
    "transp.docs.btn":"Pedir documentos",
    "contacto.ey":"Contacto",
    "contacto.t":"Hablemos.",
    "form.name":"Nombre",
    "form.email":"Correo",
    "form.msg":"Mensaje",
    "form.send":"Enviar mensaje",
    "cf.err.correo":"Escribe tu correo: ahí te respondemos.",
    "cf.err.msg":"Escribe tu mensaje, por favor.",
    "cf.datos":"Acepto que Give&Grow use mis datos para responderme, según la",
    "cf.err.datos":"Marca la casilla para que podamos guardar tu mensaje y responderte.",
    "cf.enviando":"Enviando…",
    "cf.ok":"Recibimos tu mensaje. Te respondemos al correo o al celular que dejaste.",
    "cf.err.envio":"No pudimos enviar tu mensaje. Inténtalo de nuevo, o mándalo desde tu correo:",
    "contacto.email":"Correo",
    "contacto.phone":"WhatsApp",
    "contacto.loc":"Ubicación",
    "faq.q11":"Mi casa se afectó por el sismo. ¿Qué hacen ustedes?",
    "faq.a11":"Si el peligro es AHORA —un muro a punto de caer, olor a gas, alguien atrapado— llama al 123 y a tu alcaldía: eso no espera. Para lo demás existe Mira Mi Casa: subes fotos de tu casa y un ingeniero voluntario con matrícula te da un concepto a distancia, sin costo. Te dice si hay señales para no permanecer en la casa o en alguna parte de ella, qué precauciones tomar mientras tanto, y con qué materiales y en qué orden conviene repararla.",
    "faq.q12":"¿Me van a decir si mi casa es habitable?",
    "faq.a12":"No, y conviene que sepas por qué. Por fotos no se ve la cimentación, ni el suelo, ni si esa grieta está en un muro que carga. Y la declaratoria con efectos —evacuar, demoler— es de la autoridad de tu municipio y no de un privado: lo fija la Ley 1523 de 2012. Lo que sí te damos es un concepto sobre lo que las fotos permiten ver. Y si te recomendamos no usar una parte de la casa mientras la revisan, eso es una precaución, no una declaratoria de inhabitabilidad.",
    "faq.q13":"¿Me van a reparar la casa o darme los materiales?",
    "faq.a13":"No podemos comprometerlo casa por casa, y preferimos decírtelo antes que prometerte algo que no depende solo de nosotros. Como fundación vamos a buscar gestionar ayuda para todas las casas que podamos. Lo que sí recibes con seguridad es el concepto: con qué materiales y en qué orden conviene reparar, para que sepas por dónde empezar incluso si los consigues por tu cuenta.",
    "faq.q14":"¿Cuánto tarda?",
    "faq.a14":"No hay fecha, y prometerte una sería peor. Los ingenieros son voluntarios y los casos más graves se miran primero. Lo que sí te damos son dos datos verificables en tu enlace: los días que llevas esperando y cuántos casos siguen sin abrir. Guarda ese enlace: es donde ves en qué va tu caso y donde subes más fotos si te las piden.",
    "faq.q15":"Soy ingeniero. ¿Cómo ayudo?",
    "faq.a15":"Te postulas en «Ingenieros voluntarios» con tu matrícula del COPNIA. La verificamos a mano en el registro público del COPNIA —lo hace una persona, así que no es inmediato—, y en cuanto queda verificada el acceso se abre solo. Lo que vas a hacer es dar un concepto a distancia sobre fotos —permanencia, precauciones, materiales y prioridad de visita—, nunca un dictamen de habitabilidad. No ves el contacto ni la dirección de la familia: para dar el concepto no hacen falta.",
    "faq.ey":"Preguntas frecuentes",
    "faq.t":"Lo que más nos preguntan.",
    "faq.q1":"¿Cómo hago una donación?",
    "faq.a1":"En la calculadora eliges tu monto y continúas al pago: pagas con tarjeta o con el Botón Bancolombia a través de Wompi, la pasarela de Bancolombia, y vuelves con tu número de guía para seguir tu aporte. Si prefieres transferir, la cuenta de ahorros Bancolombia es la 31000009221 a nombre de Fundación Give&Grow International (NIT 901.948.930-2); repórtala después en el sitio: recibes tu número de guía al instante y subes ahí mismo el comprobante. Es mejor que mandarlo por correo, porque así tu aporte queda registrado y rastreable desde el primer minuto.",
    "faq.q2":"¿Qué es el Programa de Gratitud?",
    "faq.a2":"Es un programa de beneficios: comercios aliados dan descuentos a los miembros activos, desde el nivel Retoño, y a los miembros de honor, y ganan visibilidad como negocios con propósito. La red está empezando, así que preferimos decirlo: los comercios que ya dan beneficio son los que aparecen en la página del programa, y son los únicos. Está construido para cinco categorías —gastronomía, moda, belleza, bienestar y odontología— y se van sumando de a uno. Para recibir el beneficio muestras tu carnet digital, y el comercio comprueba que esté vigente escaneando su QR con su propio celular o escribiendo el código o tu número de cédula en thegiveandgrowproject.org/verificar.",
    "faq.q3":"¿Cómo funciona el beneficio tributario?",
    "faq.a3":"Tu donación puede darte derecho a un descuento en renta equivalente al 25% del valor donado (Art. 257 ET), con el límite del Art. 258. Aplica a contribuyentes de renta en Colombia, depende de tu situación tributaria y requiere el certificado de donación. Si donas en dinero, el aporte debe pasar por el sistema financiero. Por ejemplo, $4.000.000 COP donados pueden significar hasta $1.000.000 COP menos en tu impuesto. No somos asesores tributarios: confírmalo con tu contador.",
    "faq.q4":"¿Puedo ser voluntario?",
    "faq.a4":"Sí. Puedes aportar desde tu oficio —salud, derecho, contabilidad, comunicación, desarrollo, docencia y más— en terreno junto a una fundación aliada, en la estructura del HUB SOCIAL, o combinando las dos. Cuéntanos tu área y tu disponibilidad.",
    "faq.q5":"¿Mi fundación puede aplicar al HUB SOCIAL?",
    "faq.a5":"Sí. Buscamos fundaciones y proyectos comunitarios de base, con trabajo verificable en campo y disposición a la trazabilidad. Cada una entra con verificación y convenio; si es un proyecto comunitario de base, lo decimos en su ficha. Algunas aliadas aportan servicios al HUB SOCIAL, además de recibir.",
    "faq.q6":"¿Qué hace único al HUB SOCIAL?",
    "grat.cats.note":"Estamos sumando comercios aliados; estas son las categorías que priorizamos. Los beneficios concretos se anuncian a medida que se confirman.",
    "grat.biz.ey":"Comercios aliados",
    "grat.biz.t":"Los comercios que van entrando",
    "grat.biz.lead":"El programa se arma comercio a comercio. Cada ficha dice qué ofrece ese negocio y bajo qué condiciones, y los beneficios se publican a medida que cada comercio los confirma.",
    "grat.biz.empty":"Todavía no hay comercios con convenio firmado. El primero aparecerá aquí, con su beneficio y sus condiciones, el día que firme.",
    "grat.biz.cta":"Postular mi comercio",
    "grat.alta.t":"Cómo entra un comercio",
    "grat.alta.s1.t":"Postula",
    "grat.alta.s1.p":"Llenas el formulario de aliados con «Programa de Gratitud» marcado y propones el beneficio: qué ofreces, desde qué nivel y cómo se redime.",
    "grat.alta.s2.t":"Firma el convenio",
    "grat.alta.s2.p":"Revisamos la propuesta y te enviamos el Convenio Marco de Alianza para firmar. Sin costo y sin exclusividad.",
    "grat.alta.s3.t":"Beneficio publicado",
    "grat.alta.s3.p":"Tu ficha aparece en esta página con el beneficio y sus condiciones exactas, y los miembros pueden empezar a usarlo.",
    "grat.alta.crit.t":"Qué le pedimos",
    "grat.alta.c1":"Un beneficio concreto para los miembros, con sus condiciones por escrito: lo que se publica es lo que se cumple.",
    "grat.alta.c2":"Comprobar el carnet antes de aplicarlo, escaneando su QR o escribiendo el código en thegiveandgrowproject.org/verificar.",
    "grat.alta.c3":"De preferencia, un negocio de gastronomía, moda, belleza, bienestar u odontología: las cinco categorías que priorizamos.",
    "grat.card.nivel":"Desde nivel",
    "grat.card.redime":"Cómo redimir",
    "grat.card.cond":"Condiciones",
    "grat.card.more":"Ver más",
    "com.back":"Volver al Programa de Gratitud",
    "com.aliado":"Comercio aliado",
    "com.benefit.t":"Beneficio para miembros",
    "com.gal.t":"Su trabajo",
    "com.cta.t":"Disfruta este beneficio",
    "com.cta.p":"Este beneficio es para los miembros de Give&Grow. Hazte miembro y accede a esta y otras alianzas.",
    "com.cta.btn":"Quiero ser miembro",
    "faq.q7":"¿Puedo hacer un aporte único en lugar de mensual?",
    "faq.a7":"Sí. En Membresías registras tu tarjeta una vez y se cobra sola cada mes. Si eliges un aporte único en Donar, se procesa una sola vez. Si pagas en línea, o transfieres y lo reportas, recibes tu recibo con número de guía al confirmarse; en un aporte único por PayPal, el comprobante te lo manda PayPal. El certificado de donación para efectos tributarios es aparte: lo pides al donar, lo firman el Representante Legal y la Revisora Fiscal bajo la gravedad de juramento, y lo emite una persona — por eso necesitamos tu documento y tu ciudad.",
    "faq.q8":"¿Puedo donar desde el exterior?",
    "faq.a8":"Sí, en dólares y por PayPal, de dos formas. Para un aporte único, Donar te lleva a la página de donación de PayPal: ese aporte no queda marcado para un programa. Para aportar cada mes está la membresía en dólares, en Membresías: eliges el programa y cada cobro queda registrado con él y con su número de guía. La comisión internacional de PayPal se lleva cerca del 10 %: si tu aporte es grande, escríbenos y te pasamos los datos bancarios, porque así llega más. Ten en cuenta que el descuento del Art. 257 ET aplica a contribuyentes del impuesto de renta en Colombia.",
    "faq.q9":"¿Cómo sé a dónde fue mi aporte?",
    "faq.a9":"Con evidencia, no promesas. Recibo y número de guía al confirmarse el pago (en un aporte único por PayPal, el comprobante te lo manda PayPal); el acta firmada y sus fotos aparecen en tu rastreo cuando la fundación entrega. Si pediste certificado de donación, se emite revisado y firmado.",
    "faq.q10":"¿Qué son ImpactOS y ALMA?",
    "faq.a10":"ImpactOS es el sistema con el que damos trazabilidad al impacto del HUB SOCIAL: ya opera en el registro, el rastreo y los certificados; otros módulos están en construcción. ALMA es la asistente que responde tus dudas sobre la fundación aquí en el sitio.",
    "ndf.badge":"Proyecto comunitario de base",
    "faq.cta.track":"Rastrea tu donación →",
    "faq.cta.grat":"Ver el Programa de Gratitud →",
    "faq.cta.fund":"Vincula tu fundación al HUB SOCIAL →",
    "map.visit":"Ver sitio web",
    "map.leg.f":"Fundaciones aliadas",
    "map.leg.c":"Empresas aliadas",
    "map.leg.hub":"HUB SOCIAL",
    "map.f.all":"Toda la red",
    "map.sum":"Hoy la red reúne {lista}. Crece una alianza a la vez.",
    "map.y":" y ",
    "map.ficha":"Ver ficha",
    "map.noun.f.one":"fundación aliada","map.noun.f.many":"fundaciones aliadas",
    "map.noun.c.one":"empresa aliada","map.noun.c.many":"empresas aliadas",
    "map.noun.h":"el HUB SOCIAL",
    "map.biz":"Ver beneficio",
    "com.maps":"Cómo llegar",
    "map.area.med":"Medellín · centro operativo",
    "net.hub":"Conoce una por una a las fundaciones que forman la red",
    "nav.g.nosotros":"Nosotros","nav.cta":"Donar","nav.cta2":"Soy fundación",
    "ficha.back":"Volver al HUB SOCIAL",
    "ficha.lider":"Dirige",
    "ficha.k.zona":"Territorio",
    "ficha.k.pob":"A quién acompaña",
    "ficha.k.anios":"Trayectoria",
    "ficha.aside.ey":"Dona con destino",
    "com.k.ciudad":"Ciudad",
    "com.k.dir":"Dirección",
    "ficha.prog.t":"Programas en marcha",
    "ficha.lineas.t":"Líneas de trabajo",
    "sello.respaldo":"Respaldada por {f}",
    "sello.nota":"{f} financia, supervisa y acompaña su programa. La organización sigue siendo autónoma.",
    "sello.red.t":"Organizaciones que respalda",
    "ficha.imp.t":"Tu aporte aquí, en concreto",
    "ficha.imp.calc":"Con {a} aquí logras aproximadamente {x}.",
    "ficha.imp.min":"Elige un monto para ver el impacto equivalente.",
    "ficha.imp.prog":"Elige el programa",
    "ficha.imp.incluye":"Qué incluye cada {u}",
    "ficha.imp.verif":"Costo verificado por Give&Grow contra un soporte de la fundación.",
    "ficha.hub.t":"Cómo la fortalece el HUB SOCIAL",
    "ficha.web":"Ver sitio web",
    "ficha.cta.t":"Dona con destino a esta fundación.",
    "ficha.cta.p":"Puedes dirigir tu aporte a esta fundación al donar, con trazabilidad completa de principio a fin.",
    "ficha.cta.btn":"Donar ahora",
    "hero.impact":"{a} al mes se convierten en {x} — con acta y foto.",
    "map.area.ndf":"Manrique · La Honda, Medellín",
    "transp.funds.ey":"A dónde va tu aporte",
    "transp.funds.model.t":"Fondo común, con opción de dirigir",
    "transp.funds.model.p":"Por defecto tu aporte va a un fondo común que asignamos a la necesidad más urgente. Si lo prefieres, puedes dirigirlo a una fundación o ruta específica.",
    "pay.how.ey":"Pago seguro",
    "pay.how.t":"Cómo pagar, paso a paso.",
    "pay.how.p":"Tu seguridad primero. Así funciona el pago en línea hoy, para un aporte único y para una membresía.",
    "pay.how.s1.t":"Elige tu nivel y monto",
    "pay.how.s1.p":"Usa la calculadora para ver tu aporte, tu beneficio tributario y tu nivel. Puedes elegir mensual, anual o único.",
    "pay.how.s2.t":"Paga por un canal seguro",
    "pay.how.s2.p":"Pagas en línea con tarjeta o con el Botón Bancolombia a través de Wompi, la pasarela de Bancolombia, y vuelves con tu número de guía. También puedes transferir y reportar el comprobante, o pagar con PayPal si estás fuera de Colombia. En Membresías registras tu tarjeta una vez y el aporte se cobra solo cada mes.",
    "pay.how.s3.t":"Recibe tu recibo, y después tu certificado",
    "pay.how.s3.p":"El recibo con tu número de guía te llega apenas se confirma el pago, automático. El certificado de donación (Art. 257 ET) es distinto: lo revisamos y lo firman el Representante Legal y la Revisora Fiscal, así que no es inmediato.",
    "pay.how.sec.t":"Consejos de seguridad",
    "pay.how.sec.p":"Nunca compartas tus claves con nadie y verifica que la página tenga candado (https). Give&Grow no pide contraseñas por WhatsApp ni correo. Si tienes una membresía, puedes terminarla cuando quieras desde el enlace de tu propia membresía.",
    "faq.a6":"El HUB SOCIAL no es solo un canal para donar: es un centro operativo con cinco rutas que conectan alianzas, donaciones e impacto medible. Tres cosas lo definen. Primero, trazabilidad: tu aporte tiene número de guía y recibo automático (en un aporte único por PayPal, el comprobante lo manda PayPal); si lo pides, certificado de donación firmado; y cuando la fundación entrega, el acta firmada y sus fotos aparecen en tu rastreo. Segundo, evidencia, no promesas: somos una fundación joven que muestra lo que puede probar, sin cifras infladas, y trabajamos con fundaciones aliadas verificadas en territorio. Tercero, reciprocidad: quien da también crece — los miembros acceden a los beneficios del Programa de Gratitud y las empresas ganan visibilidad como negocios con propósito. Es lo que resume nuestro lema: «Dar para crecer, crecer para dar más».",
    "foot.tagline":"Dar para crecer, crecer para dar más.",
    "foot.explore":"Explorar",
    "foot.legal":"Entidad",
    "foot.privacy":"Privacidad y datos",
    "foot.rights":"Todos los derechos reservados.",
    "priv.ey":"Legal",
    "priv.t":"Política de Privacidad y Tratamiento de Datos",
    "priv.lead":"Cómo protegemos y tratamos tus datos personales, conforme a la Ley 1581 de 2012 y el GDPR — y cómo puedes ejercer tus derechos.",
    "ally.a.datos.link":"Ver Política de Privacidad",
    "emp.cta.t":"Hablemos de tu alianza",
    "emp.cta.p":"Diseñamos el aporte a la medida de tu empresa, con beneficio tributario y reportes verificables. Cuéntanos tu objetivo y construimos la ruta juntos.",
    "emp.cta.btn":"Quiero conversar",
    "alma.chip1":"¿Cómo dono?",
    "alma.c.donar1":"¿Qué métodos de pago hay?",
    "alma.c.track":"¿Cómo rastreo mi donación?",
    "alma.c.membresia":"¿Qué membresías hay?",
    "alma.c.padrinazgo":"¿Qué es el Padrinazgo de Impacto?",
    "alma.c.rse":"Opciones de RSE para mi empresa",
    "alma.c.gratitud":"¿Qué es el Programa de Gratitud?",
    "alma.c.hub1":"¿Cómo funciona el HUB SOCIAL?",
    "alma.c.rutas":"¿Cuáles son las 5 rutas?",
    "alma.c.evidencia":"¿Cómo garantizan la trazabilidad?",
    "alma.chip2":"Beneficio tributario",
    "alma.chip3":"¿Cómo puede ayudar mi empresa?",
    "alma.chip4":"¿Aplica mi fundación?",
    "vis.ey":"Hacia dónde vamos",
    "vis.t":"Que dar sea transparente, medible y mutuo.",
    "vis.p":"Queremos que dar en Colombia sea verificable: que cada aporte tenga destino, evidencia y reporte.",
    "vis.1.t":"Impacto verificable",
    "vis.1.p":"Que cada donación tenga destino, evidencia y un resultado medible, no promesas.",
    "vis.2.t":"Fundaciones más fuertes",
    "vis.2.p":"Amplificar a quienes ya trabajan en campo, reduciendo costos y multiplicando su alcance.",
    "vis.3.t":"Generosidad que crece",
    "vis.3.p":"Un modelo donde dar deja una huella real y, a la vez, beneficios para quien contribuye.",
    "nav.membres":"Membresías",
    "membres.ey":"Membresías",
    "membres.t":"Crece con cada aporte.",
    "membres.lead":"Hacerte miembro es donar de forma recurrente y crecer con la fundación. Cada nivel dice qué está disponible hoy y qué está en preparación, con montos sugeridos y la opción de dar otro valor.",
    "membres.elegir":"Elegir este nivel",
    "membres.tiers.ey":"Tu recorrido",
    "membres.tiers.t":"De semilla a bosque.",
    "membres.t1.t":"Semilla",
    "membres.t1.p":"El primer paso: empiezas a sembrar impacto cada mes.",
    "membres.t2.t":"Retoño",
    "membres.t2.p":"Tu aporte crece y sostiene programas con más alcance.",
    "membres.t3.t":"Árbol",
    "membres.t3.p":"Un compromiso firme. Con aportes de este tamaño la red puede planear el trabajo con las fundaciones, no solo responder a la urgencia.",
    "membres.t4.t":"Bosque",
    "membres.t4.p":"El nivel más alto: sostienes la red completa, la base estable sobre la que crecen las demás formas de aportar.",
    "membres.t1.price":"$20.000","membres.t1.priceu":"/ mes","membres.t1.usd":"o US$5 por PayPal","membres.t1.b0":"Recibo y número de guía con cada aporte, y carnet digital",
    "membres.t1.b2":"Certificado de donación si lo pides (Art. 257 ET, solo Colombia)",
    "membres.t2.price":"$50.000","membres.t2.priceu":"/ mes","membres.t2.usd":"o US$15 por PayPal","membres.t2.more":"Todo lo de Semilla, y además:",
    "membres.t2.b1":"Acceso al Programa de Gratitud",
    "membres.t3.price":"$120.000","membres.t3.priceu":"/ mes","membres.t3.usd":"o US$35 por PayPal","membres.t3.more":"Todo lo de Retoño.",
    "membres.t4.price":"$250.000+","membres.t4.priceu":"/ mes","membres.t4.usd":"o US$75+ por PayPal","membres.t4.more":"Todo lo de Árbol.",
    "membres.t1.soon":"Boletín de impacto con historias reales y reconocimiento en web y redes.",
    "membres.t2.soon":"Certificado de agradecimiento personalizado y contenido especial de voluntariado e impacto.",
    "membres.t3.soon":"Invitación a eventos y sesiones en vivo, acceso prioritario a Impact Journey y certificado de impacto personalizado.",
    "membres.t4.soon":"Reportes de impacto detallados y reunión con el fundador.",
    "membres.cancel":"Puedes terminar tu membresía cuando quieras desde tu propia membresía: al activarla te llega por correo un enlace propio, y desde ahí la cancelas y retiramos tu método de pago en un clic. No hay que escribirle a nadie ni hay penalidades; el certificado tributario cubre lo donado hasta la fecha. Si perdiste el enlace, lo recuperas con tu correo.",
    "mi.ey":"Desde el exterior",
    "mi.t":"Membresía en dólares, por PayPal",
    "mi.lead":"Si no estás en Colombia, esta es tu puerta: eliges cuánto aportas cada mes y PayPal lo cobra solo. Puedes cancelarla en cualquier momento desde tu propia cuenta de PayPal, sin escribirnos.",
    "mi.aviso":"Dos cosas de frente. El descuento del Art. 257 ET es para contribuyentes de renta en Colombia, así que probablemente no aplica en tu caso. Y la comisión internacional de PayPal se lleva cerca del 10 %: si tu aporte es grande, escríbenos y te pasamos los datos bancarios, porque así llega más.",
    "mi.monto":"Cuánto quieres aportar cada mes, en dólares",
    "mi.dest.h":"Los mismos programas de la membresía en pesos. Cada cobro de PayPal queda registrado con este destino y su propio número de guía.",
    "mi.calc":"Nivel {nivel}. De lo que aportes llegan {neto} a la fundación: PayPal se lleva el {pct} % en comisión y conversión.",
    "mi.cubre":"Súmale la comisión de PayPal, para que a la fundación le llegue completo",
    "mi.cubre.h":"Opcional. Te cobran un poco más cada mes y tu aporte llega íntegro.",
    "mi.calc.cubre":"Nivel {nivel}. PayPal te cobrará {cargo} al mes para que lleguen {neto} completos a la fundación.",
    "mi.calc.max.cubre":"Con la comisión sumada el cobro pasa de US$2.000 al mes. Baja el monto o desmarca la casilla.",
    "mi.err.max.cubre":"Con la comisión sumada el cobro pasa de US$2.000 al mes. Baja el monto o desmarca la casilla.",
    "mi.calc.min":"El mínimo es US$5. Por debajo, la comisión fija de PayPal se lleva una parte demasiado grande.",
    "mi.calc.max":"Por encima de US$2.000 al mes preferimos hablarlo: una transferencia te deja más.",
    "mi.nombre":"Nombre completo",
    "mi.email":"Correo",
    "mi.datos":"Autorizo el tratamiento de mis datos para gestionar mi membresía y enviarme el recibo de cada aporte, conforme a la Ley 1581 de 2012.",
    "mi.datos.h":"Puedes pedir que los borremos escribiendo a privacidad@thegiveandgrowproject.org.",
    "mi.enviar":"Continuar a PayPal",
    "mi.enviando":"Preparando tu membresía…",
    "mi.pie":"PayPal te pide la aprobación y el primer cobro lo hace él. Nosotros no vemos ni guardamos los datos de tu tarjeta.",
    "mi.ok":"Listo.",
    "mi.err.min":"El mínimo es US$5 al mes.",
    "mi.err.max":"Ese monto es muy alto para este formulario. Escríbenos y lo coordinamos.",
    "mi.err.nombre":"Necesitamos tu nombre completo.",
    "mi.err.email":"Revisa el correo: ahí te llega el recibo de cada aporte.",
    "mi.err.datos":"Necesitamos tu autorización para tratar tus datos.",
    "mi.err.cerrado":"La membresía internacional todavía no está abierta. Escríbenos y te ayudamos.",
    "mi.err.envio":"No pudimos conectar con PayPal. Vuelve a intentarlo en un momento.",
    "membres.extra.ey":"Otras formas",
    "membres.extra.t":"No todo es mensual.",
    "membres.temp.t":"Temporal",
    "membres.temp.p":"Una donación única, sin compromiso recurrente. Igual puedes pedir tu certificado de donación y, si declaras renta en Colombia, el descuento del Art. 257 ET puede aplicarte.",
    "membres.honor.t":"Honor",
    "membres.honor.p":"Un reconocimiento por invitación, para aliados y personas que dejan una huella excepcional en el ecosistema.",
    "membres.ben.ey":"Lo que recibes",
    "membres.ben.t":"Beneficios que crecen contigo.",
    "membres.ben.1.t":"Programa de Gratitud",
    "membres.ben.1.p":"Beneficios que empresas aliadas ofrecen de forma voluntaria, en gratitud por el impacto. Disponible desde el nivel Retoño, y para los miembros de honor; estamos sumando aliados.",
    "membres.ben.2.t":"Certificado y carnet",
    "membres.ben.2.p":"Tu certificado de donación para el beneficio tributario en Colombia y tu carnet digital de miembro, que se renueva con cada aporte.",
    "membres.ben.3.t":"El acta de cada entrega",
    "membres.ben.3.p":"Te contamos a dónde llegó tu aporte, con evidencia: cuando la fundación entrega, el acta firmada y sus fotos aparecen en tu rastreo. Los reportes periódicos de impacto están en preparación.",
    "membres.ben.4.t":"Trazabilidad total",
    "membres.ben.4.p":"Cada donación tiene destino y número de guía; el acta y sus fotos se suman a tu rastreo cuando la fundación entrega. Sin promesas: evidencia.",
    "membres.cta.t":"Hazte miembro.",
    "membres.cta.otro":"O escribe otro monto mensual, en pesos",
    "membres.cta.calc2":"¿Quieres ver antes tu beneficio tributario? Usa el calculador.",
    "membres.cta.verif":"Mientras tu membresía esté vigente, un comercio aliado puede comprobarla en thegiveandgrowproject.org/verificar escribiendo su código o tu número de cédula, si lo registraste al pagar. Solo ve tu nombre de pila, la inicial de tu apellido, tu nivel y si está vigente.",
    "membres.cta.nivel":"Nivel {n} · {m} al mes",
    "membres.cta.rango":"El aporte mensual va de {min} a {max}.",
    "membres.cta.p":"Eliges cuánto y a qué programa, registras tu método de pago una sola vez y el aporte se cobra solo cada mes. Puedes terminarlo cuando quieras desde tu propia membresía.",
    "membres.cta.ey":"Membresía mensual",
    "membres.cta.fuera":"¿Estás fuera de Colombia?",
    "membres.cta.fuera.a":"Hazla en dólares, por PayPal",
    "membres.cta.g1":"Recibo y número de guía con cada aporte mensual",
    "membres.cta.g2":"Tu tarjeta la recibe Wompi, la pasarela de Bancolombia: nosotros no vemos su número",
    "membres.cta.g3":"Terminas cuando quieras, en un clic y sin penalidades",
    "membres.cta.monto":"Cuánto al mes",
    "membres.cta.dest":"A qué programa va",
    "membres.cta.dest.general":"Donde más se necesite (fondo general)",
    "membres.cta.dest.h":"Son los mismos destinos de Donar. Cada cobro mensual queda registrado con este destino y su propio número de guía.",
    "membres.cta.dest.brigada":"La brigada del sismo fue una campaña de aporte único y ya cerró, así que no se ofrece como aporte mensual.",
    "membres.cta.res":"Tu aporte mensual",
    "membres.cta.btn":"Continuar a registrar tu tarjeta","membres.prep":"En preparación","nav.calc":"Calcular mi aporte",
    "emp.why.ey":"Por qué aliarte",
    "emp.why.t":"RSE que se ve, se mide y se siente.",
    "emp.why.1.t":"Beneficio tributario",
    "emp.why.1.p":"Tu donación puede darte derecho a un descuento en renta equivalente al 25% del valor donado (Art. 257 ET), con el límite del Art. 258. Aplica a contribuyentes de renta en Colombia, depende de tu situación tributaria y requiere el certificado de donación.",
    "emp.why.2.t":"Trazabilidad real",
    "emp.why.2.p":"Cada aporte con destino, acta y reporte verificable. Evidencia, no promesas.",
    "emp.rep.link":"Mira la estructura del reporte y cómo se traduce a ODS, GRI y ESG →",
    "emp.why.3.t":"Marca con propósito",
    "emp.why.3.p":"Reconocimiento como empresa aliada y visibilidad ante una comunidad que valora el propósito.",
    "emp.levels.ey":"Tres formas de aliarte",
    "emp.levels.t":"Elige el nivel de tu alianza.",
    "emp.how.ey":"Cómo funciona",
    "emp.how.t":"De la intención al impacto, en cuatro pasos.",
    "emp.how.1.t":"Diagnóstico",
    "emp.how.1.p":"Conversamos tu objetivo de RSE y tu presupuesto.",
    "emp.how.2.t":"Diseño del aporte",
    "emp.how.2.p":"Estructuramos la donación y el beneficio tributario a tu medida.",
    "emp.how.3.t":"Ejecución en campo",
    "emp.how.3.p":"Llevamos tu aporte a las comunidades por las rutas del HUB SOCIAL.",
    "emp.how.4.t":"Reporte verificable",
    "emp.how.4.p":"Recibes acta, evidencia fotográfica y reporte de impacto.",
    "emp.grat.t":"Tu marca, en la red del Programa de Gratitud.",
    "emp.grat.p":"Como empresa aliada puedes sumarte al Programa de Gratitud y llegar a nuestra comunidad de miembros con beneficios — ganando clientes mientras aportas.",
    "emp.grat.btn":"Ver Programa de Gratitud",
    "emp.grat.btn2":"Ver comercios aliados",
    "grat.you.ey":"Para todos",
    "grat.you.t":"Dos caras de la misma gratitud.",
    "grat.you.mem.t":"Si eres miembro",
    "grat.you.mem.p":"Con tu carnet digital accedes a beneficios en comercios aliados, desde el nivel Retoño, y para los miembros de honor. El comercio lo comprueba por su cuenta, desde su propio celular.",
    "grat.you.biz.t":"Si eres comercio",
    "grat.you.biz.p":"Sumas tu negocio sin costo, ganas visibilidad como marca con propósito y llegas a una comunidad que valora a quien da.",
    "grat.cats.ey":"Categorías",
    "grat.cats.t":"Beneficios en lo que vives cada día.",
    "grat.c1":"Gastronomía",
    "grat.c2":"Moda",
    "grat.c3":"Belleza",
    "grat.c4":"Bienestar",
    "grat.c5":"Odontología",
    "grat.steps.ey":"Cómo funciona",
    "grat.steps.t":"Tres pasos para empezar a recibir.",
    "grat.s1.t":"Hazte miembro",
    "grat.s1.p":"Con una membresía, o con un aporte anual pagado en línea, te llega el carnet. Los beneficios en comercios empiezan en el nivel Retoño, desde $50.000 al mes. Un aporte único no da carnet.",
    "grat.s1.btn":"Ver las membresías",
    "grat.s2.t":"Recibe tu carnet",
    "grat.s2.p":"Te llega tu carnet digital: una página que dice si tu membresía está vigente en el momento en que se abre, con un QR y un código de verificación.",
    "grat.s3.t":"Presenta y disfruta",
    "grat.s3.p":"Muéstralo en los comercios aliados. El comercio no tiene que creerle a tu pantalla: escanea el QR con su propio celular, o escribe el código o tu número de cédula en thegiveandgrowproject.org/verificar, y le pide un documento para comparar el nombre.",
    "grat.cta.t":"Empieza a recibir.",
    "grat.cta.mem":"Quiero ser miembro",
    "grat.cta.biz":"Quiero ser comercio aliado",
    "imp.lead":"Somos una fundación joven y transparente: en lugar de cifras infladas, te mostramos lo que sí podemos probar — el trabajo en campo, las rutas donde operamos y cómo documentamos cada entrega.",
    "imp.pr1.t":"Fotografías reales",
    "imp.pr1.p":"Cada imagen es real: la de 2026, de la Fundación en terreno; la anterior a abril de 2025, del trabajo de campo del fundador antes de constituirla. Sin bancos de fotos ni montajes.",
    "imp.pr2.t":"Rutas en territorio",
    "imp.pr2.p":"El fundador trabajó casi cuatro años en La Guajira, la Sierra Nevada y las comunas de Medellín. Hoy las fundaciones de la red trabajan en Antioquia, Córdoba, Cesar, Magdalena, La Guajira y Amazonas, según la ficha de cada una.",
    "imp.pr3.t":"Acta por entrega",
    "imp.pr3.p":"Recibo y número de guía al confirmarse el pago; el acta firmada y sus fotos aparecen en el rastreo de quien aportó a ese destino cuando la fundación entrega.",
    "imp.ev.ey":"La evidencia",
    "start.ey":"¿Por dónde empiezo?",
    "start.t":"Hay un camino para ti.",
    "start.don.t":"Soy donante",
    "start.don.p":"Elige un monto, pide tu certificado si declaras renta en Colombia y sigue tu aporte con su número de guía.",
    "start.don.btn":"Quiero donar →",
    "start.emp.t":"Soy empresa",
    "start.emp.p":"Convierte tu RSE en impacto medible y trazable, con beneficios tributarios.",
    "start.emp.btn":"Aliar mi empresa →",
    "start.fund.t":"Soy fundación",
    "start.fund.p":"Súmate al HUB SOCIAL y recibe donaciones y herramientas, sin costo.",
    "start.fund.btn":"Aplicar al HUB SOCIAL →",
    "start.vol.t":"Quiero dar mi tiempo",
    "start.vol.p":"Voluntariado por oficio y jornadas en territorio con las comunidades.",
    "start.vol.btn":"Ver voluntariado →",
    "start.com.t":"Tengo un comercio",
    "start.com.p":"Aporta un beneficio a la red sin girar dinero, y recibe visibilidad.",
    "start.com.btn":"Programa de Gratitud →",
    "start.mmc.t":"Mira Mi Casa",
    "start.mmc.p":"Reporta tu casa tras el sismo y recibe un concepto técnico, gratis.",
    "start.mmc.btn":"Revisar mi casa →",
    "brig.ev.ey":"Evidencia",
    "brig.ev.t":"Cada entrega, con su acta.",
    "brig.ev.p":"El documento que vale es el acta en papel que firma quien recibe. Estamos revisando las de estas entregas, y aquí se publica cada una con su foto cuando queda lista.",
    "brig.ev.vacio":"Todavía no hay entregas publicadas con su acta. Cada jornada aparece aquí cuando su acta firmada está revisada, no antes.",
    "brig.ev.ej":"¿Cómo se arma un acta? Esta hoja de ejemplo trae los campos que lleva: qué se entrega, quién lo recibe y quién firma. No es el acta de una entrega.",
    "brig.ev.ej.a":"Ver la hoja de ejemplo (PDF)",
    "brig.ev.familias":"familias",
    "brig.ev.con":"Con",
    "brig.ev.recibio":"Recibió",
    "ev.error":"No pudimos cargar las entregas en este momento.",
    "track.fuente.sitio":"Donación hecha por el sitio",
    "track.fuente.libro":"Registro del libro de donaciones",
    "track.ev.vacio":"Todavía no hay entregas publicadas para este destino. Cuando la haya, aparece aquí con su acta firmada.",
    "track.rp.t":"Estamos verificando tu transferencia",
    "track.rp.p":"Recibimos el reporte de la guía {guia}. Contrastamos cada transferencia contra el extracto del banco antes de registrarla como recibida — apenas lo hagamos, tu recibo te llega automáticamente y esta página cambia sola.",
    "track.sc.t":"Esa guía existe, pero su pago no está confirmado",
    "track.sc.p":"Generamos la guía {guia} cuando empezaste el pago, y la pasarela no nos confirmó que se completara. Si crees que sí pagaste, escríbenos con el comprobante a contabilidad@thegiveandgrowproject.org y lo revisamos.",
    "track.ev.t":"Entregas de tu destino",
    "track.ev.p":"Tu aporte se suma al fondo de este destino. Estas son las entregas que ese fondo hizo posibles — no te atribuimos una en particular, porque el dinero se reúne y las jornadas se pagan entre varios aportes.",
    "brig.ey":"Brigada de atención a emergencia",
    "brig.t":"Terremoto del 10 de agosto. La brigada salió el 24 de agosto de 2026.",
    "brig.lead":"Un sismo de magnitud 7,4 con epicentro en el Chocó golpeó el occidente del país. El 24 de agosto de 2026 la brigada salió hacia la zona afectada, para entregar junto a las fundaciones que ya trabajaban en cada territorio. Esta página es el informe de lo que se hizo y de lo que sigue: las actas firmadas de las entregas se publican aquí y en el rastreo cuando estén revisadas.",
    "brig.foto.alt":"Muro colapsado y escombros frente a una casa en El Águila, agosto de 2026",
    "brig.foto.pie":"El Águila, agosto de 2026. Un muro colapsado en una de las zonas que recorrió la brigada.",
    "brig.est.rango":"Del 24 al 27 de agosto de 2026",
    "brig.est.despues":"12,5 toneladas despachadas, según el inventario de carga.",
    /* SIN FECHA PARA LAS ACTAS (decisión de Sebas, 14 oct 2026): brig.lead,
       brig.est.p, brig.sec.nota y calc.brigada.nota dicen «cuando estén revisadas»
       en vez de prometer un día; una fecha publicada es un compromiso que se puede
       incumplir. Las 12,5 t salen del inventario de carga (lo despachado), NO de la
       suma de actas: no escribir «entregadas con acta». */
    "brig.est.p":"En esos días la brigada entregó ayuda humanitaria en Guática, Armenia, Cartago, Ansermanuevo y la vereda Maracaibo, en Argelia. Cuando las actas firmadas estén revisadas, la cifra pasará a ser la suma de las actas, y explicaremos cualquier diferencia. Las actas se publican aquí y en el rastreo cuando estén revisadas.",
    "brig.est.sigue":"Desde entonces seguimos entregando y acompañando. Empezó la reconstrucción de tres viviendas: está en curso y todavía no tiene fechas de terminación. Mira Mi Casa, que nació después del sismo, es hoy un programa permanente.",
    "brig.est.mmc":"Conoce Mira Mi Casa",
    "brig.hechos.cap":"El sismo",
    "brig.h1.k":"Magnitud",
    "brig.h1.v":"7,4",
    "brig.h2.k":"Fecha y hora",
    "brig.h2.v":"10 de agosto de 2026, 7:34 a. m.",
    "brig.h3.k":"Epicentro",
    "brig.h3.v":"San José del Palmar, Chocó",
    "brig.h4.k":"Profundidad",
    "brig.h4.v":"103 km",
    "brig.h5.k":"Fuente",
    "brig.h5.v":"Servicio Geológico Colombiano",
    "brig.h6.k":"Estado",
    "brig.h6.v":"Desastre nacional declarado",
    "brig.hechos.nota":"Las cifras de víctimas y damnificados las publica la UNGRD, la autoridad nacional de gestión del riesgo. No las repetimos aquí: esta página informa lo que hizo la brigada.",
    "brig.mmc.ey":"Qué sigue",
    "brig.mmc.t":"Lo que sigue es Mira Mi Casa. Para que una casa avance hacen falta tres personas distintas.",
    "brig.mmc.p":"La brigada llevó lo que cabe en un camión. Lo que sigue no se carga: es el concepto de un ingeniero sobre una casa concreta, y los materiales para repararla en el orden correcto. Eso pide tres papeles, y cada uno entra por su propia puerta.",
    "brig.mmc1.t":"La familia reporta su casa.",
    "brig.mmc1.d":"Sube fotos desde el teléfono, sin cuenta y sin contraseña. Recibe un número de caso y un enlace privado con el que vuelve a ver en qué va y puede sumar más fotos si le piden.",
    "brig.mmc1.cta":"Revisa tu casa",
    "brig.mmc2.t":"Un ingeniero voluntario da un concepto.",
    "brig.mmc2.d":"Mira esas fotos y da un concepto a distancia: si hay señales para no permanecer en la casa o en una parte de ella, qué precauciones tomar mientras tanto, y con qué materiales y en qué orden conviene repararla. Con matrícula verificada en el registro público del COPNIA. No declara si una casa es habitable: eso le corresponde a la autoridad municipal.",
    "brig.mmc2.cta":"Postularme como ingeniero",
    "brig.mmc3.t":"Alguien apadrina la reparación.",
    "brig.mmc3.d":"Aporta materiales, mano de obra, transporte o dinero para las casas que ya tienen concepto. No se cobra nada en línea y no se compromete una casa concreta: primero queda registrado el ofrecimiento y después se conversa.",
    "brig.mmc3.cta":"Quiero apadrinar",
    "brig.mmc.cierre":"Ninguna de las tres funciona sola: sin fotos no hay concepto, sin concepto no se sabe qué comprar, y sin materiales el concepto se queda en un papel.",
    "brig.plan.ey":"Cómo se armó",
    "brig.plan.t":"Siete personas y cinco lugares.",
    "brig.plan.p":"La recolección se hizo en centros de acopio de empresas y amigos en Envigado. De ahí salió la carga con el equipo, por carretera, desde el 24 de agosto de 2026.",
    "brig.sec.cap":"Dónde se entregó",
    "brig.sec.1":"Guática, Risaralda","brig.sec.2":"Armenia, Quindío","brig.sec.3":"Cartago, Valle del Cauca","brig.sec.4":"Ansermanuevo, Valle del Cauca","brig.sec.5":"Vereda Maracaibo, en Argelia, Valle del Cauca",
    "brig.sec.nota":"Las zonas y los puntos de entrega se acordaron con los Consejos Municipales de Gestión del Riesgo y con las fundaciones de cada territorio. Lo que se entregó en cada lugar, y a cuántas familias, se publica con su acta firmada cuando esté revisada: antes no lo afirmamos.",
    "brig.hub.ey":"Cómo entregamos",
    "brig.hub.t":"No llegamos a repartir por nuestra cuenta.",
    "brig.hub.p":"Entregamos junto a fundaciones que ya trabajaban en cada territorio y conocían a las familias: ellas pusieron el criterio y la relación, nosotros la logística, los insumos y el registro. Es la misma modalidad del HUB SOCIAL con la que operamos todo el año, aplicada a una emergencia.",
    "brig.nec.ey":"Qué se llevó",
    "brig.nec.t":"La lista fue pública.",
    "brig.nec.p":"El inventario tenía más de cien ítems en trece categorías, veinticuatro de ellos críticos. Esto es lo que agrupaban, y por qué.",
    "brig.c1.t":"Agua segura",
    "brig.c1.r":"Sin tapa, el agua se recontamina en horas.",
    "brig.c1.d":"Pastillas potabilizadoras, baldes herméticos, filtros por gravedad y manejo de residuos.",
    "brig.c2.t":"Comida que no necesita cocina",
    "brig.c2.r":"El abre fácil es obligatorio: en emergencia no hay abrelatas.",
    "brig.c2.d":"Enlatados de proteína, granos listos, sales de rehidratación oral y menaje desechable.",
    "brig.c3.t":"Higiene y dignidad",
    "brig.c3.r":"Hay necesidades íntimas que nadie pide en voz alta.",
    "brig.c3.d":"Jabón, papel higiénico, kits completos de higiene menstrual y ropa interior nueva.",
    "brig.c4.t":"Pañales, de bebé y de adulto",
    "brig.c4.r":"Se olvida siempre, y su ausencia humilla.",
    "brig.c4.d":"Primera infancia y adulto mayor: pañales por talla, pañitos y crema antipañalitis.",
    "brig.c5.t":"Dormir sin piso frío",
    "brig.c5.r":"Dormir en el piso de un coliseo es la queja número uno.",
    "brig.c5.d":"Colchonetas aislantes, cobijas de clima de montaña, lonas impermeables y ponchos.",
    "brig.c6.t":"Luz y carga de celular",
    "brig.c6.r":"Hablar con la familia no es lujo: es necesidad humanitaria.",
    "brig.c6.d":"Lámparas solares, linternas, pilas y multitomas que vuelven un enchufe un punto de carga comunitario.",
    "brig.c7.t":"Lo que sostiene a la brigada",
    "brig.c7.r":"La brigada nunca consume lo que es de las familias.",
    "brig.c7.d":"Casco, botas, mascarillas certificadas, carné institucional y las actas de entrega.",
    "brig.dar.ey":"Cómo aportar",
    "brig.dar.t":"En dinero o en especie. Las dos cuentan.",
    "brig.dar.dinero.k":"En dinero · transferencia",
    "brig.dar.dinero.v":"Bancolombia · Ahorros 31000009221",
    "brig.dar.dinero.p":"Si prefieres el banco de siempre, esta es la cuenta: Fundación Give&Grow International, NIT 901.948.930-2. Cuando transfieras, repórtalo en el sitio y te damos tu número de guía al instante — así no queda dependiendo de que alguien vea un correo.",
    "brig.dar.linea.k":"En dinero · en línea",
    "brig.dar.linea.p":"Tarjeta o botón Bancolombia, en dos minutos. Vuelves con un número de guía y con eso puedes seguir tu aporte hasta la foto del acta que firma quien recibe.",
    "brig.dar.linea.btn":"Aportar a la brigada",
    "brig.dar.qr.k":"En dinero · pago directo (QR de la campaña)",
    "brig.dar.qr.v":"checkout.wompi.co/l/c5Ym2E",
    "brig.dar.qr.p":"El QR impreso y este enlace llevan a la misma cuenta y a la misma pasarela. Es más directo, pero no genera número de guía: no podrías seguir tu aporte, y para el certificado tendrías que escribirnos con el comprobante. Si ya estás aquí, el botón de arriba te deja mejor acompañado.",
    "brig.dar.especie.k":"En especie",
    "brig.dar.especie.p":"Escríbenos antes de comprar: te decimos si hace falta y en qué presentación sirve. Con la brigada cerrada, cada ofrecimiento se coordina caso por caso.",
    "brig.dar.cert.t":"Certificado de donación",
    "brig.dar.cert.p":"Somos una entidad sin ánimo de lucro vigente en el Régimen Tributario Especial. Tu donación puede darte derecho a un descuento en renta equivalente al 25% del valor donado (Art. 257 ET), con el límite del Art. 258. Aplica a contribuyentes de renta en Colombia, depende de tu situación tributaria y requiere el certificado de donación, que expedimos firmado por el Representante Legal y la Revisora Fiscal.",
    "of.t":"O déjanos los datos y te escribimos",
    "of.p":"Si prefieres no escribir por WhatsApp. Lo importante es lo mismo: cuéntanos antes de comprar.",
    "of.cat":"¿De qué categoría?",
    "of.cat.agua":"Agua segura",
    "of.cat.alimento":"Comida que no necesita cocina",
    "of.cat.higiene":"Higiene y dignidad",
    "of.cat.panales":"Pañales, de bebé y de adulto",
    "of.cat.descanso":"Dormir sin piso frío",
    "of.cat.energia":"Luz y carga de celular",
    "of.cat.brigada":"Lo que sostiene a la brigada",
    "of.cat.otra":"Otra cosa",
    "of.detalle":"¿Qué exactamente?",
    "of.detalle.ph":"Colchonetas de espuma, atún en lata con abre fácil, pañales talla M…",
    "of.cantidad":"¿Cuánto? (opcional)",
    "of.cantidad.ph":"50 unidades, 3 cajas, un bulto…",
    "of.disponible":"¿Cuándo y cómo lo entregas? (opcional)",
    "of.disponible.ph":"Esta semana, puedo llevarlo al acopio; o necesito que lo recojan.",
    "of.quien":"Aportas como",
    "of.quien.persona":"Persona",
    "of.quien.empresa":"Empresa",
    "of.nombre":"Nombre o razón social",
    "of.email":"Correo",
    "of.tel":"Celular o WhatsApp",
    "of.ciudad":"Ciudad (opcional)",
    "of.datos":"Autorizo el tratamiento de mis datos para coordinar este aporte, conforme a la Política de Privacidad.",
    "of.btn":"Enviar el ofrecimiento",
    "of.sending":"Enviando…",
    "of.ok":"Recibido. Te escribimos para confirmarte qué falta hoy — no compres nada todavía.",
    "of.err":"No pudimos enviarlo. Intenta de nuevo o escríbenos por WhatsApp.",
    "of.err.nombre":"Falta tu nombre.",
    "of.err.email":"Ese correo no parece válido.",
    "of.err.cat":"Elige una categoría.",
    "of.err.detalle":"Cuéntanos qué ofreces.",
    "of.err.datos":"Necesitamos tu autorización para tratar los datos.",
    "brig.no.ey":"Reglas de la brigada",
    "brig.no.t":"Lo que no hacemos.",
    "brig.no1.t":"No entramos sin coordinación.",
    "brig.no1.d":"Nada se desplegó sin el aval del Consejo Municipal de Gestión del Riesgo y de la fundación del territorio.",
    "brig.no2.t":"La brigada no consume lo de las familias.",
    "brig.no2.d":"Su alimentación, alojamiento y equipo se presupuestaron aparte y se reportan aparte.",
    "brig.no3.t":"No prometemos cifras que no tenemos.",
    "brig.no3.d":"No publicamos costos ni equivalencias en pesos sin un soporte verificado.",
    "calc.brigada.unico":"Aporte único: la brigada es una operación puntual, no una membresía.",
    "calc.trm":"1 USD = {v} COP · TRM oficial del {f}",
    "calc.trm.no":"No pudimos consultar la TRM en este momento.",
    "calc.brigada.nota":"La brigada del 24 al 27 de agosto despachó 12,5 toneladas, según el inventario de carga, y seguimos entregando y acompañando. Las actas firmadas se publican en el rastreo cuando estén revisadas.",
    "calc.dest.emergencia":"Sismo del 10 de agosto",
    "brigada.opcion":"Brigada de atención a emergencia · 5 sectores",
    "mmc.donar.opcion":"Mira Mi Casa · reparación de viviendas",
    "mmc.donar.t":"Alguien tiene que poner los materiales",
    "mmc.donar.p":"A la familia no se le cobra nada, ni aquí ni nunca. Lo que cuesta reparar lo pone quien puede: tu aporte va al fondo de reparación de Mira Mi Casa, con guía y acta como cualquier otro.",
    "mmc.donar.btn":"Aportar a las reparaciones",
    "calc.dest.lbl":"¿A dónde va tu aporte?",
    "calc.note.lbl":"Deja un mensaje o dedicatoria (opcional)",
    "calc.note.ph":"Tu mensaje viajará con tu donación y aparecerá en tu recibo.",
    "calc.impact":"Tu impacto",
    "calc.impact.note":"Equivalencia aproximada, según datos de las fundaciones del HUB SOCIAL.",
    "calc.banda.ey":"Tu aporte",
    "calc.p1.t":"Destino",
    "calc.p1.nota":"Elige un programa. A la derecha ves lo que alcanza tu aporte.",
    "calc.ver.aria":"Filtrar destinos por tema",
    "calc.ver":"Ver:",
    "calc.todos":"Todos",
    "calc.cambiar":"Cambiar destino",
    "calc.ir":"Ir al pago",
    "calc.p2.t":"Monto",
    "calc.p2.nota":"Los montos sugeridos se ajustan a lo que elegiste. También puedes escribir el tuyo.",
    "calc.freq.aria":"Frecuencia",
    "calc.cur.aria":"Moneda",
    "calc.freq.et":"Frecuencia",
    "calc.cur.et":"Moneda",
    "calc.gg.nombre":"Proyectos de Give&Grow",
    "calc.camp.unico":"Aporte único: la campaña recibe aportes hasta el {f}.",
    "rep.dest.sonrisas":"Sonrisas al Mar 2 · 80 niños al mar",
    "pry.aportar":"Aportar",
    "pry.m.instagram.t":"Ver el video de la campaña",
    "pry.m.instagram.n":"Se carga desde Instagram cuando lo tocas.",
    "pry.m.instagram.titulo":"Video de {p} en Instagram",
    "pry.m.vaki.t":"Aportar por Vaki",
    "pry.m.vaki.n":"La colecta de la campaña, en Vaki. Se carga cuando la tocas; ese aporte no genera número de guía de Give&Grow.",
    "pry.m.vaki.titulo":"Colecta de {p} en Vaki",
    "pry.banda.alt":"Territorio wayuu en la Alta Guajira, con burros de carga bajo los árboles",
    "brig.cerr.ey":"Aportes cerrados",
    "brig.cerr.t":"La brigada ya no recibe aportes.",
    "brig.cerr.p":"Gracias a quienes aportaron. Lo recibido se sigue entregando y reportando: quien aportó con número de guía ve en el rastreo el acta firmada cuando está revisada. Si quieres ayudar ahora, dona a un programa de la red.",
    "brig.cerr.donar":"Donar a un programa",
    "brig.cerr.btn":"Ver nuestros proyectos",
    "calc.gg.frase":"Fondo general de la red y atención a emergencias.",
    "calc.camp.est":"Campaña en curso · cierra el {f}",
    "pay.correo":"Tu correo",
    "pay.correo.h":"Ahí te llegan el recibo y el certificado. Wompi lo recibe ya escrito.",
    "pay.correo.err":"Escribe tu correo: ahí te llegan el recibo y el certificado.",
    "calc.sug.aria":"Montos sugeridos",
    "calc.p3.t":"Confirmar",
    "calc.p3.nota":"Revisa el resumen antes de pasar al pago.",
    "tema.emergencias":"Emergencias",
    "tema.alimentacion":"Alimentación",
    "tema.educacion":"Educación y arte",
    "tema.agua":"Agua",
    "calc.dest.general":"Donde más se necesite",
    "calc.dest.general.sub":"Give&Grow · toda la red",
    "calc.dest.general.desc":"Fondo general: va a donde la red lo necesite, con la misma trazabilidad.",
    "calc.dest.brigada":"Brigada de atención a emergencia",
    "calc.dest.brigada.desc":"Sismo del 10 de agosto · 5 sectores · se reporta con actas de entrega.",
    "calc.dest.mmc":"Mira Mi Casa",
    "calc.dest.mmc.desc":"Reparación de viviendas afectadas por el sismo.",
    "calc.para.general":"para el fondo general de la red",
    "calc.para.brigada":"para la brigada de atención a emergencia",
    "calc.para.mmc":"para Mira Mi Casa",
    "calc.sincosto":"Este destino no tiene costo por unidad: tu aporte se reporta en pesos, con su evidencia.",
    "calc.mmc.sincosto":"Mira Mi Casa no publica un costo por vivienda: tu aporte se reporta en pesos, con su evidencia.",
    "calc.por":"por {u}",
    "calc.verificado":"costo verificado",
    "calc.falta":"Faltan {f}\u00a0para\u00a01",
    "calc.b.u":"una sola vez",
    "calc.b.m":"cada mes",
    "calc.b.a":"cada año",
    "calc.para":"para {p}",
    "pay.now.campcerrada":"Esa campaña ya no recibe aportes (o solo recibe aportes únicos). Elige otro destino o el fondo general y vuelve a intentarlo.",
    "calc.d.cerrado":"Ese destino ya no recibe aportes: la campaña cerró o el enlace es viejo. Elige otro; si no eliges, tu aporte va al fondo general.",
    "pay.pp.sd":"En un aporte único, PayPal no nos deja pasarle el programa: llegaría sin marcar para «{p}».",
    "pay.pp.sd.dos":"Para que quede marcado tienes dos caminos:",
    "pay.pp.sd.una":"Para que quede marcado, paga con tarjeta:",
    "pay.pp.sd.a1":"Pagar con tarjeta",
    "pay.pp.sd.a2":"Mensual, por PayPal",
    "pay.pp.sd.n":"Si sigues con PayPal en un solo pago, escribe «{p}» en la nota.",
    "pay.pp.rec.m":"Por PayPal, el aporte recurrente es una membresía en dólares con un cobro cada mes. Al continuar la abrimos con el monto de cada mes y el destino ya puestos, y cada cobro queda registrado con ese destino y su número de guía.",
    "calc.tf.pp":", una sola vez, por PayPal y sin programa marcado.",
    "calc.de":"de la {f}",
    "calc.cada":"Cada {u} cuesta {c}.",
    "calc.costo.verif":"Costo verificado por Give&Grow.",
    "calc.costo.rep":"Costo reportado por la fundación.",
    "calc.escribe":"Escribe un monto para ver qué alcanza.",
    "calc.rango":"Con un monto entre $5.000 y $20.000.000 verás aquí qué alcanza.",
    "calc.minimo":"El aporte mínimo en línea es $5.000.",
    "calc.maximo":"Para aportes mayores a $20.000.000, escríbenos y lo coordinamos.",
    "calc.solonum":"Escribe el monto en números, por ejemplo 100.000.",
    "calc.parte":"Tu aporte cubre {p} de 1 {u}; faltan {f}.",
    "calc.menos1":"menos del 1 %",
    "calc.pct":"el {n} %",
    "calc.ajustar":"Ajustar a {m}",
    "calc.completas":"Con {f} más completas {n} {u}.",
    "calc.doce":"En doce meses, a este ritmo: {n} {u}, {t} en total.",
    "calc.grande":"Es una equivalencia con el costo publicado; un aporte de este tamaño se coordina con la fundación.",
    "calc.tf.m":" al mes",
    "calc.tf.a":" al año",
    "calc.tf.u":", una sola vez,",
    "calc.r.costo":"Costo de la unidad",
    "calc.r.desc":"Descuento tributario",
    "calc.r.anual":"En un año",
    "calc.r.nivel":"Nivel de membresía",
    "calc.r.evid":"Evidencia",
    "calc.desc.v":"{v} de descuento posible (25 %); costo neto {n}, si te aplica.",
    "calc.evid":"Acta de entrega y número de guía para rastrear tu aporte.",
    "calc.evid.pp":"PayPal te envía el comprobante a tu correo. Por este camino tu aporte no lleva número de guía nuestro.",
    "calc.evid.brigada":"Actas de entrega por sector y número de guía para rastrear tu aporte.",
    "calc.guia":"El número de guía se asigna al confirmar el pago; con él consultas el acta.",
    "calc.incluye":"Qué incluye",
    "calc.sigue":"Tu destino sigue siendo «{p}».",
    "calc.vertodos":"Ver todos los destinos",
    "red.ver.aria":"Filtrar fundaciones por tema",
    "red.pie":"Las cifras de población y los costos por unidad los reporta cada fundación; «verificado» indica que Give&Grow revisó el soporte del costo. Las fotografías se publican con autorización de la fundación que las aporta.",
    "red.todas":"Todas",
    "red.dnd":"Dónde",
    "red.con":"Con quién",
    "red.ficha":"Ver ficha",
    "red.llevar":"Te lleva a la calculadora.",
    "red.aporta.t":"Aporta y recibe.",
    "red.aporta.p":"No publica costo por unidad: en la red aporta recursos y también recibe para sus programas.",
    "red.sincosto":"Todavía no publica el costo de una unidad de su trabajo.",
    "red.programas":"Programas: ",
    "red.foto":"Foto: {f}, publicada con su autorización.",
    "red.vacio":"No hay fundaciones en ese tema.",
    "red.vermas":"Ver las {n} unidades",
    "red.verificado":"verificado por Give&Grow",
    "origen.imgalt":"El fundador con la comunidad de niños y niñas en una jornada en La Guajira",
    "origen.tl.ey":"El recorrido",
    "origen.tl.t":"De caminar el territorio a fundar una red.",
    "origen.ms1.t":"Años en terreno",
    "origen.ms1.p":"Casi cuatro años de trabajo de campo en La Guajira, la Sierra Nevada y las comunas de Medellín, donde la confianza se gana caminando.",
    "origen.ms2.t":"Abril 2025 · Nace Give&Grow",
    "origen.ms2.p":"La experiencia se formaliza: se constituye como Entidad Sin Ánimo de Lucro en Medellín.",
    "origen.ms3.t":"19 mayo 2025 · Registro en Cámara",
    "origen.ms3.p":"Constituida por documento privado el 11 de abril de 2025, queda inscrita ante la Cámara de Comercio de Medellín el 19 de mayo. La calificación en el Régimen Tributario Especial la otorga la DIAN. 2025 es el año de constitución, sin operación: la Fundación empieza a operar en 2026.",
    "origen.ms4.t":"2026 · Primeras aliadas y la brigada",
    "origen.ms4.p":"Entran al HUB SOCIAL las primeras fundaciones aliadas, cada una con verificación y convenio, y la brigada sale el 24 de agosto tras el sismo.",
    "origen.ms5.t":"Diciembre de 2026 · Las entregas de fin de año",
    "origen.ms5.p":"Entregamos 513 regalos en el Amazonas, junto con Fundación Ancla Colombia, Entropika y",
    "origen.ms5.p2":"El 14 de diciembre, 80 niñas y niños fueron al mar con la Fundación Niños del Futuro y Positive Potential.",
    "origen.cta.btn":"Ver el HUB SOCIAL",
    "fund.proc.ey":"El proceso",
    "fund.proc.t":"De la aplicación a la vinculación.",
    "fund.s1.t":"Aplicas",
    "fund.s1.p":"Completas el formulario con la información de tu fundación. Toma 10–15 minutos.",
    "fund.s2.t":"Revisamos",
    "fund.s2.p":"Estudiamos la información que enviaste para saber si encajamos. Tu trabajo en campo lo verificamos después, en la visita del paso 3.",
    "fund.s3.t":"Visita de contexto",
    "fund.s3.p":"Nos conocemos en territorio para verificar tu trabajo y entender tu operación y tus necesidades reales.",
    "fund.s4.t":"Convenio de cooperación",
    "fund.s4.p":"Formalizamos la alianza con un convenio claro y gratuito, que se firma electrónicamente. Si la fundación está registrada, te pedimos sus documentos básicos —certificado de existencia, RUT, estatutos y cédula del representante legal—. Si es un proyecto social sin registro, hay una versión propia: cédula de quien responde, una descripción del proyecto, el aval de un tercero y evidencia del trabajo. En las dos, unas declaraciones de datos, origen de fondos y conflictos de interés.",
    "fund.s5.t":"Vinculación al HUB SOCIAL",
    "fund.s5.p":"Tu fundación entra a la red y puede empezar a recibir donaciones, herramientas y acompañamiento. Su perfil se publica cuando lo autorizas. A cambio, cada entrega se documenta con su acta y cada semestre nos mandas un informe.",
    "fund.free.t":"Sin costo. Sin intermediarios opacos.",
    "fund.free.p":"Vincularte al HUB SOCIAL no tiene costo. Solo te pedimos una cosa a cambio: trazabilidad, que cada apoyo llegue documentado a quien lo necesita.",
    "ndf.chip.sector":"Niñez y adolescencia",
    "ndf.chip.loc":"Medellín · Manrique, La Honda",
    "ndf.chip.since":"Desde 2020",
    "ndf.desc":"Brinda bienestar y educación a niños y jóvenes de las comunidades más vulnerables de Medellín. Proyecto en proceso de constitución.",
    "ndf.prog1":"Chefs del Futuro · ~100 niños/día",
    "ndf.prog2":"Borboletas · 30 niños · 3×/sem",
    "ndf.web":"ninosdelfuturo.com →",
    "ndf.ig":"@ninosdelfuturo →",
    "ndf.logo.alt":"Logo de Fundación Niños del Futuro",
    "ficha.gal.t":"Galería",
    "ficha.gal.empty":"Galería en preparación: publicaremos fotografías reales del trabajo en campo, con autorización expresa de la fundación.",
    "ficha.gal.open":"Ampliar fotografía",
    "ficha.gal.close":"Cerrar",
    "ficha.gal.prev":"Fotografía anterior",
    "ficha.gal.next":"Fotografía siguiente",
    "ficha.share":"Compartir ficha",
    "ficha.share.copied":"Enlace copiado",
    /* Social Fest 2026 (#socialfest): la página del QR. */
    "sf.ey":"Estuvimos en Social Fest 2026 · Ruta N, Medellín",
    "sf.res.ey":"Social Fest 2026 · Resultados del taller",
    "sf.res.t":"Si no quedó documentado, no ocurrió. Este es el registro.",
    "sf.res.lead":"Lo que respondieron las personas que vinieron al taller «Si no quedó documentado, no ocurrió», el 14 de octubre de 2026 en Ruta N.",
    "sf.res.de":"de 14",
    "sf.res.1":"personas asistieron: 13 de fundaciones de base y 1 de la Secretaría de Participación Ciudadana de Medellín.",
    "sf.res.2":"dijeron no saber cómo medir, documentar o comunicar su impacto.",
    "sf.res.3":"se ven capaces de fortalecer a otras organizaciones en áreas distintas a la medición.",
    "sf.res.4":"pidieron saber más de la red, el HUB SOCIAL.",
    "sf.res.metodo":"Método: conteo a mano durante el taller. Es lo que reportaron los asistentes, no una evaluación externa.",
    "sf.res.cierre":"Las hojas 2 y 3 quedaron como tarea para trabajar con cada equipo. Las tres siguen en esta página, para descargar.",
    "sf.res.btn":"Ir a las hojas del taller",
    "sf.t":"Una alianza, muchas realidades.",
    "sf.lead":"Somos Give&Grow, una fundación de Medellín que une a empresas, personas y fundaciones de base para que cada apoyo llegue a quien lo necesita y quede documentado.",
    "sf.p.emp.k":"Soy empresa",
    "sf.p.emp.d":"Un piloto de Impact Journey con tu equipo, ida y vuelta, sin cuota de participación.",
    "sf.p.red.k":"Soy fundación o profesional",
    "sf.p.red.d":"Suma tu fundación al HUB SOCIAL o dona horas de tu oficio.",
    "sf.emp.ey":"Para empresas · Impact Journey",
    "sf.emp.t":"Voluntariado en doble vía.",
    "sf.emp.lead":"Te proponemos un piloto con tu equipo, con la ida y la vuelta. Ya hicimos jornadas con donantes individuales; con un equipo de empresa sería de las primeras. No hay cuota de participación; la logística (transporte, refrigerios) la acordamos juntos.",
    "sf.ida.k":"La ida",
    "sf.ida.t":"Tu equipo va a una fundación del HUB SOCIAL",
    "sf.ida.p":"Trabaja junto a su comunidad, en su territorio, en una jornada que la fundación define con nosotros.",
    "sf.vuelta.k":"La vuelta · el corazón",
    "sf.vuelta.t":"Esa comunidad viene a tu empresa",
    "sf.vuelta.p":"Los niños, niñas, jóvenes y familias de la fundación ven cómo se trabaja ahí: qué hace cada área, qué estudió cada persona y qué camino lleva a cada cargo.",
    "sf.pone.t":"Qué pone tu empresa",
    "sf.pone.1":"El tiempo de tu equipo, para la ida.",
    "sf.pone.2":"Las puertas abiertas, para la vuelta: personas de distintas áreas dispuestas a contar su camino.",
    "sf.pone.3":"La logística —transporte, refrigerios—, que acordamos juntos.",
    "sf.f.t":"Déjanos tus datos y te escribimos",
    "sf.f.razon":"Empresa",
    "sf.f.nombre":"Tu nombre",
    "sf.f.cargo":"Tu cargo (opcional)",
    "sf.f.correo":"Correo",
    "sf.f.tel":"Celular o WhatsApp",
    "sf.f.int":"¿Qué les interesa? (opcional)",
    "sf.f.int.journey":"Impact Journey (piloto)",
    "sf.f.int.alianza":"Alianza",
    "sf.f.int.donacion":"Donación",
    "sf.datos":"Autorizo el tratamiento de estos datos para que Give&Grow me contacte sobre Impact Journey, conforme a la Ley 1581 de 2012 y a su Política de Privacidad.",
    "sf.f.submit":"Enviar mis datos",
    "sf.f.legal":"Enviar esto no te compromete a nada: es el comienzo de una conversación.",
    "sf.f.sending":"Enviando…",
    "sf.f.ok":"Listo. Te llegó un correo con lo que sigue.",
    "sf.f.ok.sincorreo":"Listo, recibimos tus datos. El correo con lo que sigue te llega en las próximas horas.",
    "sf.err.razon":"Nos falta el nombre de la empresa.",
    "sf.err.nombre":"Nos falta tu nombre.",
    "sf.err.email":"Revisa el correo: parece que tiene algo raro.",
    "sf.err.datos":"Para enviar, marca la autorización de datos.",
    "sf.err.send":"No pudimos enviar tus datos. Inténtalo de nuevo en un momento.",
    "sf.red.ey":"Para fundaciones y profesionales",
    "sf.red.t":"La evidencia no se construye sola.",
    "sf.hoy.k":"Hoy · 2:00 p. m.",
    "sf.hoy.t":"Taller «Si no quedó documentado, no ocurrió» · Sala múltiple 3, segundo piso, Ruta N. Sin inscripción.",
    "sf.hoy2.k":"¿Estuviste en el taller?",
    "sf.hoy2.t":"Aquí están las tres hojas para descargar.",
    "sf.red.lead":"Si estuviste en el taller «Si no quedó documentado, no ocurrió», aquí están las tres hojas y las dos formas de seguir.",
    "sf.asis.t":"Registra tu asistencia al taller",
    "sf.asis.lead":"Es la misma lista que circula en papel: si ya la firmaste, no hace falta.",
    "sf.asis.nombre":"Nombre y apellido",
    "sf.asis.org":"Organización (o «a título personal»)",
    "sf.asis.puerta":"Vengo como",
    "sf.asis.p.f":"Fundación u organización social",
    "sf.asis.p.e":"Empresa",
    "sf.asis.p.p":"Profesional o voluntario",
    "sf.asis.p.d":"Donante o financiador",
    "sf.asis.p.o":"Otro",
    "sf.asis.correo":"Correo (opcional)",
    "sf.asis.tel":"WhatsApp (opcional)",
    "sf.asis.para":"Si dejas correo o WhatsApp, ¿para qué?",
    "sf.asis.hojas":"Quiero las hojas del taller",
    "sf.asis.red":"Quiero saber de la red",
    "sf.asis.aut":"Autorizo registrar mi asistencia a este taller y soy mayor de 18 años.",
    "sf.asis.legal":"Tu correo o WhatsApp se usa solo para lo que marcaste, conforme a la Ley 1581 de 2012 y a la Política de Privacidad de Fundación Give&Grow International (NIT 901.948.930-2). Si no marcas ninguna casilla, no lo guardamos. A la organización del evento solo le reportamos cuántas personas vinieron. Para que borremos tus datos: privacidad@thegiveandgrowproject.org.",
    "sf.asis.btn":"Registrar mi asistencia",
    "sf.asis.ok":"Listo: quedó registrada tu asistencia. Las hojas del taller están aquí abajo.",
    "sf.asis.err.nombre":"Escribe tu nombre.",
    "sf.asis.err.para":"Marca para qué nos dejas tu correo o WhatsApp, o déjalos en blanco.",
    "sf.asis.err.aut":"Marca la autorización para registrar tu asistencia.",
    "sf.pq.t":"Lo que suelen preguntar las empresas",
    "sf.pq.costo.q":"¿Cuánto nos cuesta?",
    "sf.pq.costo.a":"No hay cuota de participación ni comisión. Su empresa pone el tiempo del equipo, las puertas abiertas para la vuelta y la logística que acordemos —normalmente transporte y refrigerios—. Todo se acuerda por escrito antes: no hay costos sorpresa.",
    "sf.pq.seguro.q":"¿Es seguro para nuestro equipo?",
    "sf.pq.seguro.a":"La ida ocurre donde la fundación trabaja todos los días, en el momento que ella define. Antes hay una sesión de preparación obligatoria —contexto, protocolo, qué esperar— y el transporte y el recorrido se acuerdan por escrito. Si la fundación dice que no es el momento, se aplaza. La cobertura de su gente (ARL o póliza) la confirma su área de seguridad y salud en el trabajo.",
    "sf.pq.menores.q":"¿Cómo se cuida a los menores de edad?",
    "sf.pq.menores.a":"Nadie del equipo está a solas con un menor: todo ocurre a la vista del equipo de la fundación. No hay fotos ni video de menores sin la autorización escrita de su acudiente y de la fundación, y en la vuelta los menores van siempre con la fundación. Cada voluntario pasa dos verificaciones: la nuestra y la de la fundación.",
    "sf.pq.reporte.q":"¿Qué reporte recibimos?",
    "sf.pq.reporte.a":"Un reporte de la jornada con evidencia: quiénes participaron, horas efectivas, qué se hizo y qué quedó, con acta. Lo observado va agregado y anónimo. Incluye un mapeo de referencia a ODS y GRI para su informe de sostenibilidad; no certificamos ESG ni auditamos su reporte, y no publicamos retorno social (SROI). Cada voluntario recibe certificado de sus horas.",
    "sf.pq.tributario.q":"¿Hay beneficio tributario?",
    "sf.pq.tributario.a":"Las horas de voluntariado no son deducibles. Si además su empresa dona a la Fundación, recibe certificado de donación firmado por el Representante Legal y la Revisora Fiscal, y puede dar derecho a descontar en renta el 25 % de lo donado (art. 257 del Estatuto Tributario, con el límite del art. 258). Depende de su situación: que lo confirme su contador. Donar no es condición para el piloto.",
    "sf.pq.directo.q":"¿Por qué no hacerlo directo con una fundación?",
    "sf.pq.directo.a":"Pueden, y es válido. Lo que ponemos nosotros es lo que a una fundación pequeña más le cuesta: diseñar la experiencia en las dos vías, preparar a su equipo, el protocolo de cuidado, la coordinación y el reporte con evidencia. La fundación lo recibe sin costo, y el crédito del trabajo sigue siendo suyo.",
    "sf.pq.piloto.q":"¿Ya lo han hecho con empresas?",
    "sf.pq.piloto.a":"Es un piloto, y lo decimos: hemos hecho jornadas con donantes y voluntarios individuales; con un equipo de empresa, ustedes estarían entre los primeros. Por eso lo diseñamos juntos, y lo que no funcione también queda por escrito.",
    "sf.hojas.t":"Las hojas del taller",
    "sf.hojas.1.n":"Hoja 1",
    "sf.hojas.1.t":"Mapa de Rastro y escalera de la evidencia",
    "sf.hojas.1.m":"PDF · 2 páginas",
    "sf.hojas.2.n":"Hoja 2",
    "sf.hojas.2.t":"Las tres actas y el checklist de consentimiento",
    "sf.hojas.2.m":"PDF · 2 páginas",
    "sf.hojas.3.n":"Hoja 3",
    "sf.hojas.3.t":"Test del Auditor",
    "sf.hojas.3.m":"PDF · 1 página",
    "sf.hojas.nota":"Úsalas, cópialas y adáptalas en tu organización. El checklist de consentimiento es operativo, no un formato jurídico: antes de adoptarlo, que lo revise un abogado.",
    "sf.red.seguir":"Las dos formas de seguir",
    "sf.red.f.tag":"Fundaciones",
    "sf.red.f.t":"Tu fundación en el HUB SOCIAL",
    "sf.red.f.p":"Aplicar es gratis y es solo texto. Después vienen la revisión, una visita de contexto y, si encajamos, el convenio de cooperación.",
    "sf.red.f.btn":"Aplicar al HUB SOCIAL",
    "sf.red.p.tag":"Profesionales",
    "sf.red.p.t":"Tus horas profesionales",
    "sf.red.p.p":"Derecho, contabilidad, diseño, desarrollo, comunicación o formación: tu oficio, desde la sede, sostiene la red que hace posible todo lo demás.",
    "sf.red.p.btn":"Ofrecer mis horas",
    "sf.p.inv.k":"Soy financiador o inversionista",
    "sf.p.inv.d":"Revisa quiénes somos, cómo nos gobernamos y hasta dónde podemos afirmar.",
    "sf.inv.ey":"Para financiadores e inversionistas",
    "sf.inv.t":"Antes de decidir, revísenos.",
    "sf.inv.lead":"Somos una fundación joven y lo decimos. Esto es lo que se puede comprobar hoy, con documentos.",
    "sf.inv.tr.tag":"Transparencia",
    "sf.inv.tr.t":"Identidad legal y finanzas",
    "sf.inv.tr.p":"NIT, matrícula, régimen tributario, Revisora Fiscal, estados financieros firmados e informe de gestión.",
    "sf.inv.tr.btn":"Ver transparencia",
    "sf.inv.es.tag":"Estándares",
    "sf.inv.es.t":"Marco de actuación",
    "sf.inv.es.p":"Los nueve compromisos de la Norma Humanitaria Esencial, con lo que opera, lo parcial y lo que aún construimos.",
    "sf.inv.es.btn":"Ver estándares",
    "sf.inv.me.tag":"Medición",
    "sf.inv.me.t":"Hasta dónde podemos afirmar",
    "sf.inv.me.p":"Contribución, no atribución: cómo medimos, qué publicamos y qué todavía no podemos probar.",
    "sf.inv.me.btn":"Ver medición",
    "sf.inv.docs":"¿Financias desde el exterior? Recibimos aportes en dólares por PayPal, a nombre de la Fundación, y reportamos en inglés. ¿Necesitas el RUT, el certificado de existencia u otro documento para tu debida diligencia? Escríbenos a",
    "sf.inv.docs2":"y te lo enviamos.",
    "toc.ey":"Teoría de cambio",
    "toc.t":"Cómo esperamos que ocurra el cambio.",
    "toc.lead":"Esta es la lógica que ordena nuestro trabajo: qué hacemos, qué produce, qué buscamos que cambie y con qué indicadores lo vamos a comprobar. Cada indicador dice si ya se mide o todavía no.",
    "toc.meta":"Versión de octubre de 2026 · contribución, no atribución",
    "toc.si.k":"Si",
    "toc.si.v":"verificamos fundaciones de base, canalizamos los aportes con número de guía y compartimos la infraestructura de evidencia,",
    "toc.ent.k":"Entonces",
    "toc.ent.v":"la ayuda llega completa y se puede demostrar,",
    "toc.por.k":"Porque",
    "toc.por.v":"el costo fijo de la credibilidad se divide en red.",
    "toc.prob.ey":"El problema",
    "toc.prob.t":"La ayuda se pierde, o no se puede demostrar.",
    "toc.prob.p":"Las fundaciones de base hacen el trabajo, pero no tienen la infraestructura que exigen los donantes —actas, consentimiento, medición, reporte—, y los donantes no tienen cómo saber qué llegó. Give&Grow nace de esa brecha: una tonelada de alimento recaudada, y casi la mitad perdida porque la fundación no tenía cómo almacenarla ni repartirla.",
    "toc.prob.link":"Cómo empezó",
    "toc.prob.h1":"Quién",
    "toc.prob.h2":"Qué le falta hoy",
    "toc.prob.r1a":"Fundaciones de base del HUB SOCIAL",
    "toc.prob.r1b":"Infraestructura de evidencia y recursos estables. La credibilidad les cuesta lo mismo para 20 personas que para 2.000.",
    "toc.prob.r2a":"Las comunidades que ellas atienden",
    "toc.prob.r2b":"Que la ayuda llegue completa, a tiempo y con dignidad.",
    "toc.prob.r3a":"Donantes y empresas",
    "toc.prob.r3b":"Saber a dónde fue su aporte y poder reportarlo en ODS, GRI o ESG.",
    "toc.prob.r4a":"Familias afectadas por emergencias",
    "toc.prob.r4b":"Respuesta rápida y, después, un camino para reparar su casa.",
    "toc.cad.ey":"La cadena",
    "toc.cad.t":"De lo que hacemos a lo que buscamos.",
    "toc.cad.p":"Cinco actividades, cinco productos, cuatro resultados y un impacto. Las actividades y los productos dependen de nosotros; los resultados y el impacto son contribución compartida con las fundaciones aliadas, que hacen el trabajo en territorio.",
    "toc.cad.ctl":"Depende de nosotros",
    "toc.cad.con":"Contribución compartida",
    "toc.cad.c1":"Actividades",
    "toc.cad.c2":"Productos",
    "toc.cad.c3":"Resultados",
    "toc.cad.c4":"Impacto",
    "toc.cad.a1":"Verificar y vincular fundaciones al HUB SOCIAL",
    "toc.cad.a2":"Canalizar donaciones con número de guía",
    "toc.cad.a3":"Operar jornadas e Impact Journey",
    "toc.cad.a4":"Responder a emergencias y operar Mira Mi Casa",
    "toc.cad.a5":"Compartir actas, consentimiento y reporte",
    "toc.cad.p1":"Fundaciones con convenio firmado",
    "toc.cad.p2":"Unidades entregadas con acta firmada",
    "toc.cad.p3":"Horas de voluntariado y capacidad transferida",
    "toc.cad.p4":"Familias atendidas y casas con concepto técnico",
    "toc.cad.p5":"Aportes con rastreo completo publicado",
    "toc.cad.r1":"Las fundaciones suben en la escalera de la evidencia",
    "toc.cad.r2":"Menos pérdida: la ayuda llega completa y a tiempo",
    "toc.cad.r3":"Donantes y empresas repiten y reportan",
    "toc.cad.r4":"Las familias reparan su casa con orden y seguridad",
    "toc.cad.imp":"Comunidades vulnerables con más bienestar, y confianza en el acto de dar.",
    "toc.sup.t":"Los supuestos",
    "toc.sup.p":"La cadena se sostiene si se cumplen cuatro condiciones. Si una falla —por ejemplo, que las fundaciones no documenten—, se rompe entre productos y resultados, y eso es lo primero que miden los indicadores.",
    "toc.sup.1":"Las fundaciones aceptan documentar.",
    "toc.sup.2":"Los donantes valoran la trazabilidad por encima del costo.",
    "toc.sup.3":"Hay voluntarios profesionales: ingenieros, abogados, contadores.",
    "toc.sup.4":"El contexto de seguridad permite llegar.",
    "toc.ind.ey":"Los indicadores",
    "toc.ind.t":"Cuatro líneas, doce indicadores.",
    "toc.ind.p":"Ocho son de producto: dependen de nosotros y se pueden verificar. Cuatro son de resultado y se leen como contribución. Cada uno nombra su fuente, y ninguno publica cifra todavía: un número sale con su fecha de corte y su fuente, o no sale.",
    "toc.est.on":"Ya se mide",
    "toc.est.on.d":"La fuente existe y registra el dato.",
    "toc.est.wip":"En parte",
    "toc.est.wip.d":"Hay un registro provisional; falta el definitivo.",
    "toc.est.no":"Todavía no",
    "toc.est.no.d":"Falta la fuente, o el tiempo para medirlo.",
    "toc.k.prod":"Producto",
    "toc.k.res":"Resultado",
    "toc.k.fuente":"Fuente:",
    "toc.f.m":"Mensual",
    "toc.f.t":"Trimestral",
    "toc.f.s":"Semestral",
    "toc.f.a":"Anual",
    "toc.f.e":"Por emergencia",
    "toc.l1.k":"L1 · HUB SOCIAL",
    "toc.l1.r":"Las fundaciones aliadas suben al menos un peldaño en la escalera de la evidencia en 12 meses.",
    "toc.l1.q":"En territorio: cada fundación, con apoyo de Give&Grow.",
    "toc.l2.k":"L2 · Donaciones trazables",
    "toc.l2.r":"Cada aporte llega a su destino con acta firmada, y quien dona lo puede rastrear.",
    "toc.l2.q":"En territorio: la fundación entrega; Give&Grow registra y publica.",
    "toc.l3.k":"L3 · Impact Journey y voluntariado",
    "toc.l3.r":"Empresas y profesionales aportan capacidad que la red no puede pagar sola.",
    "toc.l3.q":"En territorio: los voluntarios, con la fundación anfitriona.",
    "toc.l4.k":"L4 · Emergencias y Mira Mi Casa",
    "toc.l4.r":"Las familias afectadas reciben ayuda rápida y reparan su casa con un concepto técnico, en orden.",
    "toc.l4.q":"En territorio: brigadas, ingenieros voluntarios y aliados.",
    "toc.l5.k":"Todas las líneas · rendición de cuentas",
    "toc.i1.n":"Fundaciones con convenio de cooperación firmado y vigente",
    "toc.i1.f":"convenios archivados",
    "toc.i2.n":"Fundaciones aliadas que suben al menos un peldaño en la escalera de la evidencia",
    "toc.i2.f":"autoevaluación verificada por Give&Grow",
    "toc.i2.x":"Sin línea base: hacen falta dos autoevaluaciones de cada fundación para poder comparar.",
    "toc.i3.n":"Unidades entregadas con acta firmada: platos, kits, mercados",
    "toc.i3.f":"actas de entrega",
    "toc.i3.x":"Se cuentan por tipo de unidad: nunca se suman unidades distintas.",
    "toc.i4.n":"Aportes con rastreo completo publicado, del aporte al acta",
    "toc.i4.f":"ImpactOS",
    "toc.i5.n":"Días promedio entre el aporte y el acta publicada",
    "toc.i5.f":"ImpactOS",
    "toc.i5.x":"Sin línea base: se calcula cuando haya aportes con acta publicada.",
    "toc.i6.n":"Donantes que vuelven a aportar dentro de los 12 meses siguientes",
    "toc.i6.f":"ImpactOS",
    "toc.i6.x":"Necesita que pasen 12 meses desde el primer aporte: no habrá datos antes de 2027.",
    "toc.i7.n":"Horas de voluntariado efectivas, con registro de jornada",
    "toc.i7.f":"registro de jornada",
    "toc.i8.n":"Empresas con al menos una jornada de Impact Journey",
    "toc.i8.f":"registro de jornada",
    "toc.i9.n":"Toneladas de ayuda humanitaria entregadas con acta",
    "toc.i9.f":"actas de entrega e inventario de carga",
    "toc.i9.x":"Mientras las actas están en revisión, lo despachado se publica como estimado según el inventario de carga, nunca como «entregado con acta».",
    "toc.i10.n":"Casas con concepto técnico emitido en Mira Mi Casa",
    "toc.i10.f":"triaje de Mira Mi Casa",
    "toc.i11.n":"Viviendas en reconstrucción y terminadas",
    "toc.i11.f":"acta de entrega de obra",
    "toc.i11.x":"Dos cifras separadas: en curso y terminadas.",
    "toc.i12.n":"Quejas y retroalimentación respondidas a tiempo",
    "toc.i12.f":"mecanismo de quejas",
    "toc.i12.x":"El canal de quejas funciona desde el 26 de octubre de 2026 y registra cuándo llega y cuándo se responde cada solicitud. El primer dato será el del cuarto trimestre de 2026.",
    "toc.mira.ey":"Lo que la cadena no cuenta todavía",
    "toc.mira.t":"El cambio en las personas.",
    "toc.mira.p1":"Los doce indicadores cuentan lo que se entrega y lo que cambia en la red. Lo que cambia en una persona —qué cree que es capaz de hacer, si se percibe como actor o como receptor, qué metas aparecen que antes no estaban— lo observa la metodología MIRA, con un registro antes y después del proceso.",
    "toc.mira.p2":"Es observación pedagógica, no valoración clínica: no tenemos psicólogo en el equipo. No emitimos diagnósticos ni resultados individuales, y cuando quien participa es menor de edad, se necesita la autorización de su acudiente y todo reporte va agregado y anónimo.",
    "toc.mira.p3":"Tampoco publicamos ninguna razón de retorno social (SROI): no es un cálculo, es un estudio, y todavía no lo tenemos.",
    "toc.mira.l1":"Los tres peldaños de la medición",
    "toc.mira.l2":"La metodología MIRA",
    "toc.rev.ey":"Quién lo revisa",
    "toc.rev.t":"Cómo se lee, y quién decide.",
    "toc.rev.1k":"Fecha de corte y fuente",
    "toc.rev.1v":"Ninguna cifra sin papel: cada número dice hasta cuándo cuenta y qué acta, registro o inventario lo produjo.",
    "toc.rev.2k":"Junta de Asesores",
    "toc.rev.2v":"Recibirá el informe trimestral de estos indicadores para emitir su concepto previo y sus recomendaciones. Asesora: no aprueba ni dirige.",
    "toc.rev.3k":"Quién decide",
    "toc.rev.3v":"El máximo órgano de dirección que definen los estatutos (hoy, el fundador), con Representante Legal y Revisora Fiscal. La Fundación no tiene junta directiva.",
    "toc.rev.link":"Gobernanza y documentos públicos",
    "med.link.toc":"La teoría de cambio y sus doce indicadores",
    "transp.ext.toc":"Qué hacemos, qué buscamos que cambie y con qué indicadores lo comprobamos: cuáles ya se miden y cuáles todavía no.",
    /* Regalos de diciembre (#regalos, migración 0048) */
    "rg.idioma":"Idioma de esta página",
    "rg.ey":"Navidad 2026",
    "rg.h1":"Leticia ya tiene sus regalos. Ahora, La Guajira.",
    "rg.lead":"Entregamos 513 regalos en el Amazonas. Ahora vamos por las niñas y los niños wayuu de Uribia, en La Guajira, que todavía no tienen regalo de Navidad. Aporta lo que puedas y sigue tu aporte con el enlace que te llega al correo.",
    "rg.seg.h":"El recorrido de tus regalos",
    "rg.pronto.t":"Muy pronto.",
    "rg.pronto.p":"Estamos recogiendo, con la autorización escrita de cada acudiente, los deseos de los niños de las tres zonas. Cuando las listas estén revisadas, aquí vas a poder escoger a quién regalar.",
    "rg.como.h":"Cómo funciona",
    "rg.como.1.t":"Escoge",
    "rg.como.1.p":"Filtra por zona, edad o tipo de regalo y agrega a tu lista los que quieras regalar.",
    "rg.como.2.t":"Paga",
    "rg.como.2.p":"En pesos, con Wompi, y te emitimos el certificado de donación. En dólares, a través de nuestra fundación aliada en Estados Unidos, que te emite el suyo.",
    "rg.como.3.t":"Síguelo",
    "rg.como.3.p":"Te escribimos cuando tu regalo queda financiado, cuando sale hacia su zona y cuando se entrega, con el número del acta.",
    "rg.lista.h":"Escoge a quién regalar",
    "rg.cerro.t":"La campaña terminó.",
    "rg.cerrada":"Gracias a quienes regalaron. Lo que reunimos para La Guajira va a los regalos de las niñas y los niños wayuu de Uribia. Sigue tu regalo con el enlace que te llegó al correo. Las fichas de los niños, con su nombre y su foto, ya no están en esta página, como lo prometimos a sus familias.",
    "rg.sigue.p":"Si quieres seguir ayudando, hay programas que reciben aportes hoy.",
    "rg.sigue.a":"Donar a un programa",
    "rg.fallo":"No pudimos cargar los datos de la campaña. Intenta de nuevo en unos minutos. Si buscas tu pedido y no tienes el enlace del correo, escríbenos a",
    "rg.luces.t":"Una luz por cada niño",
    "rg.luces.p":"Cada punto es una niña o un niño de la lista. Se enciende cuando su regalo queda financiado y brilla cuando se entrega.",
    "rg.luz.esp":"Esperando su regalo",
    "rg.luz.fin":"Regalo financiado",
    "rg.luz.ent":"Entregado",
    "rg.para":"Para",
    "rg.deseo":"“{d}”",
    "rg.carta.l":"Tu carta para los niños (opcional)",
    "rg.carta.ayuda":"Va impresa con cada regalo de este pedido. El equipo lee cada carta y cada video antes de entregarlos: no incluyas teléfonos, direcciones ni redes sociales.",
    "rg.carta.txt":"Tu mensaje",
    "rg.carta.firma":"Cómo firmas",
    "rg.carta.firma.ph":"Por ejemplo: Familia Pérez, de Medellín",
    "rg.video.t":"Un video para ellos (opcional)",
    "rg.video.grabar":"Grabar ahora",
    "rg.video.subir":"Subir un video",
    "rg.video.quitar":"Quitar el video",
    "rg.video.ayuda":"De 30 segundos a 1 minuto, hasta 90 MB. Lo mostramos a los niños en la entrega; nunca se publica.",
    "rg.f.noticias":"Quiero recibir por correo lo que hicimos con los regalos, el agradecimiento, las próximas actividades en las que puedo participar y cómo seguir apoyando a la fundación.",
    "rg.video.subiendo":"Subiendo tu video… {p} %",
    "rg.video.fallo":"No pudimos subir el video. Tus regalos siguen apartados: puedes subirlo después desde el enlace de seguimiento que te llega al correo.",
    "rg.video.tipo":"Ese archivo no es un video que podamos recibir. Usa MP4, MOV o WebM.",
    "rg.video.pesado":"El video pesa más de 90 MB. Grábalo en 1080p en vez de 4K, o recórtalo.",
    "rg.video.ilegible":"No pudimos leer la duración de ese video. Prueba con otro archivo.",
    "rg.video.dur":"Ese video dura {s} segundos. Tiene que durar entre 30 segundos y 1 minuto.",
    "rg.video.listo":"Video listo: {s} segundos, {mb} MB. Se sube al confirmar.",
    "rg.video.cambiar":"Cambiar el video",
    "rg.video.borrar":"Quitar el video que subí",
    "rg.carta.seg":"Tu carta y tu video",
    "rg.carta.e.pendiente":"El equipo la está revisando",
    "rg.carta.e.aprobado":"Aprobada: va con tus regalos",
    "rg.carta.e.rechazado":"No la pudimos aprobar así",
    "rg.carta.convideo":"Con un video de {s} segundos.",
    "rg.carta.aun":"Todavía puedes escribirles una carta o grabarles un video.",
    "rg.carta.no":"Este pedido no tiene carta.",
    "rg.carta.guardar":"Guardar mi carta",
    "rg.enviando.carta":"Guardando…",
    "rg.mas":"Ver más",
    "rg.privnota":"Para proteger a los niños solo publicamos su nombre de pila, su edad, su zona y el regalo que pidieron, y su foto únicamente si su acudiente lo autorizó por escrito. Nunca publicamos apellidos, direcciones ni datos de contacto, y no hay contacto directo entre donantes y niños.",
    "rg.pagar.h":"Tu lista de regalos",
    "rg.total":"Total",
    "rg.via.l":"¿Cómo quieres pagar?",
    "rg.via.cop":"En pesos colombianos, con Wompi",
    "rg.via.usd":"En dólares, a través de nuestra fundación aliada en Estados Unidos",
    "rg.rapido.btn":"Regalar ahora, en un minuto",
    "rg.rapido.sub":"Sin escoger ni llenar formularios largos: escogemos por ti a quien lleva más tiempo esperando.",
    "rg.rapido.h":"Tu regalo en tres pasos",
    "rg.rapido.p1":"1. ¿A cuántos niños quieres regalar?",
    "rg.rapido.p2":"2. Tus datos, para enviarte el recibo y contarte cuando llegue",
    "rg.rapido.p3":"3. Paga",
    "rg.rapido.n1":"1 niño",
    "rg.rapido.nn":"{n} niños",
    "rg.rapido.quien":"Le regalarás a quienes llevan más tiempo esperando:",
    "rg.rapido.pocos":"Por ahora solo quedan {n} esperando.",
    "rg.rapido.pagar":"Pagar {total}",
    "rg.rapido.como.cop":"Pagas con tarjeta o con el Botón Bancolombia, en Wompi, la pasarela segura de Bancolombia.",
    "rg.rapido.como.paypal":"Pagas en PayPal, con tu cuenta o con tarjeta.",
    "rg.rapido.como.usd":"Pagas en dólares a través de {a}, nuestra fundación aliada en Estados Unidos.",
    "rg.rapido.carta":"Después podrás escribirles una carta desde el enlace que te llega al correo.",
    "rg.rapido.otras":"Prefiero escoger yo o pagar de otra forma",
    "rg.rapido.cambio":"Alguien acaba de escoger a uno de ellos. Te propusimos a otro niño: revisa y vuelve a pagar.",
    "rg.bolsa.t":"¿No te alcanza para un regalo completo?",
    "rg.bolsa.p":"Aporta lo que puedas a la bolsa común. Cuando la bolsa alcanza el valor de un regalo, lo asignamos a un niño que sigue esperando y te contamos a quién llegó tu aporte.",
    "rg.bolsa.btn":"Aportar a la bolsa común",
    "rg.bolsa.h":"Tu aporte a la bolsa común",
    "rg.bolsa.ayuda":"No aparta a ningún niño: se suma a la bolsa hasta completar un regalo, y te escribimos a quién llegó.",
    "rg.bolsa.monto":"¿Cuánto quieres aportar?",
    "rg.bolsa.min":"Desde {min}.",
    "rg.bolsa.volver":"Mejor escojo a un niño",
    "rg.e.bolsa":"Escribe un monto igual o mayor al mínimo.",
    "rg.bolsa.banco.t":"Gracias por tu aporte a la bolsa común.",
    "rg.bolsa.banco.p":"Transfiere {cop} a esta cuenta y escribe {ref} en el concepto. Te enviamos estos mismos datos a tu correo. Tu aporte entra a la bolsa cuando confirmamos la transferencia contra el extracto del banco.",
    "rg.bolsa.seg":"Tu aporte a la bolsa común ya llegó a estos niños:",
    "rg.bolsa.uso":"{m} de tu aporte fueron para este regalo.",
    "rg.foco.entregado":"{n} ya recibió su regalo en Leticia. Ahora recogemos para La Guajira.",
    "rg.fondo.espera":"Tu aporte ya es parte de los regalos de Navidad de las niñas y los niños wayuu de Uribia.",
    "rg.fondo.actas":"Estas entregas en La Guajira son posteriores a tu aporte y ya tienen su acta publicada:",
    "rg.ev.familias":"familias","rg.ev.con":"Con","rg.ev.recibio":"Recibió",
    "rg.fondo.pp.ok":"PayPal confirmó tu pago. Gracias: tu aporte ya es parte de los regalos de La Guajira.",
    "rg.fondo.banco.p":"Transfiere {cop} a esta cuenta y escribe {ref} en el concepto. Te enviamos estos mismos datos a tu correo. Tu aporte queda registrado cuando confirmamos la transferencia contra el extracto del banco.",
    "rg.fondo.banco.t":"Gracias por tu aporte para La Guajira.",
    "rg.fondo.ayuda":"Con tu aporte compramos los regalos de Navidad de las niñas y los niños wayuu de Uribia, La Guajira.",
    "rg.fondo.h":"Tu aporte para La Guajira",
    "rg.vitrina.p":"Algunas de las niñas y los niños de Leticia que pidieron su regalo en esta página. Ya lo recibieron: gracias a quienes regalaron.",
    "rg.vitrina.h":"Ya recibieron su regalo.",
    "rg.ent.v4":"Video de la entrega: niñas y niños con bombas rojas y verdes",
    "rg.ent.v3":"Video de la entrega: el árbol y la decoración de Navidad",
    "rg.ent.v2":"Video de la entrega: la foto de grupo con todos los regalos",
    "rg.ent.v1":"Video de la entrega: niñas y niños juegan con bombas",
    "rg.ent.alt4":"Decenas de niñas y niños muestran sus regalos en un salón decorado para la Navidad",
    "rg.ent.alt3":"Una niña abraza su morral nuevo junto al equipo de Entropika",
    "rg.ent.alt2":"Una joven sostiene a una bebé con su muñeca y su carta de Navidad",
    "rg.ent.alt1":"Niñas, niños y sus familias levantan los balones y las muñecas que recibieron, al atardecer en el Amazonas",
    "rg.ent.p":"Entregamos 513 regalos en el Amazonas, en Leticia y en San Antonio de los Lagos, junto con Fundación Ancla Colombia, Entropika y Positive Potential. Esta es una previa de lo que vivimos.",
    "rg.ent.h":"Así fue la entrega.",
    "rg.ent.ey":"Leticia, Amazonas",
    "rg.gua.nota":"Cada {v} es un regalo y enciende una luz en el árbol de Uribia. Puedes aportar más o menos, desde {min}.",
    "rg.gua.otro.p":"más o menos",
    "rg.gua.otro":"Otro monto",
    "rg.gua.nn":"{n} regalos",
    "rg.gua.n1":"1 regalo",
    "rg.gua.llena":"El árbol de Uribia está completo. ¡Gracias!",
    "rg.gua.faltan":"Faltan {n} regalos para completar el árbol de Uribia.",
    "rg.gua.falta1":"Falta 1 regalo para completar el árbol de Uribia.",
    "rg.gua.montos":"Cuánto quieres aportar",
    "rg.gua.p":"En Uribia hay niñas y niños wayuu que todavía no tienen regalo de Navidad. Con lo que aportes compramos sus regalos y se los llevamos.",
    "rg.gua.h":"Regalos para niñas y niños wayuu de Uribia.",
    "rg.gua.ey":"Ahora, La Guajira",
    "rg.gua.alt":"Una niña wayuu sonríe durante una entrega de Give&Grow en la Alta Guajira",
    "rg.zona.entregada":"Entregado el {f}",
    "rg.via.banco":"Directamente al banco de Give&Grow, desde Colombia o desde el exterior",
    "rg.via.paypal":"Moneda internacional, con PayPal (se cobra en dólares)",
    "rg.via.n.banco":"Te mostramos los datos de la cuenta y tu número de pedido, que va en el concepto. Apartamos tus regalos 72 horas y confirmamos cada transferencia contra el extracto del banco antes de darlos por financiados.",
    "rg.via.n.paypal":"Pagas en PayPal con tu cuenta o con tarjeta, en dólares: PayPal o tu banco convierten desde coronas, euros o la moneda que uses. El pago lleva tu número de pedido y se confirma solo.",
    "rg.banco.t":"Tus regalos quedaron apartados por 72 horas.",
    "rg.banco.p":"Transfiere {cop} a esta cuenta y escribe {ref} en el concepto. Te enviamos estos mismos datos a tu correo. Los regalos quedan financiados cuando confirmamos tu transferencia contra el extracto del banco.",
    "rg.banco.ext":"Desde fuera de Colombia: usa el código SWIFT. Tu banco convierte el dinero a pesos y puede cobrar sus propios costos.",
    "rg.banco.ref":"Como referencia, el pedido vale {usd}.",
    "rg.banco.banco":"Banco",
    "rg.banco.cuenta":"Cuenta de ahorros",
    "rg.banco.titular":"Titular",
    "rg.banco.concepto":"Concepto",
    "rg.banco.valor":"Valor",
    "rg.banco.dirb":"Dirección del banco",
    "rg.banco.dirt":"Dirección del titular",
    "rg.banco.copiar":"Copiar",
    "rg.banco.copiado":"Copiado",
    "rg.banco.comp":"¿Ya transferiste? Sube el comprobante (opcional)",
    "rg.banco.comp.ayuda":"Imagen o PDF, hasta 5 MB. Nos ayuda a encontrar tu transferencia más rápido.",
    "rg.banco.comp.ok":"Recibimos tu comprobante. Gracias.",
    "rg.banco.comp.mal":"No pudimos subir el comprobante. Revisa que sea una imagen o un PDF de menos de 5 MB.",
    "rg.pp.capturando":"Confirmando tu pago con PayPal…",
    "rg.pp.ok":"PayPal confirmó tu pago. Tus regalos quedaron financiados.",
    "rg.pp.cancelado":"Cancelaste en PayPal y no se hizo ningún cobro. Tus regalos se liberan en menos de una hora; si quieres, vuelve a escogerlos y paga por el camino que prefieras.",
    "rg.pp.mal":"PayPal todavía no confirma el pago. Si ya pagaste, en unos minutos se refleja aquí solo.",
    "rg.e.paypal":"PayPal no respondió. Tus regalos no quedaron apartados: inténtalo de nuevo en un momento.",
    "rg.seg.canal":"Cómo pagas",
    "rg.seg.c.banco":"Transferencia al banco",
    "rg.seg.c.paypal":"PayPal",
    "rg.f.nombre":"Tu nombre",
    "rg.f.email":"Tu correo",
    "rg.f.tel":"Tu teléfono (opcional)",
    "rg.f.cert":"Quiero el certificado de donación (Colombia, Art. 257 del Estatuto Tributario)",
    "rg.f.doctipo":"Tipo de documento",
    "rg.f.docnum":"Número de documento",
    "rg.f.ciudad":"Ciudad",
    "rg.f.priv":"Acepto que Give&Grow use mis datos para este pedido, según la",
    "rg.f.priv.link":"Política de Privacidad",
    "rg.reasigna":"Si cuando llega tu pago otra persona ya pagó alguno de los regalos que escogiste, tu aporte va a otra niña u otro niño de la misma zona, con el mismo tipo de regalo si lo hay y sin pasar del valor que pagaste, y te avisamos por correo. Si en esa zona ya no queda ninguno, una persona del equipo decide a quién se asigna y te escribimos.",
    "rg.f.enviar":"Ir a pagar",
    "rg.barra.ir":"Continuar",
    "rg.anio":"{n} año",
    "rg.anios":"{n} años",
    "rg.todas":"Todas",
    "rg.todos":"Todos",
    "rg.edad.r":"{r} años",
    "rg.genero.nina":"Niñas",
    "rg.genero.nino":"Niños",
    "rg.f.zona":"Zona",
    "rg.f.tipo":"Tipo de regalo",
    "rg.f.edad":"Edad",
    "rg.f.genero":"Para",
    "rg.f.estado":"Mostrar",
    "rg.f.disp":"Los que esperan regalo",
    "rg.f.todos":"Todos",
    "rg.zona.prep":"Lista en preparación",
    "rg.zona.aria":"{f} de {m} regalos financiados",
    "rg.zona.fin":"{n} financiados",
    "rg.zona.ent":"{n} entregados",
    "rg.zona.fecha":"Entrega prevista: {f}",
    "rg.inc.pagar":"Ir a pagar",
    "rg.inc.cop.p":"El pago en pesos se abre en una pestaña nueva, en la pasarela segura de Wompi. Tus regalos quedan apartados mientras pagas.",
    "rg.inc.cop.t":"Tu pedido está listo.",
    "rg.zona.especie":"de ellos, {n} en especie",
    "rg.plazo.n":"Quedan {n} días para regalar: hasta el {f}.",
    "rg.plazo.1":"Queda un día para regalar: hasta el {f}.",
    "rg.plazo.0":"Hoy es el último día para regalar.",
    "rg.zona.faltan":"Faltan {n} luces",
    "rg.zona.falta1":"Falta 1 luz",
    "rg.zona.llena":"Todas las luces encendidas",
    "rg.zona.gracias":"Gracias a quienes regalaron",
    "rg.comp.btn":"Compartir",
    "rg.comp.aria":"Compartir el regalo de {n}",
    "rg.comp.txt":"{q} en {z} pidió para esta Navidad “{d}”. Se lo puedes regalar aquí:",
    "rg.comp.nina":"Una niña de {e}",
    "rg.comp.nino":"Un niño de {e}",
    "rg.comp.otro":"Una niña o un niño de {e}",
    "rg.comp.camp":"Mil regalos para niñas y niños de Uribia, Medellín y Leticia. Escoge a quién regalar:",
    "rg.comp.campana":"Compartir la campaña",
    "rg.foco.tomado":"Ese regalo ya tiene quien lo regale. Estos niños de {z} siguen esperando.",
    "rg.espera.btn":"Regala a quien más lleva esperando",
    "rg.espera.ayuda":"Escogemos por ti, dentro de los filtros que pusiste, a quien lleva más tiempo en la lista.",
    "rg.espera.ok":"Agregamos a {n}, {e}, de {z}, a tu lista.",
    "rg.espera.nadie":"Con estos filtros ya no queda nadie esperando. Prueba con otra zona o con todas.",
    "rg.alianza.h":"Una alianza entre",
    "rg.reglas.h":"Si algo cambia, te avisamos",
    "rg.reglas.1.t":"Si otra persona pagó primero el mismo regalo",
    "rg.reglas.1.p":"Tu aporte va a otra niña u otro niño de la misma zona, con el mismo tipo de regalo si lo hay y sin pasar del valor que pagaste.",
    "rg.reglas.2.t":"Si una niña o un niño ya no puede recibirlo",
    "rg.reglas.2.p":"Si se mudó o cambió de comunidad, su regalo va a otra niña u otro niño de la misma zona que siga esperando.",
    "rg.reglas.3.t":"Si el regalo cuesta menos de lo que pagaste",
    "rg.reglas.3.p":"La diferencia se queda en la misma zona, para completar otros regalos o su transporte, y aparece en el informe de cierre de la campaña.",
    "rg.reglas.4.t":"Si en la zona ya no queda nadie esperando",
    "rg.reglas.4.p":"Una persona del equipo decide a qué niña o niño de la campaña se asigna tu aporte.",
    "rg.reglas.pie":"En cada caso te escribimos al correo que dejaste.",
    "rg.cuenta":"{n} de {t} niños",
    "rg.cargando":"Cargando…",
    "rg.ninguno":"Ningún niño coincide con esos filtros.",
    "rg.foto.alt":"Foto de {n}",
    "rg.foto.ver":"Ver en grande la foto de {n}",
    "rg.foto.cerrar":"Cerrar",
    "rg.foto.ant":"Foto anterior",
    "rg.foto.sig":"Foto siguiente",
    "rg.btn.add":"Regalar",
    "rg.btn.en":"En tu lista",
    "rg.btn.quitar":"Quitar",
    "rg.est.cerrada":"Campaña cerrada",
    "rg.est.apartado":"Alguien lo está pagando",
    "rg.est.financiado":"Ya tiene quien lo regale",
    "rg.est.comprado":"Comprado",
    "rg.est.despachado":"En camino",
    "rg.est.entregado":"Entregado",
    "rg.talla":"Talla {t}",
    "rg.barra.1":"{n} regalo · {total}",
    "rg.barra.n":"{n} regalos · {total}",
    "rg.cert.usd":"En dólares, {a} —organización 501(c)(3) de Estados Unidos— recibe tu donación; el recibo para tus impuestos se lo pides directamente a ella.",
    "rg.enviando":"Apartando tus regalos…",
    "rg.e.vacio":"Todavía no has escogido ningún regalo.",
    "rg.e.nombre":"Escribe tu nombre.",
    "rg.e.email":"Revisa tu correo: ahí te llega el seguimiento.",
    "rg.e.cert":"Para el certificado hacen falta el número de documento y la ciudad.",
    "rg.e.priv":"Para continuar, acepta el uso de tus datos para este pedido.",
    "rg.e.nodisp":"{n} de los regalos que escogiste ya los tomó otra persona y los quitamos de tu lista. Revísala y vuelve a intentarlo.",
    "rg.e.cerrada":"La campaña no está recibiendo donaciones en este momento.",
    "rg.e.muchos":"Puedes escoger hasta 20 regalos por pedido.",
    "rg.e.monto":"El total está fuera de lo que admite la pasarela de pago. Quita o agrega regalos.",
    "rg.e.intentos":"Has iniciado varios pedidos seguidos. Espera unos minutos y vuelve a intentarlo.",
    "rg.e.usd":"El pago en dólares todavía no está disponible.",
    "rg.e.pasarela":"La pasarela de pago no está disponible en este momento.",
    "rg.e.red":"No pudimos conectar. Revisa tu conexión e intenta de nuevo.",
    "rg.usd.ok.t":"Tus regalos quedaron apartados por 72 horas.",
    "rg.usd.ok.p":"Completa tu donación de {usd} en la página de {a} con el mismo correo que nos diste: así la asociamos a tus regalos. Tu número de pedido es {ref}; también te lo enviamos por correo.",
    "rg.usd.ir":"Donar con {a}",
    "rg.usd.pagar":"Pagar {usd} ahora",
    "rg.usd.ok.casa":"Tu pedido es {ref}. El formulario de pago ya trae el monto de {usd} y tu número de pedido; usa el mismo correo que nos diste.",
    "rg.seg.ir":"Ver el recorrido",
    "rg.seg.no":"No encontramos ese pedido. Revisa el enlace de tu correo.",
    "rg.seg.pedido":"Pedido",
    "rg.seg.estado":"Estado",
    "rg.seg.guia":"Guía del aporte",
    "rg.seg.aliada":"Recibe el pago",
    "rg.seg.acta":"acta {a}",
    "rg.seg.sust":"El regalo que escogiste ya no estaba disponible cuando llegó tu pago. Tu aporte fue para este niño de la misma zona.",
    "rg.seg.sincupo":"Este regalo ya no estaba disponible cuando llegó tu pago, y no quedaba otro niño libre en la zona. Te vamos a escribir para acordar a dónde va tu aporte.",
    "rg.seg.sindatos":"Ya no mostramos sus datos",
    "rg.pe.pendiente":"Esperando el pago",
    "rg.pe.pagado":"Pagado",
    "rg.pe.fallido":"El pago no pasó",
    "rg.pe.vencido":"La reserva venció",
    "rg.pe.anulado":"Anulado",
    "rg.paso.financiado":"Financiado",
    "rg.paso.comprado":"Comprado",
    "rg.paso.despachado":"En camino",
    "rg.paso.entregado":"Entregado",
    "gracias.regalos":"Seguir mis regalos",
    "gracias.regalos.destino":"Regalos de diciembre",
    "foot.regalos":"Regalos de diciembre",
    "apu.ey":"Apadrinamiento",
    "apu.h1":"Apadrina, cada mes, un impacto que se puede comprobar.",
    "apu.lead":"Escoge una unidad concreta de una fundación del HUB —un niño en un programa, un filtro de agua para una familia, una beca de baile o de fútbol— y sostenla con un aporte mensual. El costo de cada unidad lo verificamos con los soportes de la fundación, y cada mes la fundación reporta lo que entregó.",
    "apu.como.h":"Cómo funciona",
    "apu.como.1.t":"Escoges una unidad",
    "apu.como.1.p":"Cada unidad dice qué es, cuánto cuesta al mes, qué cubre y cómo se va a evidenciar que se entregó.",
    "apu.como.2.t":"La sostienes cada mes",
    "apu.como.2.p":"Con un aporte mensual que puedes cancelar cuando quieras. El aporte abre muy pronto; mientras tanto, te avisamos.",
    "apu.como.3.t":"Ves lo que se entregó",
    "apu.como.3.p":"Cada mes la fundación reporta lo entregado con su evidencia, el equipo de Give&Grow lo revisa y te llega el resumen.",
    "apu.cat.h":"Lo que puedes apadrinar",
    "apu.calc.l":"¿Cuánto quieres aportar al mes?",
    "apu.calc.ayuda":"Escribe un monto en pesos y te mostramos para cuántas unidades alcanza.",
    "apu.cargando":"Cargando las unidades…",
    "apu.vacio":"Las fundaciones del HUB están cargando sus unidades y el equipo está verificando sus costos. Déjanos tu correo abajo y te avisamos cuando estén.",
    "apu.mientras":"Mientras abre, puedes hacer un aporte mensual al programa que elijas.",
    "apu.mientras.a":"Ir a Donar",
    "apu.error":"No pudimos cargar las unidades. Revisa tu conexión e intenta de nuevo.",
    "apu.nota":"Evidencia, no promesas: solo publicamos unidades cuyo costo verificamos con soportes de la fundación. Si una fundación cambia una unidad, sale de aquí hasta que la revisemos otra vez.",
    "apu.mes":"al mes",
    "apu.de":"de {f}",
    "apu.cupo":"Cupo",
    "apu.ident":"Niño identificado",
    "apu.cupos":"{n} cupos",
    "apu.incluye":"Qué cubre",
    "apu.evid":"Cómo se evidencia cada mes",
    "apu.btn":"Quiero apadrinar",
    "apu.ods":"Aporta a los ODS",
    "apu.ver":"Último reporte verificado · {m}: {n} entregadas",
    "apu.ver.no":"Todavía sin reporte verificado: la unidad es nueva.",
    "apu.calc.n1":"Alcanza para 1 al mes",
    "apu.calc.nn":"Alcanza para {n} al mes",
    "apu.calc.no":"No alcanza para una completa",
    "apu.mod.h":"Cupo o niño identificado",
    "apu.mod.cupo.t":"Cupo",
    "apu.mod.cupo.p":"Sostienes un lugar en el programa y recibes los avances del grupo. Es la forma más común y no expone a ningún niño.",
    "apu.mod.id.t":"Niño identificado",
    "apu.mod.id.p":"Solo en los programas que lo ofrecen y con la autorización escrita de su acudiente: conoces su nombre de pila y su avance. Nunca hay contacto directo entre el padrino y el niño.",
    "apu.int.h":"El aporte mensual abre muy pronto",
    "apu.int.p":"Déjanos tu correo y te escribimos cuando puedas empezar. Solo para eso: no te mandamos nada más.",
    "apu.f.nombre":"Tu nombre",
    "apu.f.email":"Tu correo",
    "apu.f.unidad":"Qué quieres apadrinar",
    "apu.f.unidad.cual":"Todavía no sé",
    "apu.f.cant":"Cuántas",
    "apu.f.priv":"Acepto que Give&Grow use mis datos para avisarme cuando abra el aporte mensual, según la",
    "apu.f.priv.link":"Política de Privacidad",
    "apu.f.enviar":"Avísame",
    "apu.enviando":"Enviando…",
    "apu.ok":"Listo. Te escribimos cuando abra el aporte mensual.",
    "apu.e.nombre":"Escribe tu nombre.",
    "apu.e.email":"Revisa tu correo: parece incompleto.",
    "apu.e.priv":"Para continuar, acepta el uso de tus datos para este aviso.",
    "apu.e.red":"No pudimos conectar. Revisa tu conexión e intenta de nuevo.",
    "apu.e.muchos":"Hoy ya recibimos muchos avisos desde esta conexión. Inténtalo mañana.",
    "apu.fund.h":"¿Eres una fundación del HUB?",
    "apu.fund.p":"Propón desde tu portal las unidades que la gente puede apadrinar: qué son, cuánto cuestan al mes con su soporte y cómo vas a mostrar cada mes lo entregado.",
    "apu.fund.btn":"Ir al portal de fundaciones →",
    "foot.apadrinamiento":"Apadrinamiento",
    "odsr.ey":"La red y los ODS",
    "odsr.t":"Los Objetivos de Desarrollo Sostenible que trabaja la red",
    "odsr.p":"Cada fundación del HUB declara a qué ODS aporta su trabajo, y cada unidad que se puede apadrinar dice los suyos. Es lo que ellas declaran, no una medición: lo que sí medimos, con su fuente, está en la teoría de cambio.",
    "odsr.nota":"Aparecen los ODS que cada fundación ya marcó en su portal. La lista crece cuando las demás marcan los suyos. Solo se muestran fundaciones ya vinculadas al HUB.",
    "odsr.link":"Ver la teoría de cambio y sus indicadores →",
    "odsr.vacio":"Las fundaciones de la red están marcando sus ODS. Pronto los verás aquí.",
    "odsr.f1":"1 fundación",
    "odsr.fn":"{n} fundaciones",
    "odsr.u1":"1 unidad para apadrinar",
    "odsr.un":"{n} unidades para apadrinar"
  }
};

var lang = "es";
/* El sueco solo existe para la página de regalos (3 nov 2026): lo que no está
   en sv.json —el menú, el pie— sale en inglés, no en español. */
/* FRANCÉS (27 nov 2026): igual que el sueco, solo para regalos, y cobra en euros. */
function soloRegalos(l){ return l === "sv" || l === "fr"; }
function t(k){ return (I18N[lang] && I18N[lang][k]) || (soloRegalos(lang) && I18N.en && I18N.en[k]) || (I18N.es[k]) || k; }

var currentRoute = "inicio";
var ROUTE_META = {
  inicio:{t:{es:"Give&Grow International — Dar para crecer, crecer para dar más",en:"Give&Grow International — Give to grow, grow to give more"},d:{es:"Conectamos generosidad con necesidad en Colombia, con trazabilidad completa. Fundación sin ánimo de lucro en Medellín.",en:"We connect generosity with need in Colombia, with full traceability. A nonprofit foundation based in Medellín."}},
  e404:{t:{es:"Página no encontrada · Give&Grow International",en:"Page not found · Give&Grow International"},d:{es:"El enlace que seguiste no lleva a ningún lugar de nuestro ecosistema.",en:"The link you followed doesn't lead anywhere in our ecosystem."}},
  origen:{t:{es:"Nuestro origen · Give&Grow International",en:"Our origin · Give&Grow International"},d:{es:"Cómo nació Give&Grow: del trabajo de campo en La Guajira, la Sierra Nevada y las comunas de Medellín a una fundación con propósito.",en:"How Give&Grow began: from field work in La Guajira, the Sierra Nevada and Medellín's comunas to a foundation with purpose."}},
  hub:{t:{es:"HUB SOCIAL · Give&Grow International",en:"Social Hub · Give&Grow International"},d:{es:"El centro operativo donde se encuentran alianzas, donaciones e impacto. En Medellín.",en:"The operations center where alliances, donations and impact meet. In Medellín."}},
  empresas:{t:{es:"Empresas y RSE · Give&Grow International",en:"Companies & CSR · Give&Grow International"},d:{es:"Convierte la responsabilidad social de tu empresa en impacto medible y trazable, con beneficios tributarios.",en:"Turn your company's social responsibility into measurable, traceable impact, with tax benefits."}},
  fundaciones:{t:{es:"Para fundaciones · Give&Grow International",en:"For foundations · Give&Grow International"},d:{es:"Suma tu fundación al HUB SOCIAL: recibe herramientas y donaciones de forma gratuita, transparente y trazable.",en:"Bring your foundation to the Social Hub: receive tools and donations for free, transparently and traceably."}},
  gratitud:{t:{es:"Programa de Gratitud · Give&Grow International",en:"Gratitude Program · Give&Grow International"},d:{es:"Beneficios y reconocimientos para quienes hacen posible el impacto: donantes, aliados y empresas.",en:"Benefits and recognition for those who make impact possible: donors, allies and companies."}},
  impacto:{t:{es:"Impacto y evidencia · Give&Grow International",en:"Impact & evidence · Give&Grow International"},d:{es:"Evidencia real del trabajo en terreno: fotografías, trazabilidad y resultados de las comunidades que acompañamos.",en:"Real evidence from the field: photos, traceability and results from the communities we support."}},
  impactos:{t:{es:"ImpactOS · Give&Grow International",en:"ImpactOS · Give&Grow International"},d:{es:"Qué es ImpactOS, la plataforma del ecosistema Give&Grow, y qué módulo está operando hoy: el HUB SOCIAL.",en:"What ImpactOS is, the platform behind the Give&Grow ecosystem, and which module runs today: the HUB SOCIAL."}},
  brigada:{t:{es:"Brigada de atención a emergencia · Give&Grow International",en:"Emergency response brigade · Give&Grow International"},d:{es:"Terremoto del 10 de agosto de 2026. La brigada de Give&Grow salió el 24 de agosto y entregó en Guática, Armenia, Cartago, Ansermanuevo y la vereda Maracaibo (Argelia). El informe de lo que se hizo.",en:"The 10 August 2026 earthquake. Give&Grow's brigade set out on 24 August and delivered in Guática, Armenia, Cartago, Ansermanuevo and the village of Maracaibo (Argelia). The report of what was done."}},
  reportar:{t:{es:"Reportar una transferencia · Give&Grow International",en:"Report a transfer · Give&Grow International"},d:{es:"¿Ya transferiste a la cuenta de la Fundación? Repórtalo y recibe tu número de guía para seguir tu aporte.",en:"Already transferred to the Foundation's account? Report it and get your tracking number to follow your gift."}},
  donar:{t:{es:"Donar · Give&Grow International",en:"Donate · Give&Grow International"},d:{es:"Elige el destino, calcula tu beneficio tributario y sigue tu aporte con su número de guía.",en:"Choose the destination, estimate your tax benefit and follow your gift with its tracking number."}},
  medicion:{t:{es:"Cómo medimos · Give&Grow International",en:"How we measure · Give&Grow International"},d:{es:"Contribución y no atribución, los tres peldaños de la medición, cómo publicamos un número y el reporte de jornada para la empresa aliada.",en:"Contribution rather than attribution, the three rungs of measurement, how we publish a figure, and the journey report for partner companies."}},
  "teoria-de-cambio":{t:{es:"Teoría de cambio · Give&Grow International",en:"Theory of change · Give&Grow International"},d:{es:"La teoría de cambio de Give&Grow: qué hacemos, qué buscamos que cambie, los supuestos y los doce indicadores con los que lo comprobamos, cada uno con su estado real.",en:"Give&Grow's theory of change: what we do, what we aim to change, the assumptions and the twelve indicators we use to check it, each with its real status."}},
  quejas:{t:{es:"Quejas y sugerencias · Give&Grow International",en:"Feedback and complaints · Give&Grow International"},d:{es:"Cuéntale a Give&Grow una queja, una sugerencia o una felicitación, sin identificarte si prefieres, y consulta en qué va con tu código. Con una ruta confidencial aparte para conductas inapropiadas, abuso o corrupción.",en:"Send Give&Grow a complaint, a suggestion or a compliment, anonymously if you prefer, and check its status with your code. With a separate confidential route for misconduct, abuse or corruption."}},
  estandares:{t:{es:"Marco de actuación · Give&Grow International",en:"How we work · Give&Grow International"},d:{es:"Bajo qué normas trabaja Give&Grow: la Norma Humanitaria Esencial compromiso por compromiso, el límite legal de la Ley 1523, la protección de datos y lo que deliberadamente no afirmamos.",en:"The standards Give&Grow works to: the Core Humanitarian Standard commitment by commitment, the legal limit set by Colombia's Law 1523, data protection, and what we deliberately do not claim."}},
  transparencia:{t:{es:"Transparencia · Give&Grow International",en:"Transparency · Give&Grow International"},d:{es:"Registro oficial, gobernanza, estados financieros y documentos públicos de Fundación Give&Grow International.",en:"Official registration, governance, financial statements and public documents of Give&Grow International."}},
  contacto:{t:{es:"Contacto · Give&Grow International",en:"Contact · Give&Grow International"},d:{es:"Escríbenos para donar, aliar tu empresa o sumar tu fundación al HUB SOCIAL. Medellín, Colombia.",en:"Reach out to donate, partner your company or join your foundation to the Social Hub. Medellín, Colombia."}},
  membresias:{t:{es:"Membresías · Give&Grow International",en:"Memberships · Give&Grow International"},d:{es:"Hazte miembro de Give&Grow: dona de forma recurrente, de Semilla a Bosque. Cada nivel dice qué está disponible hoy y qué está en preparación.",en:"Become a Give&Grow member: give monthly, from Seed to Forest. Each tier says what is available today and what is in preparation."}},
  voluntariado:{t:{es:"Voluntariado e Impact Journey · Give&Grow International",en:"Volunteering & Impact Journey · Give&Grow International"},d:{es:"Cinco formas de participar, el método MIRA en doble vía y cómo cuidamos a las comunidades. Voluntariado corporativo y pro-bono.",en:"Five ways to take part, the two-way MIRA method, and how we care for communities. Corporate and pro-bono volunteering."}},
  faq:{t:{es:"Preguntas frecuentes · Give&Grow International",en:"FAQ · Give&Grow International"},d:{es:"Respuestas a las preguntas más comunes sobre donaciones, beneficios tributarios, alianzas y el modelo de Give&Grow.",en:"Answers to common questions about donations, tax benefits, partnerships and the Give&Grow model."}},
  casas:{t:{es:"Casas revisadas · Give&Grow International",en:"Homes reviewed · Give&Grow International"},d:{es:"Registro público del triaje estructural: las casas revisadas por ingenieros voluntarios, sin nombres ni direcciones. Evidencia, no promesas.",en:"Public record of the structural triage: homes reviewed by volunteer engineers, with no names or addresses. Evidence, not promises."}},
  caso:{t:{es:"Tu caso · Give&Grow International",en:"Your case · Give&Grow International"},d:{es:"Consulta en qué va tu caso de vivienda y agrega las fotos que te pidieron.",en:"Check where your housing case stands and add the photos you were asked for."}},
  apadrinar:{t:{es:"Apadrinar una casa · Give&Grow International",en:"Sponsor a home · Give&Grow International"},d:{es:"Aporta materiales, mano de obra o transporte para reparar viviendas afectadas por el sismo. Registra lo que puedes dar: no reserva una casa concreta ni declara habitabilidad.",en:"Contribute materials, labour or transport to repair homes hit by the earthquake. Register what you can give: it does not reserve a particular home and does not rule on habitability."}},
  ingenieros:{t:{es:"Ingenieros voluntarios · Give&Grow International",en:"Volunteer engineers · Give&Grow International"},d:{es:"Postúlate al triaje estructural: mira fotos de casas afectadas por el sismo y da un concepto sobre permanencia, precauciones y materiales. Es orientación, no un dictamen de habitabilidad.",en:"Apply to the structural triage: review photos of homes hit by the earthquake and give an opinion on staying, precautions and materials. It is guidance, not a habitability ruling."}},
  proyecto:{t:{es:"Qué es y cómo funciona · Give&Grow International",en:"What it is and how it works · Give&Grow International"},d:{es:"Un ingeniero voluntario con matrícula mira las fotos de tu casa y escribe qué hacer con ella: si hay señales para no permanecer, qué precauciones tomar y con qué reparar. Gratis y a distancia. Las tres formas de participar: reportar tu casa, dar conceptos o apadrinar una reparación.",en:"A licensed volunteer engineer looks at photos of your home and writes what to do with it: whether there are signs you should not stay, what precautions to take and what to repair with. Free and remote. The three ways to take part: report your home, give opinions or sponsor a repair."}},
  vivienda:{t:{es:"Revisa tu casa · Give&Grow International",en:"Check your home · Give&Grow International"},d:{es:"¿Tu casa se afectó por el sismo? Sube fotos y un ingeniero voluntario te da un concepto: si hay señales para no permanecer, qué precauciones tomar y con qué reparar. No reemplaza la evaluación oficial.",en:"Was your home affected by the earthquake? Upload photos and a volunteer engineer gives you an opinion: whether there are signs you should not stay, what precautions to take and what to repair with. It does not replace the official assessment."}},
  privacidad:{t:{es:"Política de Privacidad y Tratamiento de Datos · Give&Grow International",en:"Privacy & Data Protection Policy · Give&Grow International"},d:{es:"Cómo Give&Grow protege y trata tus datos personales, conforme a la Ley 1581 de 2012 y el GDPR. Tus derechos y cómo ejercerlos.",en:"How Give&Grow protects and processes your personal data, under Colombia's Law 1581/2012 and the GDPR. Your rights and how to exercise them."}},
  /* Estas cuatro faltaban y caían al `|| ROUTE_META.inicio`, así que se
     presentaban con el título y la descripción de la portada. No era cosmético:
     `rastrea` es la ruta a la que apunta el correo del recibo de cada donante y
     `gracias` es donde Wompi devuelve a quien acaba de pagar — las dos vistas
     que más se comparten por mensaje. */
  rastrea:{t:{es:"Rastrea tu donación · Give&Grow International",en:"Track your gift · Give&Grow International"},d:{es:"Escribe tu número de guía y sigue tu aporte de principio a fin: estado, destino y el acta de entrega cuando la fundación aliada entrega.",en:"Enter your tracking number and follow your gift from start to finish: status, destination and the delivery record once the partner foundation delivers."}},
  "mi-aporte":{t:{es:"Mi aporte · Give&Grow International",en:"My giving · Give&Grow International"},d:{es:"Lo de quien ya donó, en un solo lugar: rastrea tu donación con su número de guía, recibe el enlace a tu membresía y entérate de cómo se pide el certificado de donación.",en:"Everything for people who have already given, in one place: track your donation with its tracking number, get the link to your membership and find out how to request your donation certificate."}},
  gracias:{t:{es:"Gracias por tu aporte · Give&Grow International",en:"Thank you for your gift · Give&Grow International"},d:{es:"Recibimos tu aporte y lo estamos confirmando. Guarda tu número de guía: con él puedes seguirlo hasta la entrega.",en:"We received your gift and we are confirming it. Keep your tracking number: it lets you follow the gift through to delivery."}},
  aliados:{t:{es:"Alía tu empresa · Give&Grow International",en:"Partner your company · Give&Grow International"},d:{es:"Formulario de alianza empresarial: elige tu modalidad de aporte y súmate al HUB SOCIAL. Sin costo y sin exclusividad.",en:"Corporate partnership form: choose how your company contributes and join the Social Hub. No cost, no exclusivity."}},
  apadrinamiento:{t:{es:"Apadrinamiento · Give&Grow International",en:"Sponsorship · Give&Grow International"},d:{es:"Apadrina cada mes una unidad de impacto verificable de una fundación del HUB: un niño en un programa, un filtro de agua para una familia, una beca de baile o de fútbol.",en:"Sponsor, every month, a verifiable unit of impact from a Hub foundation: a child in a programme, a water filter for a family, a dance or football scholarship."}},
  proyectos:{t:{es:"Nuestros proyectos · Give&Grow International",en:"Our projects · Give&Grow International"},d:{es:"Los proyectos propios de Give&Grow: las campañas en curso, los programas permanentes y lo que ya cerramos, con su evidencia.",en:"Give&Grow's own projects: the campaigns under way, the ongoing programmes and what we have already closed, with its evidence."}},
  regalos:{t:{es:"Regalos de diciembre · Give&Grow International",en:"December Gifts · Give&Grow International",fr:"Cadeaux de décembre · Give&Grow International",sv:"Julklappar i december · Give&Grow International"},d:{es:"La campaña de Navidad 2026 terminó. Mira cuántos regalos se financiaron para niñas y niños de Leticia, Uribia y Medellín, y sigue el tuyo con el enlace que te llegó al correo.",en:"The Christmas 2026 campaign has ended. See how many gifts were funded for girls and boys in Leticia, Uribia and Medellín, and follow yours with the link we emailed you.",fr:"La campagne de Noël 2026 est terminée. Voyez combien de cadeaux ont été financés pour les enfants de Leticia, Uribia et Medellín, et suivez le vôtre grâce au lien reçu par e-mail.",sv:"Julinsamlingen 2026 är avslutad. Se hur många julklappar som har finansierats till barn i Leticia, Uribia och Medellín och följ din med länken i ditt mejl."}},
  socialfest:{t:{es:"Social Fest 2026 · Give&Grow International",en:"Social Fest 2026 · Give&Grow International"},d:{es:"Impact Journey para empresas —voluntariado en doble vía, piloto sin cuota de participación— y el HUB SOCIAL para fundaciones y profesionales. Give&Grow en Social Fest 2026, Ruta N, Medellín.",en:"Impact Journey for companies —two-way volunteering, a pilot with no participation fee— and the HUB SOCIAL for foundations and professionals. Give&Grow at Social Fest 2026, Ruta N, Medellín."}},
  comercio:{t:{es:"Comercio aliado · Give&Grow International",en:"Partner business · Give&Grow International"},d:{es:"Comercios del Programa de Gratitud: qué beneficio ofrecen y a quiénes reconocen por hacer posible el impacto.",en:"Businesses in the Gratitude Program: the benefit they offer and who they recognise for making impact possible."}}
};
/* LAS RUTAS QUE TAMBIÉN TIENEN DIRECCIÓN PROPIA (/donar, /teoria-de-cambio…).
   Espejo de `RUTAS_INDEXABLES` en worker.js, que sirve index.html en ellas con
   su título, su canonical y su hreflang; el check #28 del gate exige que las
   dos listas digan lo mismo. /socialfest también tiene dirección, pero va
   aparte en el Worker por su tarjeta propia. */
var RUTAS_PATH = ["transparencia", "empresas", "donar", "membresias", "voluntariado", "fundaciones", "hub", "teoria-de-cambio", "impacto", "medicion", "estandares", "origen", "regalos", "apadrinamiento", "brigada", "gratitud", "quejas", "faq", "contacto", "impactos", "proyectos"];
function mmcTitulo(){
  document.title = String(document.title).replace(/Give&Grow International/g, "Mira Mi Casa");
}
function setMetaTag(attr,key,val){ var el=document.querySelector("meta["+attr+"='"+key+"']"); if(el) el.setAttribute("content",val); }
var OG_IMG_DEFAULT = "https://www.thegiveandgrowproject.org/img/og.jpg";
function applyRouteMeta(id){
  /* En el subdominio, el sufijo de la pestaña es la marca de aquí. Se hace
     sobre el resultado y no duplicando ROUTE_META: son los mismos textos. */
  if (MARCA_MMC) setTimeout(mmcTitulo, 0);
  if (id.indexOf("fundacion/")===0){
    var pid = id.split("/")[1];
    if (PARTNERS_DATA){
      for (var i=0;i<PARTNERS_DATA.length;i++){
        if (PARTNERS_DATA[i].id===pid){ applyFichaMeta(PARTNERS_DATA[i]); return; }
      }
    }
    return; /* renderFicha la aplica cuando cargan los datos */
  }
  /* LA FICHA DE UN COMERCIO CAIA A LA PORTADA, que es la misma cicatriz que ya
     esta escrita unas lineas mas arriba para las cuatro rutas que faltaban:
     «se presentaban con el titulo y la descripcion de la portada».

     Aqui la causa es distinta y por eso no se vio: la entrada `comercio` SI
     existe en ROUTE_META, pero la ruta real es `comercio/<id>`, asi que la
     busqueda nunca la encuentra y cae al `|| ROUTE_META.inicio`. La entrada era
     inalcanzable. `comercio/` esta contemplada en el enrutado, en el titulo de
     la pagina y en el desplazamiento — en todas menos en los metadatos.

     Medido: abrir #comercio/kore-makeup dejaba el titulo «Give&Grow
     International — Dar para crecer, crecer para dar mas» y la descripcion de
     la portada, en la pagina de un comercio que entro al Programa de Gratitud
     precisamente para tener visibilidad. */
  if (id.indexOf("comercio/")===0){
    var cid = id.split("/")[1];
    if (GRATITUD_DATA){
      var cs = GRATITUD_DATA.comercios || [];
      for (var k=0;k<cs.length;k++){
        if (cs[k].id===cid && cs[k].status==="activa"){ applyComercioMeta(cs[k]); return; }
      }
    }
    return; /* renderComercio la aplica cuando cargan los datos */
  }
  if (id.indexOf("empresa/")===0){
    var eid = id.split("/")[1];
    if (PARTNERS_DATA){
      for (var ei=0; ei<PARTNERS_DATA.length; ei++){
        if (PARTNERS_DATA[ei].id===eid && PARTNERS_DATA[ei].type==="company"){ applyEmpresaMeta(PARTNERS_DATA[ei]); return; }
      }
    }
    return; /* renderEmpresa la aplica cuando cargan los datos */
  }
  var m = ROUTE_META[id] || ROUTE_META.inicio;
  var ti = m.t[lang]||(soloRegalos(lang)&&m.t.en)||m.t.es, de = m.d[lang]||(soloRegalos(lang)&&m.d.en)||m.d.es;
  document.title = ti;
  setMetaTag("name","description",de);
  // la vista 404 del SPA se sirve con 200 (fallback SPA): no indexarla
  setMetaTag("name","robots", id==="e404" ? "noindex, follow" : "index, follow");
  /* EN MIRA MI CASA LA TARJETA PARA COMPARTIR ES LA DEL WORKER, NO LA DE AQUÍ
     (auditoría 7 oct 2026). El HTMLRewriter del subdominio ya dejó og:url,
     og:image, og:title y los de twitter apuntando a Mira Mi Casa; esta función
     los pisaba con la URL del ápex y la imagen de la fundación en cuanto cargaba
     el JS. La pestaña sí cambia por ruta (mmcTitulo); la tarjeta, no. */
  if (MARCA_MMC) return;
  setMetaTag("property","og:title",ti);
  setMetaTag("property","og:description",de);
  /* Con dirección propia, la tarjeta apunta a ella: es la que tiene título y
     descripción en el HTML servido. Con almohadilla, el rastreador de la vista
     previa no ve la #, va a la raíz y pinta la tarjeta de la portada. */
  var conPath = RUTAS_PATH.indexOf(id) > -1 || id === "socialfest";
  setMetaTag("property","og:url",ORIGIN_FUND+(conPath ? "/" : "/#")+id);
  setMetaTag("property","og:locale", lang==="en"?"en_US":lang==="sv"?"sv_SE":lang==="fr"?"fr_FR":"es_CO");
  /* La imagen de la tarjeta, la misma que pone el Worker (`OG_IMG_RUTA` y
     `cabeceraPagina`): si no, al navegar se volvía a la de la portada. */
  var ogImg = ORIGIN_FUND + "/img/og" + (id==="regalos" ? "-regalos-alianza" : "") + (lang!=="es" ? "-en" : "") + ".jpg";
  setMetaTag("property","og:image", ogImg);
  setMetaTag("name","twitter:image", ogImg);
  setMetaTag("name","twitter:title",ti);
  setMetaTag("name","twitter:description",de);
}
function applyFichaMeta(p){
  var pr = p.profile || {};
  var ti = p.name + " · Give&Grow International";
  var de = pr.about ? (pr.about[lang]||pr.about.es||"") : "";
  if (de.length > 155) de = de.slice(0,152).replace(/\s+\S*$/,"") + "…";
  var img = (p.logo && canShowLogo(p)) ? (ORIGIN_FUND+p.logo) : OG_IMG_DEFAULT;
  document.title = ti;
  setMetaTag("name","description",de);
  setMetaTag("property","og:title",ti);
  setMetaTag("property","og:description",de);
  setMetaTag("property","og:url","https://www.thegiveandgrowproject.org/f/"+p.id);
  setMetaTag("property","og:locale", lang==="en"?"en_US":"es_CO");
  setMetaTag("property","og:image", img);
  setMetaTag("name","twitter:image", img);
  setMetaTag("name","twitter:title",ti);
  setMetaTag("name","twitter:description",de);
  setMetaTag("name","robots","index, follow");
}
/* Gemelo de `applyFichaMeta` para un comercio aliado. Dos diferencias, y las dos
   por como son los datos:
   · la descripcion sale de `about` y, si no hay, del BENEFICIO — que es lo que
     de verdad describe a un comercio del Programa de Gratitud;
   · `og:url` es la ruta con almohadilla y no `/f/<id>`: esa ruta del Worker solo
     existe para fundaciones. Queda anotado como lo que es. */
function applyEmpresaMeta(p){
  var pick = function(o){ return o ? (o[lang]||o.es||"") : ""; };
  var sector = pick(p.sector);
  var desc = pick(p.profile && p.profile.about) || (t("emp.tipo") + (sector ? " · " + sector : ""));
  if (desc.length > 155) desc = desc.slice(0, 152).replace(/\s+\S*$/, "") + "…";
  document.title = p.name + " · Give&Grow International";
  setMetaTag("name","description",desc);
  setMetaTag("property","og:title",p.name + " · Give&Grow International");
  setMetaTag("property","og:description",desc);
}
function applyComercioMeta(c){
  var pick = function(o){ return o ? (o[lang]||o.es||"") : ""; };
  var ti = c.name + " · Give&Grow International";
  var de = pick(c.about) || pick(c.beneficio) || "";
  if (de.length > 155) de = de.slice(0,152).replace(/\s+\S*$/,"") + "…";
  var img = (c.logo && c.consent && c.consent.logo === true)
    ? (ORIGIN_FUND+c.logo) : OG_IMG_DEFAULT;
  var url = ORIGIN_FUND + "/#comercio/"+c.id;
  document.title = ti;
  setMetaTag("name","description",de);
  setMetaTag("property","og:title",ti);
  setMetaTag("property","og:description",de);
  setMetaTag("property","og:url",url);
  setMetaTag("property","og:locale", lang==="en"?"en_US":"es_CO");
  setMetaTag("property","og:image", img);
  setMetaTag("name","twitter:image", img);
  setMetaTag("name","twitter:title",ti);
  setMetaTag("name","twitter:description",de);
  setMetaTag("name","robots","index, follow");
}
function shareFicha(pid, tipo){
  /* `/f/<id>` es la versión estática que genera el Worker, y solo existe para
     fundaciones. Una empresa comparte la ruta de su ficha en el sitio. */
  var url = tipo === "empresa"
    ? "https://www.thegiveandgrowproject.org/#empresa/"+pid
    : "https://www.thegiveandgrowproject.org/f/"+pid;
  if (navigator.share){ navigator.share({url:url}).catch(function(){}); return false; }
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(url).then(function(){
      var b = document.getElementById("ficha-share");
      if (b){ var o = b.textContent; b.textContent = t("ficha.share.copied"); setTimeout(function(){ b.textContent = o; },1800); }
    });
  }
  return false;
}

/* "La red ya forma" (#hub): agrupa los programas con formativo:true de TODAS las
   aliadas. Siempre con el nombre de la fundación que lo ejecuta — el crédito es suyo;
   Give&Grow canaliza, documenta y da visibilidad, no dicta el programa. */
function renderFormacion(){
  var el = document.getElementById("formacion-grid"); if (!el) return;
  loadPartners().then(function(list){
    var html = "";
    for (var i=0;i<list.length;i++){
      var p = list[i]; if (p.type !== "foundation") continue;
      var progs = (p.profile && p.profile.programs) || [];
      for (var k=0;k<progs.length;k++){
        var g = progs[k]; if (g.formativo !== true) continue;
        var desc = (g.desc && (g.desc[lang]||g.desc.es)) || "";
        html += '<a class="card form-card" href="#fundacion/'+encodeURIComponent(p.id)+'">'
              + '<h3>'+escapeHtml(progFicha(g))+'</h3>'
              + '<span class="form-fund">'+escapeHtml(p.name)+'</span>'
              + '<p>'+escapeHtml(desc)+'</p>'
              + '<span class="card-link">'+escapeHtml(t("hub.form.link"))+' <span aria-hidden="true">&rarr;</span></span></a>';
      }
    }
    el.innerHTML = html;
  });
}
/* HACERSE MIEMBRO: elegir cuánto y salir hacia la tokenización.
   ==========================================================================
   El monto viaja en la URL a `/pago/metodo`, que lo valida otra vez en el
   servidor — aquí se valida para que la persona vea el nivel y no para
   confiar: lo que sale de este navegador no es de fiar por definición.

   POR QUÉ NO HAY UN FORMULARIO DE PAGO AQUÍ. Los campos de la tarjeta los
   aloja Wompi en su propia ventana, dentro de `/pago/metodo`, que es una
   página del Worker con su CSP propia. Ese es todo el motivo de que la
   membresía salga del SPA en este punto y no antes. */
var MB_MIN = 5000, MB_MAX = 20000000;
function mbNivelDe(cop){
  if (cop >= 250000) return t("membres.t4.t");
  if (cop >= 120000) return t("membres.t3.t");
  if (cop >= 50000)  return t("membres.t2.t");
  return t("membres.t1.t");
}
/* Un monto escrito a la colombiana: «50.000», «$50.000», «50 000». Se queda
   con los dígitos. Es el mismo problema que costó el campo 5.2 del cuestionario
   de fundaciones, donde `<input type="number">` se comía los miles. */
function mbNumero(txt){
  var d = String(txt == null ? "" : txt).replace(/[^0-9]/g, "");
  return d ? parseInt(d, 10) : 0;
}
/* EL ESTADO DE LA ELECCION vive aqui y no en el DOM, por la misma razon que
   `PAGO_VIA`: `mbPinta` se llama desde tres sitios —el monto, el destino y el
   cambio de idioma— y ninguno deberia tener que leer clases para saber que
   eligio la persona. */
var MB_COP = 50000, MB_DEST = "general";
/* Lo que la persona cambió de verdad en esa hoja: solo eso pasa al formulario en
   dólares (miElegir, en js/pago.js). */
var MB_TOCO = {};

/* EL URL DE SALIDA, armado en un solo sitio. `destino` solo viaja si no es el
   fondo general: «general» es lo que el servidor asume cuando no llega nada, y
   un parametro que dice lo mismo que su ausencia es ruido en un enlace que la
   gente copia. `lang` viaja porque /pago/metodo es una pagina del Worker y no
   ve el idioma del SPA: sin el, quien venia leyendo en ingles caia en espanol
   justo en la pantalla de la tarjeta. */
function mbUrl(cop){
  var q = "monto=" + cop;
  if (MB_DEST && MB_DEST !== "general") q += "&destino=" + encodeURIComponent(MB_DEST);
  if (lang === "en") q += "&lang=en";
  return "/pago/metodo?" + q;
}
function mbPinta(cop){
  if (typeof cop === "number"){ MB_COP = cop; MB_TOCO.monto = true; }
  cop = MB_COP;
  var ir = document.getElementById("mb-ir");
  var et = document.getElementById("mb-nivel");
  var cifra = document.getElementById("mb-cifra");
  var dres = document.getElementById("mb-dest-res");
  var ok = cop >= MB_MIN && cop <= MB_MAX;
  document.querySelectorAll(".mb-monto").forEach(function(b){ b.querySelector("b").textContent = fmtCOP(Number(b.getAttribute("data-m"))); });
  var libre = document.getElementById("mb-libre"); if (libre) libre.placeholder = cinfMiles(50000);
  if (ir){
    ir.setAttribute("href", ok ? mbUrl(cop) : "/pago/metodo" + (lang === "en" ? "?lang=en" : ""));
    ir.setAttribute("aria-disabled", ok ? "false" : "true");
    ir.classList.toggle("is-off", !ok);
  }
  /* La cifra grande dice el monto SOLO si es valido. Un «$3» monumental
     mientras alguien esta escribiendo «30.000» es una cifra que nadie eligio;
     el guion dice «todavia no» sin inventar nada. */
  if (cifra) cifra.textContent = ok ? fmtCOP(cop) : "—";
  if (et){
    et.textContent = ok
      ? t("membres.cta.nivel").replace("{n}", mbNivelDe(cop)).replace("{m}", fmtCOP(cop))
      : (cop ? t("membres.cta.rango").replace("{min}", fmtCOP(MB_MIN)).replace("{max}", fmtCOP(MB_MAX)) : "");
  }
  if (dres) dres.textContent = mbEtiquetaDestino();
}
/* El nombre del destino tal como lo lee la persona, sacado del <option>
   visible —que ya esta en su idioma— y con la fundacion delante cuando la hay:
   «Borboletas» a secas no dice de quien es el programa, y el credito es de la
   aliada. */
function mbEtiquetaDestino(){
  var sel = document.getElementById("mb-destino");
  if (sel && sel.selectedIndex >= 0){
    var opt = sel.options[sel.selectedIndex];
    var grupo = opt.parentNode && opt.parentNode.tagName === "OPTGROUP" ? opt.parentNode.getAttribute("label") : "";
    var fund = opt.getAttribute("data-partner") ? grupo : "";
    return (fund ? fund + " · " : "") + opt.text;
  }
  return t("membres.cta.dest.general");
}
function mbDestino(v){
  MB_DEST = v || "general"; MB_TOCO.destino = true;
  mbPinta();
}
/* EL SELECTOR DE PROGRAMA DE LA MEMBRESIA: los MISMOS destinos que Donar, del
   mismo `partners.json`, con los mismos valores en cada <option>. Por eso lo
   arma `opcionesDestino`, que es tambien la que arma el de la calculadora: dos
   listas escritas a mano son dos listas que un dia dicen cosas distintas.

   SIN LA BRIGADA, a proposito. La calculadora ya fuerza aporte UNICO cuando se
   elige la brigada —«ofrecer mensual seria cobrar todos los meses por una
   emergencia que termina»—, y una membresia es exactamente eso. Mira Mi Casa si
   entra: reparar viviendas no tiene fecha de cierre.

   Y EL FONDO GENERAL VA PRIMERO, no despues del grupo del sismo como en Donar.
   Alli la emergencia se pone arriba porque era lo urgente de un aporte unico;
   aqui la opcion por defecto de un compromiso mensual es la que da mas margen a
   la fundacion, y es la que la persona ve sin abrir la lista. */
function buildMbDestino(){
  /* El de PayPal se repinta en el mismo momento y con las mismas opciones: es
     la misma membresia, cobrada en otra moneda. */
  try { buildMiDestino(); } catch(e){}
  var sel = document.getElementById("mb-destino");
  if (!sel) return;
  var previo = MB_DEST;
  sel.innerHTML = opcionesDestino(false);
  sel.value = previo;
  /* Un destino que ya no existe —la aliada salio de la red entre una carga y la
     otra— no deja el selector en blanco: vuelve al fondo general, y lo dice. */
  if (sel.value !== previo){ sel.value = "general"; MB_DEST = "general"; }
  mbPinta();
}
/* EL SELECTOR DE LA MEMBRESIA EN DOLARES (#membres-intl). No guarda estado
   propio como `MB_DEST`: el formulario se lee al enviarlo, asi que basta con
   conservar lo elegido al repintar —cambio de idioma, llegada tardia de
   `partners.json`— y volver al fondo general si esa opcion desaparecio. */
function buildMiDestino(){
  var sel = document.getElementById("mif-destino");
  if (!sel) return;
  var previo = sel.value || "general";
  sel.innerHTML = opcionesDestino(false);
  sel.value = previo;
  if (sel.value !== previo) sel.value = "general";
}
function mbMonto(cop){
  var libre = document.getElementById("mb-libre");
  if (libre) libre.value = "";
  var bs = document.querySelectorAll(".mb-monto");
  for (var i=0;i<bs.length;i++){ var on = Number(bs[i].getAttribute("data-m")) === cop; bs[i].classList.toggle("is-on", on); bs[i].setAttribute("aria-pressed", on); }
  mbPinta(cop);
}
/* «Elegir este nivel», en cada fila: deja el monto puesto y baja a la hoja. */
function mbElegir(cop){ mbMonto(cop); return irASeccion("mb-elige"); }
function mbLibre(){
  var libre = document.getElementById("mb-libre");
  var cop = mbNumero(libre && libre.value);
  var bs = document.querySelectorAll(".mb-monto");
  for (var i=0;i<bs.length;i++){ bs[i].classList.remove("is-on"); bs[i].setAttribute("aria-pressed", "false"); }
  mbPinta(cop);
}

/* Chips de poblaciones. Fuente única: hub.pob.list — se pintan en #hub y en
   #voluntariado (allí como portafolio de experiencias), así nunca divergen. */
function renderPobChips(){
  var items=(t("hub.pob.list")||"").split(" - ");
  var html = items.map(function(x){ return '<span class="eco-chip">'+x.trim().replace(/</g,"&lt;")+'</span>'; }).join("");
  ["hub-pob","vol-pob"].forEach(function(id){
    var el=document.getElementById(id); if(el) el.innerHTML = html;
  });
}
/* ============ Brigada: ya no hay «en qué momento estamos» ============
   Aquí vivía un contador de fases (antes / en curso / después) con las fechas
   del 24 al 28 de agosto. La brigada terminó —Sebas confirmó que salió el 20 de
   agosto de 2026— y desde el 29 sep 2026 su página es un informe cerrado con
   texto estático: un contador ya no tiene nada verdadero que calcular, y sus
   fechas eran las equivocadas. */

/* La hoja imprime SU PROPIA fecha. Una copia de hace tres meses circulando como
   si fuera actual es el problema que esto evita: la fecha en el papel la delata
   sola. Se pone al entrar a Transparencia y otra vez justo antes de imprimir,
   porque una pestaña puede quedar abierta días. */
function pintarFechaImpresion(){
  var el = document.getElementById("transp-fecha");
  if (!el) return;
  var d = new Date();
  var meses = lang === "en"
    ? ["January","February","March","April","May","June","July","August","September","October","November","December"]
    : ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  el.textContent = lang === "en"
    ? meses[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear()
    : d.getDate() + " de " + meses[d.getMonth()] + " de " + d.getFullYear();
}
if (window.addEventListener) window.addEventListener("beforeprint", pintarFechaImpresion);

function postLang(l){
  applyLang(l);
  idiomaEnURL();
  document.querySelectorAll('a[href^="/"]').forEach(enlaceIdioma);
  /* Los cinco renderizadores de la FUNDACION, y solo fuera del subdominio.
     Ninguna de sus pantallas esta en `RUTAS_MMC`, y los cinco piden
     `partners.json`: en Mira Mi Casa repintaban paginas que no existen y de paso
     disparaban esa peticion.

     Y pasaba en la PRIMERA carga, en cualquier idioma: `init` llama a
     `setLang("es")`, asi que `postLang` corre siempre. Medido: guardar solo la
     precarga del arranque NO quitaba la peticion —seguia saliendo por aqui—.
     Este guardado es el que la quita; el otro se queda porque tambien es cierto
     que en el subdominio esa precarga no hace falta.

     `renderPrivacy` NO va guardado: `privacidad` si es una ruta de MMC. */
  /* El nivel se pinta al arrancar: sin esto, la etiqueta sale vacía hasta que
     la persona toca algo, y el botón ya lleva $50.000 puestos. Decir el monto
     solo después de que lo cambies es justo al revés. */
  if (document.getElementById("mb-ir")) mbPinta();
  /* Y LA LINEA DEL CALCULO DE PAYPAL (#mif-calc), por lo mismo: la arma
     `miCalcula` con `t()` y no lleva `data-i18n`, asi que `applyLang` no la
     toca. Sin esto, quien cambiaba a ingles seguia leyendo «Nivel Retoño. De
     lo que aportes llegan…» hasta que tocaba el monto. */
  /* `miCalcula` vive en js/pago.js: si ese archivo aún no llegó, #mif-calc
     todavía no se ha pintado nunca, y lo pintará al cargar en el idioma de ese
     momento (ver `alEntrarRuta`). */
  if (moduloListo("pago")){ try { miCalcula(); } catch(e){} }
  if (!MARCA_MMC){ renderHeroImpact(); renderHomeFundaciones(); renderAliadas(); renderAportantes(); renderFormacion(); renderEmpresas(); }
  renderPrivacy();
  /* Por lo mismo que la linea de arriba: `applyLang` acaba de repintar los
     `data-i18n` y se lleva por delante el mensaje de membresia. Si js/pago.js
     todavía no llegó, `graciasArranca` lo escribe cuando llegue. */
  if (moduloListo("pago")) graciasFijo();
  pintarFechaImpresion();
  try{ buildProjectSelect(); calcUpdate(); }catch(e){}
  if (currentRoute.indexOf("fundacion/")===0) renderFicha(currentRoute.split("/")[1]);
  if (currentRoute.indexOf("comercio/")===0) renderComercio(currentRoute.split("/")[1]);
  if (currentRoute.indexOf("empresa/")===0) renderEmpresa(currentRoute.split("/")[1]);
  if (currentRoute==="gratitud") renderGratitudComercios();
  if (currentRoute==="regalos" && moduloListo("regalos")){ rgPinta(); rgPintaSeg(); }
  if (currentRoute==="apadrinamiento" && moduloListo("apadrinamiento")) apuPinta();
  if (currentRoute==="proyectos" && moduloListo("proyectos")) pryPinta();
  if (currentRoute==="hub") odsRedPinta();
  document.querySelectorAll(".faq-a").forEach(function(a){ if(a.parentElement.classList.contains("open")) a.style.maxHeight = a.scrollHeight + "px"; });
  /* El nombre de la region sale del diccionario, asi que hay que volver a
     ponerlo cuando cambia el idioma. */
  cajasDesplazables();
}
var I18N_LOADING = {};
/* EL ESPAÑOL VIAJA DENTRO DE app.js; EL INGLÉS SE PIDE POR RED. Esa asimetría
   está bien —son 1.616 claves que la mayoría no necesita— pero tenía un modo de
   fallo mudo: si el fetch no llegaba, `setLang` hacía `return` y no pasaba nada
   de nada. El botón EN quedaba muerto, sin mensaje, sin cambio de estado, sin
   pista. Comprobado en producción el 12 sep 2026 bloqueando la petición: `lang`
   seguía en «es», el h1 seguía en español y el botón ES conservaba su clase.
   Dos arreglos, y el primero es el que de verdad importa:
   1) SE REINTENTA UNA VEZ. El fallo real casi siempre es un parpadeo de red, y
      un segundo intento lo resuelve sin molestar a nadie.
   2) Si insiste, se dice. Que es la regla de esta casa: «no existe» y «no pude
      preguntar» no son lo mismo. */
/* `no-cache` y NO `force-cache` (30 sep 2026). `force-cache` le dice al
   navegador que use cualquier copia guardada SIN preguntar, así que ignoraba el
   `no-cache, must-revalidate` que `_headers` pone a este archivo: un visitante
   que volvía en inglés seguía con el diccionario viejo y cada texto nuevo le
   salía en español. `no-cache` sí pregunta, y si el archivo no cambió el
   servidor responde 304 sin cuerpo: cuesta una ida y vuelta, no una descarga. */
function pedirIdioma(l){
  return fetch("/i18n/" + l + ".json", { cache: "no-cache" })
    .then(function(r){ if(!r.ok) throw 0; return r.json(); });
}
function cargarIdioma(l){
  if (I18N[l]) return Promise.resolve();
  if (!I18N_LOADING[l]){
    I18N_LOADING[l] = pedirIdioma(l)
      .catch(function(){ return pedirIdioma(l); })
      .then(function(j){ I18N[l] = j; })
      .catch(function(){ I18N_LOADING[l] = null; });
  }
  return I18N_LOADING[l];
}
/* El sueco se apoya en el inglés para todo lo que no es la página de regalos,
   así que pide los dos. */
function ensureLang(next){
  if (next === "en") return cargarIdioma("en");
  if (soloRegalos(next)) return Promise.all([cargarIdioma("en"), cargarIdioma(next)]);
  return Promise.resolve();
}
/* SUECO, SOLO EN REGALOS. Fuera de esa página el resto del sitio sigue siendo
   bilingüe (y su código pregunta `lang === "en"` en cientos de sitios), así que
   quien lee en sueco y sale de regalos pasa al inglés. Se mira también la
   dirección porque al arrancar el idioma se aplica antes de enrutar. */
function idiomaPosible(l){
  if (!soloRegalos(l)) return (l === "en") ? "en" : "es";
  var enRegalos = currentRoute === "regalos" || /^#regalos(\b|$)/.test(location.hash) ||
                  /^\/regalos\/?$/.test(location.pathname);
  return enRegalos ? l : "en";
}
/* La franja vive fuera de las páginas porque se puede pulsar EN desde
   cualquiera. Va en las dos lenguas en la misma línea a propósito: el
   diccionario inglés es justo lo que no cargó, así que no se puede confiar en
   él para redactar el aviso, y quien pulsó EN probablemente lee inglés. */
/* LA ALTURA REAL DE LA BARRA, EN UNA VARIABLE DE CSS.
   La barra no mide lo mismo en móvil que en escritorio, ni en los dos sitios:
   el logotipo cambia de cuerpo por tramos. Todo lo que se cuelga debajo de ella
   —el cajón del menú, la franja del aviso de idioma— necesita ese número, y
   escribirlo a mano es lo que dejó un hueco de 10 px entre la barra y el cajón
   el día que la barra adelgazó. Se mide y se publica; quien lo necesite lo lee.

   Se vuelve a medir al cambiar el tamaño y al girar el teléfono, que es cuando
   el logotipo cruza un tramo y la barra cambia de alto. */
function medirNav(){
  var n = document.querySelector("nav");
  if (!n) return;
  document.documentElement.style.setProperty("--nav-h", Math.round(n.getBoundingClientRect().height) + "px");
}
medirNav();
window.addEventListener("resize", medirNav);
window.addEventListener("orientationchange", medirNav);
/* Y cuando las tipografías terminan de cargar: con la de respaldo el logotipo
   ocupa otro alto, así que la primera medida puede quedarse corta. */
if (document.fonts && document.fonts.ready) document.fonts.ready.then(medirNav);

var AVISO_IDIOMA_T = null;
function avisoIdioma(mostrar){
  var f = document.getElementById("lang-fallo");
  if (!f) return;
  /* SE VA SOLO. La franja va fija sobre el contenido, asi que mientras este
     puesta tapa lo que haya debajo —en la portada, el enlace a la brigada—. Un
     aviso de que algo no cargo no puede quedarse a vivir encima de un enlace:
     se lee y se quita. Si se vuelve a fallar, vuelve a salir. */
  clearTimeout(AVISO_IDIOMA_T);
  if (mostrar) AVISO_IDIOMA_T = setTimeout(function(){ avisoIdioma(false); }, 8000);
  /* El `top` se mide, no se escribe: la barra no mide lo mismo en movil que en
     escritorio, y un numero fijo aqui deja la franja pisando la barra o flotando
     separada de ella. */
  var nav = document.querySelector("nav");
  f.style.top = (nav ? nav.getBoundingClientRect().height : 0) + "px";
  f.style.display = mostrar ? "block" : "none";
}
/* GANA EL ÚLTIMO IDIOMA PEDIDO (27 nov 2026). Cada idioma llega cuando llega
   su diccionario: el español es inmediato y el francés o el sueco piden dos
   archivos. Pulsando dos idiomas seguidos, o con un `?lang=` que tarda, el que
   terminaba de cargar último se aplicaba encima del que la persona eligió. */
var LANG_PEDIDO = null;
/* EL PRIMER IDIOMA SE APLICA SIN ANIMACIÓN (27 nov 2026). Con `?lang=fr` (o
   `en`, `sv`) la página arrancaba en español y nunca cambiaba: el cambio iba
   dentro de `startViewTransition`, y Chrome aplaza ese callback hasta poder
   pintar —una pestaña que se abre en segundo plano, o que aún no pinta, se
   queda esperando—. Medido en producción: el francés pedido, los dos
   diccionarios cargados y `postLang` sin correr. Al arrancar no hay nada que
   animar; y si un cambio animado no arranca en 400 ms, se aplica igual. */
var LANG_APLICADO = false;
function setLang(l){
  var next = idiomaPosible(l);
  LANG_PEDIDO = next;
  ensureLang(next).then(function(){
    if (LANG_PEDIDO !== next) return;
    if (next !== "es" && !I18N[next]){ avisoIdioma(true); return; }
    avisoIdioma(false);
    var vt = document.startViewTransition && window.matchMedia &&
             !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
             typeof lang !== "undefined" && lang && lang !== next && LANG_APLICADO;
    LANG_APLICADO = true;
    if (vt){
      try {
        var aplicado = false;
        var aplicar = function(){ if (aplicado || LANG_PEDIDO !== next) return; aplicado = true; postLang(next); };
        var tr = document.startViewTransition(aplicar);
        setTimeout(aplicar, 400);
        // Si una transición previa sigue activa, esta la aborta y su promesa
        // rechaza con InvalidStateError: lo absorbemos (no es un fallo real).
        if (tr && tr.finished && tr.finished.catch) tr.finished.catch(function(){});
        /* `ready` y `updateCallbackDone` también rechazan cuando la transición
           se aborta (pestaña oculta, o EN/ES pulsados seguidos): sin esto la
           consola marcaba «Uncaught (in promise) InvalidStateError». El cambio
           de idioma ocurre igual: el callback corre aunque se salte la
           animación. Auditoría preevento, 12 oct 2026. */
        if (tr && tr.ready && tr.ready.catch) tr.ready.catch(function(){});
        if (tr && tr.updateCallbackDone && tr.updateCallbackDone.catch) tr.updateCallbackDone.catch(function(){});
      } catch(e){ postLang(next); }
    }
    else { postLang(next); }
  });
}
function applyLang(l){
  lang = (l === "en" || soloRegalos(l)) ? l : "es";
  document.documentElement.lang = lang;
  var nodes = document.querySelectorAll("[data-i18n]");
  for (var i=0;i<nodes.length;i++){
    var k = nodes[i].getAttribute("data-i18n");
    var val = t(k);
    if (nodes[i].hasAttribute("data-i18n-attr")){
      // admite varios atributos separados por coma (p.ej. "placeholder,aria-label")
      nodes[i].getAttribute("data-i18n-attr").split(",").forEach(function(a){
        a = a.trim(); if (a) nodes[i].setAttribute(a, val);
      });
    } else {
      nodes[i].textContent = val;
    }
  }
  var on = lang;
  /* aria-pressed además de la clase (auditoría 28 sep 2026): «on» solo se VE; un
     lector de pantalla anunciaba ES y EN como dos botones iguales, sin decir cuál
     es el idioma activo. */
  ["lang-es","dlang-es"].forEach(function(id){var e=document.getElementById(id);if(e){e.classList.toggle("on",on==="es");e.setAttribute("aria-pressed",on==="es"?"true":"false");}});
  ["lang-en","dlang-en"].forEach(function(id){var e=document.getElementById(id);if(e){e.classList.toggle("on",on==="en");e.setAttribute("aria-pressed",on==="en"?"true":"false");}});
  /* Los botones de idioma dentro de una página (hoy solo regalos, que tiene
     sueco): cada uno dice su idioma en `data-idioma`. */
  document.querySelectorAll("[data-idioma]").forEach(function(e){ var si = e.getAttribute("data-idioma") === on; e.classList.toggle("on", si); e.setAttribute("aria-pressed", si ? "true" : "false"); });
  renderPobChips();
  applyRouteMeta(currentRoute);
  calcUpdate();
  mmcWhatsApp();
  mmcMiCaso();
  /* EL CUERPO DE LA PÁGINA DEL CASO SE VUELVE A PINTAR, y esto arregla algo que
     ya estaba roto antes de tocar nada: todo lo que hay dentro de `mc-cuerpo`
     lo escribe `mcPinta` con `t(...)` una sola vez, sin `data-i18n`, así que el
     recorrido del diccionario no lo alcanza. Comprobado: al pasar a inglés, el
     lead y el título de la página cambiaban y el cuerpo se quedaba en español
     —«Ese enlace no abre ningún caso»— igual que el concepto del ingeniero y el
     estado del caso, que es lo que de verdad importa que se lea.

     Repintar cuesta una petición más al cambiar de idioma. Es lo mismo que ya
     hace un cambio de ruta, y es el precio de que la familia lea su caso en el
     idioma que eligió. */
  /* Las tres viven en archivos que se cargan por ruta (js/mmc.js,
     js/impacto.js). Si el archivo no ha llegado, no hay nada pintado que
     traducir: lo que pinte al llegar ya sale en el idioma vigente. */
  if (moduloListo("mmc") && currentRoute === "caso" && MC.caso) mcPinta();
  if (moduloListo("impacto")){ galeriaIdioma(); mapaIdioma(); }
  /* Las entregas y el resultado del rastreo se pintan con t() al llegar la
     respuesta; en inglés podía llegar antes que el diccionario. */
  if (TRACK_PINTA) TRACK_PINTA();
  Object.keys(ENT_PINTA || {}).forEach(function(k){ ENT_PINTA[k](); });
  /* Solo si ya hay dato: repintar sin él borraría la fila al cambiar de idioma. */
  if (moduloListo("mmc") && FILA_DATO) filaPinta(FILA_DATO.esperando > 0 ? "hay" : "vacia", FILA_DATO);
}

/* ---------- SPA routing ---------- */
function isSpaRoute(id){
  if (!id) return false;
  if (id.indexOf("fundacion/")===0 || id.indexOf("comercio/")===0 || id.indexOf("empresa/")===0) return true;
  return !!document.getElementById("page-"+id) || rutaConocida(id);
}
/* CADA DIRECCIÓN TRAE SOLO SU PÁGINA (16 nov 2026). El Worker ya no manda las
   38 secciones en cada carga: /donar trae «Donar» y las pocas que se abren
   desde cualquier parte (rastreo, ficha, mi aporte…). Si se pide una que no
   está en el documento, se navega a su dirección: las que tienen dirección
   propia, a ella; la portada, a `/`; y las demás, a `/?todo=1#ruta`, que trae
   el archivo entero. Devuelve true si navegó. En Mira Mi Casa no aplica: su
   dominio recibe el archivo entero. */
/* La página que nombra la dirección: la almohadilla manda; sin ella, el path
   (/donar); y sin ninguno, la portada. */
function rutaDelPath(){
  var r = (location.pathname.match(/^\/([a-z][a-z-]*)\/?$/i) || [])[1];
  r = r ? r.toLowerCase() : "";
  return (RUTAS_PATH.indexOf(r) > -1 || r === "socialfest") ? r : null;
}
function rutaDeLaURL(){
  return location.hash.replace("#","") || rutaDelPath() || rutaPorDefecto();
}
var RUTAS_APARTE = ["aliados", "apadrinar", "proyecto", "vivienda", "ingenieros", "casas", "caso"];
function rutaConocida(id){
  return id === "inicio" || id === "socialfest" || RUTAS_PATH.indexOf(id) > -1 || RUTAS_APARTE.indexOf(id) > -1;
}
/* Parámetros que son de UNA página: al irse a otra no viajan. Con `?d=` puesto,
   el arranque obedecía el destino y devolvía a Donar a quien tocaba otro enlace
   del menú; con `?g=`, a Rastrea. */
var PARAM_DE = { d:"donar", f:"donar", m:"donar", ppm:"membresias", ppd:"membresias", g:"rastrea",
  rg:"regalos gracias", rt:"regalos gracias", pp:"regalos", cancelado:"regalos", id:"gracias", env:"gracias", sobre:"quejas", ver:"proyectos regalos" };
function sinParamAjenos(q, id){
  var p = q.replace(/^\?/, "").split("&").filter(function(x){ var k = x.split("=")[0]; return x && (!PARAM_DE.hasOwnProperty(k) || (" " + PARAM_DE[k] + " ").indexOf(" " + id + " ") > -1); });
  return p.length ? "?" + p.join("&") : "";
}
/* EL IDIOMA VIAJA EN LA DIRECCIÓN (26 dic 2026). Desde que cada dirección trae
   solo su página (16 nov), pasar de una a otra es una carga nueva, y la nueva
   arrancaba en español: el inglés del botón EN duraba un clic. Ahora el idioma
   va en `?lang=`: al cambiarlo se escribe en la dirección, y los enlaces del
   sitio lo llevan —también al abrirlos en otra pestaña o al copiarlos—.
   El español es el de siempre y no lleva nada. */
function conIdioma(url, l){
  var m = String(url).match(/^([^?#]*)(\?[^#]*)?(#[\s\S]*)?$/);
  if (!m) return url;
  var q = (m[2] || "").slice(1).split("&").filter(function(x){ return x && !/^lang(=|$)/.test(x); });
  if (l && l !== "es") q.push("lang=" + l);
  return m[1] + (q.length ? "?" + q.join("&") : "") + (m[3] || "");
}
/* El sueco y el francés solo existen en Regalos: fuera de ahí es inglés. Manda
   el idioma PEDIDO y no el puesto: al llegar a `/?lang=en#donar` se salta a
   /donar antes de que el inglés termine de cargar, y ahí `lang` aún es «es». */
function idiomaPara(id){ var l = LANG_PEDIDO || lang; return soloRegalos(l) && id !== "regalos" ? "en" : l; }
function idiomaEnURL(){
  var hay = new URLSearchParams(location.search).get("lang") || "es";
  if (hay !== lang) history.replaceState(history.state, "", conIdioma(location.pathname + location.search + location.hash, lang));
}
/* Las direcciones del sitio, y las dos del Worker que leen `?lang=`. */
function enlaceIdioma(a){
  var h = a.getAttribute("href") || "", m = h.match(/^\/([a-z][a-z-]*)?\/?(?=[?#]|$)/);
  if (!m || MARCA_MMC) return;
  var id = m[1] || "inicio";
  if (id !== "inicio" && id !== "socialfest" && id !== "membresia" && id !== "pago" && RUTAS_PATH.indexOf(id) < 0) return;
  var n = conIdioma(h, idiomaPara(id));
  if (n !== h) a.setAttribute("href", n);
}
/* Los enlaces que se pintan después (tarjetas, fichas) se ajustan al tocarlos
   o al llegar con el teclado, antes de que el navegador lea la dirección. */
["pointerdown", "focusin", "contextmenu"].forEach(function(ev){
  document.addEventListener(ev, function(e){
    var a = e.target.closest && e.target.closest('a[href^="/"]');
    if (a) enlaceIdioma(a);
  }, true);
});
/* Los parámetros con los que se va a otra página: los que ya traía (de dónde
   vino: `utm_*`) sin los ajenos, y el idioma en que se está leyendo. */
function queryPara(id){
  var q = new URLSearchParams(sinParamAjenos(location.search, id));
  q.delete("todo"); q.delete("lang");
  if (idiomaPara(id) !== "es") q.set("lang", idiomaPara(id));
  return q;
}
function paginaEnOtraCarga(id, reemplaza){
  if (MARCA_MMC || !rutaConocida(id)) return false;
  var todo = /[?&]todo=1(&|$)/.test(location.search);
  var q = location.search.replace(/([?&])todo=1(&|$)/, "$1").replace(/[?&]$/, "");
  q = sinParamAjenos(q, id);
  var destino;
  if (RUTAS_APARTE.indexOf(id) > -1){
    /* Ya estamos en el archivo entero y aun así falta: no hay a dónde ir. */
    if (todo) return false;
    destino = "/?todo=1" + (q ? "&" + q.slice(1) : "") + "#" + id;
  } else {
    destino = "/" + (id === "inicio" ? "" : id) + q;
  }
  location[reemplaza ? "replace" : "assign"](conIdioma(destino, idiomaPara(id)));
  return true;
}
/* Despachador de acciones por delegación (CSP fase 2): reemplaza los on* inline.
   Atributos: data-act (click), data-input, data-change, data-submit, data-enter.
   Valor = "fn(args)" donde args admite 'literal', numero, this, this.value, event.
   Solo funciones de la whitelist ACT_FNS pueden invocarse (sin eval). */
function allyServ(){ setTimeout(allyToggleServ, 0); }
function allyGrat(){ setTimeout(allyToggleGrat, 0); }
function focusActivePage(){ var p=document.querySelector(".page.active"); if(p){ p.setAttribute("tabindex","-1"); p.focus(); } }

/* ===== Mira Mi Casa: la misma plataforma, con su propia marca =====
   El Worker marca el <html> con data-marca="mmc" cuando el Host es el
   subdominio. Aquí se lee UNA vez y de ahí cuelga todo lo que el CSS no puede
   hacer solo: el logotipo, el título de la pestaña y qué rutas existen.

   Fuera del subdominio MARCA_MMC es false y nada de esto corre. */
var MARCA_MMC = document.documentElement.getAttribute("data-marca") === "mmc";

/* Las únicas rutas que existen en este subdominio. Todo lo demás es de la
   fundación y vive en su dominio: si alguien llega con un enlace viejo no se
   le enseña un 404, se le lleva al sitio donde esa página sí existe. */
var RUTAS_MMC = ["proyecto", "vivienda", "caso", "casas", "ingenieros", "apadrinar", "privacidad", "e404"];

var ORIGIN_MMC = "https://miramicasa.org";

/* Las rutas del TRIAJE, que ya solo existen en Mira Mi Casa. La brigada NO está
   aquí a propósito: es anterior a este proyecto y es de la fundación, así que se
   queda en su dominio.

   `caso` tampoco: es una ruta de PATH (`/caso/<n>?t=`) y la muda el Worker, que
   sí puede conservar el token de la query. Aquí solo van las de hash, que el
   Worker no ve nunca porque el `#` no viaja al servidor. */
var RUTAS_TRIAJE = ["proyecto", "vivienda", "ingenieros", "casas", "apadrinar"];

function mmcRuta(id){
  if (!MARCA_MMC || RUTAS_MMC.indexOf(id) > -1) return false;
  location.href = ORIGIN_FUND + "/#" + id;
  return true;
}

/* CON QUÉ ARRANCA UNA URL SIN HASH, y no es lo mismo en los dos sitios.

   En el subdominio la ruta `inicio` NO EXISTE —no está en `RUTAS_MMC`— así que
   arrancar en ella hacía que `mmcRuta` rebotara a la portada de la fundación.
   Es decir: quien tecleaba `miramicasa.thegiveandgrowproject.org`, que es el
   nombre que reparte el proyecto y el que ALMA menciona, acababa fuera de Mira
   Mi Casa sin haber visto una sola línea de él.

   Comprobado en producción el 31 ago 2026: la raíz del subdominio terminaba en
   `thegiveandgrowproject.org/#inicio`. Y el agravante es que el Worker reescribe
   `canonical` y `og:url` a esa misma raíz, así que la URL que Google indexa y la
   que se previsualiza al compartir por WhatsApp era justo la que expulsaba.

   Se arregla aquí y no con una Redirect Rule del panel porque el rebote lo hace
   la SPA, no el borde: una regla del panel no lo vería. */
/* Y ARRANCA EN `proyecto`, NO EN `vivienda`, desde el 16 sep 2026.

   Hasta aquí la raíz del subdominio abría el formulario de la familia en su
   paso 1 —«Antes de empezar»—, así que el sitio que reparte el proyecto no
   decía en ninguna parte qué es esto, quién lo hace ni que existen tres
   papeles distintos. Un ingeniero o una empresa que quisiera aportar
   aterrizaba en un formulario dirigido a otra persona.

   Lo que NO cambia: `#vivienda` sigue existiendo y sigue siendo un enlace
   directo. Todo lo que ya se repartió —el menú de la fundación, los enlaces
   de WhatsApp, lo que diga ALMA— apunta al hash y no a la raíz, así que a
   nadie se le mete un paso de más; solo gana una entrada quien llega con el
   nombre del sitio y nada más. */
function rutaPorDefecto(){
  return MARCA_MMC ? "proyecto" : "inicio";
}

/* El espejo de `mmcRuta`, y existe por lo mismo: un enlace viejo no debe
   encontrarse con una página que ya no está. Los del triaje se repartieron con
   la dirección del ápex —el que se le pasó a la ingeniera, entre otros— y desde
   la migración esas páginas viven en el subdominio.

   Solo corre FUERA del subdominio; dentro, `MARCA_MMC` es true y no hay nada
   que mover. Y no corre en `localhost` ni en `workers.dev`: ahí saltar a
   producción convertiría una prueba en una visita al sitio real. */
function entornoDePruebas(){
  var h = location.hostname;
  return h === "localhost" || h === "127.0.0.1" || /\.workers\.dev$/i.test(h);
}

function triajeRuta(id){
  if (MARCA_MMC || RUTAS_TRIAJE.indexOf(id) < 0) return false;
  if (entornoDePruebas()) return false;
  location.href = ORIGIN_MMC + "/#" + id;
  return true;
}

/* El origen con el que se ARMAN los enlaces del triaje que se le entregan a una
   familia. Fijo al subdominio y no `location.origin`: ese enlace es lo único con
   lo que la familia vuelve a su caso, y tiene que apuntar al sitio donde el caso
   vive, esté donde esté quien llenó el formulario.

   La excepción es el entorno de pruebas, donde `location.origin` es lo correcto:
   un enlace a producción desde `localhost` no abriría el caso que se acabó de
   crear, porque está en otra base de datos. */
function origenTriaje(){
  return entornoDePruebas() ? location.origin : ORIGIN_MMC;
}

/* El logotipo es tipográfico: el nombre es provisional y dibujar una marca que
   puede cambiar sería trabajo tirado. La display se comparte con la fundación
   a propósito — es el hilo de parentesco, y resuelve el aval con tipografía en
   vez de con dos logos apilados. */
function mmcMarca(){
  if (!MARCA_MMC) return;
  document.querySelectorAll(".nlogo").forEach(function(el){
    /* Con espacios: en «Give&Grow» el <em> ES el ampersand y va pegado; aquí
       son tres palabras y sin ellos se lee «MiraMiCasa». */
    el.innerHTML = "Mira <em>Mi</em> Casa";
    /* El logotipo lleva a la puerta de entrada, que es lo que espera quien
       toca un logotipo. Antes llevaba a `#vivienda` porque esa era la raíz. */
    el.setAttribute("href", "#proyecto");
  });
  mmcWhatsApp();
}

/* EL BOTÓN FLOTANTE DE WHATSAPP, que aquí abría un chat en blanco con la
   fundación. Quien escribe desde Mira Mi Casa llega por su casa, no por una
   donación ni por una alianza, y al otro lado llegaba un «hola» sin contexto en
   el mismo buzón que atiende todo lo demás. Un texto previo —que la persona
   puede borrar— dice de qué se trata antes de la primera respuesta.

   VA APARTE Y LO LLAMA TAMBIÉN `applyLang`, y esto lo cazó la prueba y no la
   lectura: escrito dentro de `mmcMarca` se fijaba UNA vez al cargar, así que al
   pasar a inglés el botón seguía mandando «Hola, escribo por Mira Mi Casa».
   El href no lleva `data-i18n`, o sea que el recorrido del diccionario no lo
   alcanza; hay que reponerlo a mano en cada cambio de idioma. */
/* ===== EL TELÉFONO SE ACUERDA DEL CASO =====
   ==========================================================================
   EL AGUJERO MÁS GRAVE QUE LE QUEDABA A MIRA MI CASA. El enlace del caso es la
   ÚNICA llave que tiene la familia: no hay recuperación por teléfono, ni por
   número de caso, ni por nombre. Si lo pierde —y la gente pierde mensajes— su
   caso queda huérfano en la base y ella sin respuesta, con las fotos de su casa
   ya subidas y un ingeniero que quizá ya escribió el concepto.

   Hasta hoy solo salía correo a la familia SI dejaba correo, y el correo es
   opcional de verdad: el identificador es el teléfono, porque «en estas zonas
   mucha gente tiene WhatsApp y no correo». O sea que justo quien más lo
   necesita era quien se quedaba sin ninguna copia.

   ESTO NO LO RESUELVE ENTERO, y conviene no engañarse: cubre el caso común
   —cerrar la pestaña, el teléfono se apaga, pasan tres días— y no cubre cambiar
   de teléfono ni borrar los datos del navegador. Eso necesita un servidor y va
   aparte.

   SE GUARDA EN EL TELÉFONO Y NO EN UN SERVIDOR, a propósito: no crea una copia
   nueva de datos personales en ningún sitio, que es lo que la Ley 1581 pide
   evitar. El precio es que quien use ese teléfono puede abrir el caso — por eso
   hay un botón para olvidarlo y el aviso lo dice sin rodeos. El enlace ya vive
   en el historial del navegador de ese mismo teléfono, así que esto no abre una
   puerta que no estuviera abierta; solo la hace visible y, por primera vez,
   cerrable.

   TODO LO QUE SALE DE AQUÍ SE VALIDA antes de tocar el DOM. Lo guardado lo
   puede editar el dueño del dispositivo, así que el número tiene que casar con
   su forma exacta y el enlace tiene que empezar por un origen conocido: sin eso,
   un valor fabricado podría dejar un `javascript:` en un href. Y se escribe con
   textContent y setAttribute, nunca con innerHTML. */
var MMC_CASO_KEY = "mmc-caso";

function mmcCasoGuardar(numero, enlace){
  if (!MARCA_MMC) return;
  try {
    localStorage.setItem(MMC_CASO_KEY, JSON.stringify({
      numero: String(numero), enlace: String(enlace), fecha: new Date().toISOString().slice(0,10)
    }));
  } catch(e){ /* modo privado o almacenamiento lleno: no es un fallo que reportar */ }
}

function mmcCasoLeer(){
  try {
    var crudo = localStorage.getItem(MMC_CASO_KEY);
    if (!crudo) return null;
    var d = JSON.parse(crudo);
    if (!d || !/^CV-\d{4}-\d{6}$/.test(d.numero || "")) return null;
    /* El enlace tiene que apuntar a uno de NUESTROS orígenes. Un
       `javascript:` o el sitio de otro fabricado a mano muere aquí. */
    var u;
    try { u = new URL(d.enlace); } catch(e){ return null; }
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!/(^|\.)(miramicasa|mira-mi-casa)\./i.test(u.hostname) &&
        !/(^|\.)thegiveandgrowproject\.org$/i.test(u.hostname) &&
        !/^(localhost|127\.0\.0\.1)$/i.test(u.hostname)) return null;
    return d;
  } catch(e){ return null; }
}

function mmcCasoOlvidar(){
  try { localStorage.removeItem(MMC_CASO_KEY); } catch(e){}
  mmcMiCaso();
}

function mmcMiCaso(){
  var cajas = document.querySelectorAll("[data-mi-caso]");
  if (!cajas.length) return;
  var d = MARCA_MMC ? mmcCasoLeer() : null;
  for (var i=0;i<cajas.length;i++){
    var c = cajas[i];
    c.textContent = "";
    if (!d){ c.hidden = true; continue; }
    c.hidden = false;

    var et = document.createElement("span");
    et.className = "mmc-mio-et";
    et.textContent = t("mmc.mio.t");
    c.appendChild(et);

    var num = document.createElement("p");
    num.className = "mmc-mio-num";
    num.textContent = d.numero;
    c.appendChild(num);

    var fila = document.createElement("div");
    fila.className = "mmc-mio-fila";
    var abrir = document.createElement("a");
    abrir.className = "btn btn-g";
    abrir.setAttribute("href", d.enlace);
    abrir.textContent = t("mmc.mio.abrir");
    fila.appendChild(abrir);
    var olv = document.createElement("button");
    olv.type = "button";
    olv.className = "btn btn-o";
    olv.setAttribute("data-act", "mmcCasoOlvidar()");
    olv.textContent = t("mmc.mio.olvidar");
    fila.appendChild(olv);
    c.appendChild(fila);

    var nota = document.createElement("p");
    nota.className = "mmc-mio-nota";
    nota.textContent = t("mmc.mio.nota");
    c.appendChild(nota);
  }
}

function mmcWhatsApp(){
  if (!MARCA_MMC) return;
  var fab = document.querySelector("a.wa");
  if (fab) fab.href = "https://wa.me/573153305028?text=" + encodeURIComponent(t("mmc.wa.texto"));
  /* El de «perdí mi enlace» lleva su propio texto, y pide lo que el equipo
     necesita para encontrarla: nombre y barrio. Mismo motivo que el flotante
     para reponerlo aquí — el href no lleva `data-i18n`. */
  var per = document.getElementById("mmc-perdido-wa");
  if (per) per.href = "https://wa.me/573153305028?text=" + encodeURIComponent(t("mmc.perdido.texto"));
}

/* ===== Banco público de casas =====
   Lo que el servidor manda ya viene filtrado —sin fotos, sin nota libre, sin
   contacto— así que aquí no hay que decidir nada sobre privacidad: solo pintar.
   Aun así todo pasa por escapeHtml: el sector lo escribió una familia. */
/* CAJAS QUE SE DESPLAZAN Y QUE EL TECLADO NO PODIA ALCANZAR.

   `.med-tw` lleva `overflow-x:auto` y su tabla `min-width:560px`, asi que en un
   telefono de 375 px la del banco publico se desplaza: 560 de ancho en una caja
   de 327. El patron es el correcto —la que scrollea es la caja, el body nunca—
   pero faltaba la otra mitad: el div NO tiene `tabindex` y dentro de la tabla no
   hay ni un elemento enfocable, asi que el Tab nunca entra ahi. Con teclado no
   habia forma de moverla, y la ultima columna —PRIORIDAD, la que dice cuanta
   prisa corre— quedaba inalcanzable sin raton ni dedo. Medido el 1 sep 2026 a
   375 px: `scrollWidth` 560, `clientWidth` 327, `tabindex` null, cero
   enfocables dentro. Es WCAG 2.1.1, y el arreglo es el que documenta la propia
   WAI para regiones desplazables: `tabindex="0"` + `role="region"` + nombre.

   SOLO LA QUE DESBORDA DE VERDAD. Una tabla que cabe no debe ser una parada de
   tabulacion: una parada que no hace nada tambien estorba a quien tabula. Por
   eso se re-evalua cuando cambia el ancho —girar el telefono cambia la
   respuesta— y se quitan los atributos cuando ya cabe. */
function cajasDesplazables(){
  document.querySelectorAll(".med-tw").forEach(function(c){
    /* +1 por el redondeo de subpixeles: sin el margen, una caja que cabe justo
       se marcaba como desplazable en algunos anchos. */
    if (c.scrollWidth > c.clientWidth + 1){
      c.setAttribute("tabindex", "0");
      c.setAttribute("role", "region");
      c.setAttribute("aria-label", t("tbl.region"));
    } else {
      c.removeAttribute("tabindex");
      c.removeAttribute("role");
      c.removeAttribute("aria-label");
    }
  });
}

var CAJAS_T = null;
window.addEventListener("resize", function(){
  /* Es el primer listener de resize del archivo, y esta aqui por una razon
     concreta: si desborda o no depende del ancho, asi que girar el telefono
     puede convertir una tabla alcanzable en una inalcanzable y al reves. Con
     freno, porque el resize dispara decenas de veces por gesto. */
  clearTimeout(CAJAS_T);
  CAJAS_T = setTimeout(cajasDesplazables, 150);
  /* Y la franja del idioma, si esta puesta: su `top` se midio con la barra de
     antes, y la barra no mide lo mismo girando el telefono. */
  var lf = document.getElementById("lang-fallo");
  if (lf && lf.style.display === "block") avisoIdioma(true);
});

/* ===== Mi caso: en qué va, y cómo agregar fotos =====
   La contraparte de `inevaluable`. El ingeniero podía decir «con esto no puedo
   evaluar, mándenme tal foto» y esa petición no tenía dónde aterrizar: el
   formulario solo crea casos nuevos, así que la familia no tenía forma de
   sumar nada al suyo. El servidor SÍ aceptaba fotos nuevas contra el token —
   lo que faltaba era la pantalla.

   Se llega por `/caso/<numero>?t=<token>`, igual que `/gracias?id=…`: una ruta
   con path que el fallback de SPA sirve como index.html y que se enruta aquí a
   mano. El token nunca se guarda ni se manda a ningún otro lado: vive en la
   URL que la familia ya tiene. */
/* `total`, `hechas` y `fallidas` son lo que permite decir la verdad al final.
   Antes no existían y el cierre era siempre «listo», llegaran las fotos o no. */
var MC = { caso: null, token: null, cola: [], tope: 20, queda: null, total: 0, hechas: 0, fallidas: 0 };

function mcArranca(){
  var m = location.pathname.match(/^\/caso\/(CV-\d{4}-\d{6})\/?$/i);
  if (!m) return false;
  MC.caso = m[1].toUpperCase();
  MC.token = new URLSearchParams(location.search).get("t") || "";
  return true;
}

/* ===== CÓDIGO POR RUTA: lo que no hace falta para abrir la portada =====
   app.js pesaba 513 KB (≈160 KB por la red) y TODO se descargaba y se compilaba
   en la primera visita, también en un teléfono con datos que solo venía a ver
   la portada o el formulario de Social Fest. Tres bloques grandes, que solo usan
   rutas concretas, viven ahora en archivos aparte y se piden al entrar a esas
   rutas (13 oct 2026):

     js/mmc.js      Mira Mi Casa: #vivienda, #casas, #ingenieros, #apadrinar, /caso/<n>
     js/pago.js     la salida a Wompi/PayPal (#donar), /gracias, la membresía por PayPal (#membresias)
     js/impacto.js  galería y mapa de #impacto

   NO HAY EMPAQUETADOR, a propósito: son scripts clásicos que definen sus
   funciones como globales, igual que cuando estaban aquí. El diccionario ES se
   queda en app.js. Lo que se llama desde aquí hacia esos archivos pasa por
   `moduloListo` (si no ha llegado, no hay nada pintado que tocar), por
   `alEntrarRuta` (lo que antes hacía `go` al entrar) o por `ACT_DIFERIDAS`
   (los botones).

   CACHÉ: /js/* va `immutable` un año, como app.js (ver _headers). Por eso cada
   archivo lleva su md5 (8 caracteres) en MODULOS_V, y el check #27 del gate
   falla si no coincide. Cambiar js/x.js = cambiar su hash aquí = cambia app.js
   = cambia el `?v=` de index.html. */
var MODULOS_V = { mmc: "d5cdfa6c", pago: "f439139f", impacto: "15291bc8", regalos: "818f4e3b", apadrinamiento: "ee8b6468", proyectos: "bc13a987" };
var MODULOS_RUTA = { vivienda: "mmc", caso: "mmc", casas: "mmc", ingenieros: "mmc", apadrinar: "mmc",
                     donar: "pago", membresias: "pago", gracias: "pago",
                     impacto: "impacto", regalos: "regalos", apadrinamiento: "apadrinamiento",
                     proyectos: "proyectos" };
var MODULOS_LISTOS = {};
var MODULOS_PIDIENDO = {};
function moduloListo(n){ return MODULOS_LISTOS[n] === true; }
/* Una sola petición por archivo aunque lo pidan la ruta y un botón a la vez.
   Si falla (la red de una zona con media torre caída), se olvida la promesa y
   el script roto, para que el siguiente intento vuelva a pedirlo de verdad. */
function cargarModulo(n){
  if (!MODULOS_V[n]) return Promise.reject(new Error("módulo desconocido: " + n));
  if (moduloListo(n)) return Promise.resolve();
  if (MODULOS_PIDIENDO[n]) return MODULOS_PIDIENDO[n];
  MODULOS_PIDIENDO[n] = new Promise(function(ok, mal){
    var s = document.createElement("script");
    s.src = "/js/" + n + ".js?v=" + MODULOS_V[n];
    s.onload = function(){ MODULOS_LISTOS[n] = true; ok(); };
    s.onerror = function(){
      MODULOS_PIDIENDO[n] = null;
      if (s.parentNode) s.parentNode.removeChild(s);
      console.error("No se pudo cargar /js/" + n + ".js");
      mal(new Error("no cargó " + n));
    };
    document.head.appendChild(s);
  });
  return MODULOS_PIDIENDO[n];
}
/* SI EL ARCHIVO NO LLEGA, SE DICE. Antes todo venía en app.js: si la página
   abría, sus botones funcionaban. Ahora un botón de #donar depende de una
   segunda petición, y con mala señal puede fallar; sin este aviso el clic no
   haría nada y nadie sabría por qué —la regla de esta casa: «no pude» no es lo
   mismo que «no pasa nada»—. Solo lo disparan la ruta y los botones, nunca la
   precarga silenciosa de Mira Mi Casa. Mismo estilo que el aviso del inglés,
   pero en su propio elemento: así ninguno pisa el texto del otro. */
var AVISO_MODULO_T = null;
function avisoModulo(){
  var f = document.getElementById("mod-fallo");
  if (!f){
    f = document.createElement("p");
    f.id = "mod-fallo";
    f.className = "lang-fallo";
    f.setAttribute("role", "status");
    f.setAttribute("aria-live", "polite");
    document.body.appendChild(f);
  }
  var nav = document.querySelector("nav");
  f.style.top = (nav ? nav.getBoundingClientRect().height : 0) + "px";
  f.textContent = t("mod.fallo");
  f.style.display = "block";
  clearTimeout(AVISO_MODULO_T);
  AVISO_MODULO_T = setTimeout(function(){ f.style.display = "none"; }, 8000);
}
/* Con el archivo ya cargado corre en el acto, igual que antes dentro de `go`;
   si no, cuando llegue, y solo si la persona sigue en esa ruta. */
function conModulo(n, fn){
  if (moduloListo(n)){ fn(); return; }
  cargarModulo(n).then(fn, avisoModulo);
}
/* EL MAPA DE ODS DE LA RED (#hub, ítem 47). Se pide una vez al entrar a la
   ruta y se repinta al cambiar de idioma. Los nombres de las fundaciones
   vienen de la API: entran con escapeHtml. Solo salen los ODS que alguna
   fundación marcó: un ODS vacío se leía como que la red no hace ese trabajo,
   cuando solo significa que nadie lo ha marcado en el portal. */
var ODSR = null, ODSR_PIDIENDO = false;
function odsRedCargar(){
  if (ODSR) { odsRedPinta(); return; }
  if (ODSR_PIDIENDO) return;
  ODSR_PIDIENDO = true;
  fetch("/api/ods-red").then(function(r){ if (!r.ok) throw 0; return r.json(); })
    .then(function(d){ ODSR = d; ODSR_PIDIENDO = false; odsRedPinta(); })
    .catch(function(){ ODSR_PIDIENDO = false; });
}
function odsRedPinta(){
  var g = document.getElementById("odsr-grid");
  if (!g || !ODSR) return;
  if (!ODSR.fundaciones) { g.innerHTML = '<p class="mu">' + escapeHtml(t("odsr.vacio")) + "</p>"; return; }
  var nom = (ODSR.nombres && ODSR.nombres[lang === "en" ? "en" : "es"]) || [];
  g.innerHTML = ODSR.ods.filter(function(o){ return o.fundaciones.length; }).map(function(o){
    var f = o.fundaciones.length;
    return '<div class="odsr-t"><span class="odsr-n">' + o.n + '</span><span class="odsr-nom">' + escapeHtml(nom[o.n - 1] || "") + "</span>" +
      '<span class="odsr-c">' + escapeHtml(f === 1 ? t("odsr.f1") : t("odsr.fn").replace("{n}", f)) + "</span>" +
      '<span class="odsr-f">' + o.fundaciones.map(escapeHtml).join(" · ") + "</span>" +
      (o.unidades ? '<span class="odsr-u">' + escapeHtml(o.unidades === 1 ? t("odsr.u1") : t("odsr.un").replace("{n}", o.unidades)) + "</span>" : "") +
      "</div>";
  }).join("");
}
function alEntrarRuta(id){
  if (id === "hub") odsRedCargar();
  var n = MODULOS_RUTA[id];
  if (!n) return;
  conModulo(n, function(){
    if (currentRoute !== id) return;
    if (id === "impacto") initGallery();
    else if (id === "caso"){ if (MC.caso) mcPinta(); }
    else if (id === "casas") bcPinta();
    else if (id === "ingenieros") filaCargar();
    /* #mif-calc lo pintaba `postLang` al arrancar; ahora, al llegar el archivo. */
    else if (id === "membresias"){ try { miCalcula(); } catch(e){} }
    else if (id === "regalos") rgEntrar();
    else if (id === "apadrinamiento") apuEntrar();
    else if (id === "proyectos") pryEntrar();
  });
}

var ACT_FNS = {
  mbMonto:mbMonto, mbElegir:mbElegir, mbLibre:mbLibre, mbDestino:mbDestino,
  mmcCasoOlvidar:mmcCasoOlvidar,
  irASeccion:irASeccion, ffBorrar:ffBorrar,
  qjSalir:qjSalir,
  themeCycle:themeCycle, setLang:setLang, setCalcMode:setCalcMode, setCur:setCur, setFreq:setFreq,
  payMethod:payMethod, galeriaTodas:function(){ conModulo("impacto", function(){ galeriaTodas(); }); }, setQuick:setQuick, toggleFaq:toggleFaq,
  toggleDrop:toggleDrop, almaSend:almaSend, formSend:formSend,
  qjEnviar:qjEnviar, qjContacto:qjContacto, qjConsultar:qjConsultar,
  copyAccount:copyAccount, goComercios:goComercios, toggleDrawer:toggleDrawer, trackSearch:trackSearch,
  trackNoGuide:trackNoGuide, trackNoGuideSend:trackNoGuideSend, skipToContent:skipToContent,
  maRastrear:maRastrear,
  cinfIr:cinfIr, onSlider:onSlider, onManual:onManual, onNote:onNote, setProject:setProject, donarA:donarA,
  donarBrigada:donarBrigada, allySubmit:allySubmit, allySector:allySector,
  volSubmit:volSubmit, volNivel:volNivel, ofSubmit:ofSubmit, repSubmit:repSubmit, repMonto:repMonto,
  fundSubmit:fundSubmit, fundOtra:fundOtra, fundPers:fundPers, fundRol:fundRol, irAFormFund:irAFormFund,
  /* `miSubmit` y `miCalcula` (la membresia internacional) estuvieron fuera de
     esta lista y el boton «Continuar a PayPal» no hacia NADA: la delegacion solo
     invoca funciones registradas, a proposito y sin eval. Es la clase de fallo
     que no da error en consola — simplemente no pasa. Hoy viven en js/pago.js y
     estan registradas en ACT_DIFERIDAS, aqui abajo. */
  setPagoVia:setPagoVia, payPpSalida:payPpSalida,
  irAVoluntariadoBrigada:irAVoluntariadoBrigada,
  volEdad:volEdad, volIrForm:volIrForm, irAAliadosVoluntariado:irAAliadosVoluntariado, irAAliadosGratitud:irAAliadosGratitud,
  sfIr:sfIr, sfFund:sfFund, sfPro:sfPro, sfSubmit:sfSubmit, asisSubmit:asisSubmit,
  allyServ:allyServ, allyGrat:allyGrat, focusActivePage:focusActivePage,
  almaIntroCerrar:almaIntroCerrar, almaPregunta:almaPregunta, almaIr:almaIr,
  openLightbox:openLightbox, fichaImpCalc:fichaImpCalc, fichaImpUnidad:fichaImpUnidad, donarDesdeFicha:donarDesdeFicha, shareFicha:shareFicha, closeGalLb:closeGalLb,
  stepLightbox:stepLightbox, almaAsk:almaAsk, openComercioLb:openComercioLb, almaPanel:almaPanel
};
/* LAS ACCIONES QUE VIVEN EN UN ARCHIVO APARTE (código por ruta, 13 oct 2026).
   Su función no existe hasta que llega js/<archivo>.js, así que no pueden ir en
   ACT_FNS —que se arma al cargar app.js—. Aquí va a qué archivo pertenece cada
   una; `runAct` la busca en `window` cuando el archivo ya está, y si todavía
   no, lo pide y la llama al llegar. El check #12 del gate cuenta estas como
   registradas, y el #27 comprueba que cada una exista en su archivo. */
var ACT_DIFERIDAS = {
  cvPaso:"mmc", cvEnviar:"mmc", cvCopiar:"mmc", cvReintentar:"mmc", mcReintentar:"mmc", mcEnviar:"mmc", bcPaso:"mmc", ingSubmit:"mmc", ingEsp:"mmc", apSubmit:"mmc", apQuien:"mmc",
  irAPagar:"pago", payCert:"pago", miSubmit:"pago", miCalcula:"pago", miElegir:"pago",
  closeLightbox:"impacto", lbStep:"impacto",
  rgFiltro:"regalos", rgToggle:"regalos", rgQuitar:"regalos", rgMas:"regalos", rgVia:"regalos", rgCert:"regalos",
  rgPagar:"regalos", rgIrAPagar:"regalos", rgCartaCuenta:"regalos", rgVideo:"regalos", rgVideoQuitar:"regalos",
  rgSegGuardar:"regalos", rgCompartir:"regalos", rgEspera:"regalos", rgRapido:"regalos", rgRapidoN:"regalos", rgRapidoPagar:"regalos", rgRapidoOtras:"regalos", rgBolsa:"regalos", rgGuajira:"regalos", rgFoto:"regalos", rgCopiar:"regalos", rgComprobante:"regalos",
  apuCalcula:"apadrinamiento", apuInteres:"apadrinamiento"
};
function runAct(spec, el, ev){
  var m = /^(\w+)\((.*)\)$/.exec((spec||"").trim());
  if (!m) return;
  var fn = ACT_FNS[m[1]];
  var mod = !fn && ACT_DIFERIDAS[m[1]];
  if (!fn && !mod) return;
  var raw = m[2].trim();
  var args = raw==="" ? [] : raw.split(",").map(function(a){
    a=a.trim();
    if (a==="this") return el;
    if (a==="this.value") return el.value;
    if (a==="this.textContent") return el.textContent;
    if (a==="event") return ev;
    // Sin esto, "false" llegaba como cadena — que es verdadera. Cualquier
    // data-act con un booleano hacía lo contrario de lo que decía.
    if (a==="true") return true;
    if (a==="false") return false;
    if (/^-?\d+$/.test(a)) return parseInt(a,10);
    return a.replace(/^['"]|['"]$/g,"");
  });
  /* Con el archivo ya cargado —lo normal: la ruta que muestra el botón lo pidió
     al entrar— la llamada es síncrona, igual que antes. Solo si alguien pulsa
     antes de que llegue se espera; los envíos ya hicieron `preventDefault`. */
  if (mod){
    if (moduloListo(mod)) fn = window[m[1]];
    else return void cargarModulo(mod).then(function(){ return window[m[1]].apply(null, args); }, avisoModulo);
  }
  return fn.apply(null, args);
}
// El 404 no se publica en el HTML: vive en <template id="tpl-e404"> y se monta la
// primera vez que una ruta inexistente lo necesita. Ver el comentario en index.html.
function ensureE404(){
  var el = document.getElementById("page-e404");
  if (el) return el;
  var tpl = document.getElementById("tpl-e404");
  if (!tpl || !tpl.content || !tpl.content.firstElementChild) return null;
  el = tpl.content.firstElementChild.cloneNode(true);
  document.body.insertBefore(el, tpl);
  // Hidratar al idioma vigente; a partir de aquí applyLang() ya lo alcanza solo.
  var ns = el.querySelectorAll("[data-i18n]");
  for (var i=0;i<ns.length;i++){
    var n = ns[i], v = t(n.getAttribute("data-i18n"));
    if (n.hasAttribute("data-i18n-attr")) n.getAttribute("data-i18n-attr").split(",").forEach(function(a){ a=a.trim(); if(a) n.setAttribute(a,v); });
    else n.textContent = v;
  }
  return el;
}
/* LA FRANJA DE CONFIANZA se escribe una vez, en <template id="tpl-franja">, y
   aquí se copia en cada <div data-franja> (Donar y Hazte miembro). Corre al
   arrancar, ANTES del primer applyLang: así el recorrido de los data-i18n ya
   alcanza las copias y cambian de idioma solas, sin repintar nada.
   LA TIRA (<template id="tpl-tira">, 17 oct 2026) va por el mismo camino: es la
   fila corta que acompaña a los botones que llevan A Donar; la franja, con sus
   enlaces, es la del punto de pago. */
function montarFranjas(){
  [["tpl-franja", "[data-franja]"], ["tpl-tira", "[data-tira]"]].forEach(function(par){
    var tpl = document.getElementById(par[0]);
    if (!tpl || !tpl.content) return;
    var slots = document.querySelectorAll(par[1]);
    for (var i=0;i<slots.length;i++){
      if (!slots[i].firstElementChild) slots[i].appendChild(tpl.content.cloneNode(true));
    }
  });
}
/* La tira para lo que se pinta con `t()` y no pasa por montarFranjas (la ficha
   de una fundación). Las claves salen de la MISMA plantilla, para que las dos
   no puedan decir cosas distintas. */
function tiraHtml(){
  var tpl = document.getElementById("tpl-tira");
  if (!tpl || !tpl.content) return "";
  var ks = tpl.content.querySelectorAll("[data-i18n]"), li = "";
  for (var i=0;i<ks.length;i++) li += "<li>"+escapeHtml(t(ks[i].getAttribute("data-i18n")))+"</li>";
  return '<div class="tira-papel"><ul class="confianza">'+li+"</ul></div>";
}
function go(id, fromPop){
  /* En el subdominio de Mira Mi Casa solo existen sus rutas; el resto se manda
     al dominio de la fundación en vez de mostrar un 404. */
  if (mmcRuta(id)) return false;
  /* Y al revés: el triaje ya no vive en el dominio de la fundación. */
  if (triajeRuta(id)) return false;
  // #alma quedó como alias: ALMA ya no es una página sino un panel. Los enlaces
  // viejos aterrizan en #impactos y abren el panel, así ninguno queda roto.
  var abrirAlma = (id === "alma");
  if (abrirAlma) id = "impactos";
  /* La página puede no venir en este documento (ver `paginaEnOtraCarga`). */
  if (!document.getElementById("page-"+id) && paginaEnOtraCarga(id, fromPop)) return false;
  var pages = document.querySelectorAll(".page");
  for (var i=0;i<pages.length;i++) pages[i].classList.remove("active");
  var target = document.getElementById("page-"+id);
  if (!target && id.indexOf("fundacion/")===0){
    target = document.getElementById("page-ficha");
    if (target) renderFicha(id.split("/")[1]);
  }
  if (!target && id.indexOf("comercio/")===0){
    target = document.getElementById("page-comercio");
    if (target) renderComercio(id.split("/")[1]);
  }
  if (!target && id.indexOf("empresa/")===0){
    target = document.getElementById("page-empresa");
    if (target) renderEmpresa(id.split("/")[1]);
  }
  if (!target){ id = "e404"; target = ensureE404(); }
  if (!target){ id = "inicio"; target = document.getElementById("page-inicio"); }
  target.classList.add("active");
  /* La marca que puso el script en línea del <head> para no pintar la portada
     antes de tiempo (ver index.html). Desde aquí manda `.active`. */
  document.documentElement.removeAttribute("data-ruta");
  currentRoute = id;
  if (soloRegalos(lang) && id !== "regalos") setLang("en");
  /* LA DIRECCIÓN SE QUEDA COMO ES (16 nov 2026). Antes /donar se reescribía a
     /#donar al cargar; como ahora cada dirección trae solo su página, copiar
     ese enlace abría la portada y obligaba a una segunda carga. En su propia
     dirección la página no lleva almohadilla; en cualquier otra, como siempre. */
  if (rutaDelPath() === id){
    if (location.hash) history[fromPop ? "replaceState" : "pushState"](null,"",location.pathname+location.search);
  } else if (location.hash !== "#"+id) history[fromPop ? "replaceState" : "pushState"](null,"","#"+id);
  applyRouteMeta(id);
  renderJourney(id);
  alEntrarRuta(id);
  almaIntroRuta(id);
  if (id==="brigada"){ pintarEntregas("brig-entregas", BRIGADA_DESTINO, true); }
  if (id==="socialfest"){ if (!desdeEmpresas()) marcarOrigenEvento("socialfest-2026"); sfHoy(); }
  if (id==="transparencia") pintarFechaImpresion();
  mmcMiCaso();

  window.scrollTo(0,0);
  if (!fromPop) focusActivePage();
  closeDrawer();
  initReveal();
  animateCounters();
  if (id==="inicio") updateLiveStats();
  if (id==="gratitud") renderGratitudComercios();
  if (abrirAlma) almaPanel(true);
  cajasDesplazables();
  return false;
}

/* ---------- nav scroll + drawer ---------- */
function onScroll(){
  var n = document.getElementById("nav");
  if (!n) return;
  n.classList.toggle("sol", window.scrollY > 30);
}
function toggleDrawer(){ var d=document.getElementById("nav-mobile"); var open=d.classList.toggle("open"); document.body.classList.toggle("menu-open", open); var b=document.querySelector(".burger"); if(b) b.setAttribute("aria-expanded", open?"true":"false"); }
function toggleDrop(btn){
  var drop=btn.parentNode; var isOpen=drop.classList.contains("open");
  document.querySelectorAll(".ndrop.open").forEach(function(d){ d.classList.remove("open"); var t=d.querySelector(".ndrop-t"); if(t) t.setAttribute("aria-expanded","false"); });
  if(!isOpen){ drop.classList.add("open"); btn.setAttribute("aria-expanded","true"); }
  return false;
}
document.addEventListener("click", function(e){
  if(!e.target.closest(".ndrop")) document.querySelectorAll(".ndrop.open").forEach(function(d){ d.classList.remove("open"); var t=d.querySelector(".ndrop-t"); if(t) t.setAttribute("aria-expanded","false"); });
});
document.addEventListener("keydown", function(e){
  if(e.key==="Escape") document.querySelectorAll(".ndrop.open").forEach(function(d){ d.classList.remove("open"); var t=d.querySelector(".ndrop-t"); if(t) t.setAttribute("aria-expanded","false"); });
});
/* `volverFoco` solo lo pide quien cierra el cajon SIN navegar —la tecla Escape—.
   En la navegacion NO se pide a proposito: ahi manda `focusActivePage()`, que
   acaba de mover el foco a la pagina nueva, y devolverlo al boton lo desharia. */
function closeDrawer(volverFoco){
  var d=document.getElementById("nav-mobile"); if(d) d.classList.remove("open");
  document.body.classList.remove("menu-open");
  var b=document.querySelector(".burger");
  if(b) b.setAttribute("aria-expanded","false");
  if(volverFoco && b && b.focus) b.focus();
}

/* EL FOCO NO PODIA SALIR DEL CAJON Y SI SALIA. Medido en ancho movil: el orden
   del DOM lleva bien el foco del boton a los 20 enlaces del menu, pero al pasar
   del ultimo («Contacto») la siguiente tabulacion cae en el contenido de la
   pagina, que el panel esta TAPANDO —comprobado con elementFromPoint—. O sea que
   quien navega con teclado o lector de pantalla acaba en enlaces que no puede
   ver, con el menu todavia abierto.

   Es la misma trampa que ya tienen ALMA y el lightbox; el cajon era el unico de
   los tres que no la tenia. El boton entra en el ciclo porque es el control que
   cierra: el cajon no tiene una «X» propia. */
document.addEventListener("keydown", function(e){
  if (e.key !== "Tab") return;
  var d = document.getElementById("nav-mobile");
  if (!d || !d.classList.contains("open")) return;
  /* GUARDA DEFENSIVA, y conviene decir exactamente lo que es. Protege del estado
     «cajon oculto pero con la clase open puesta» —girar una tableta con el menu
     abierto—, donde la lista podria quedarse solo con el boton y atrapar el
     tabulador ahi para siempre. Hoy ese estado NO ocurre: el cajon y el boton se
     ocultan en el mismo breakpoint, comprobado a 1400 px. Se deja porque cuesta
     una linea y ese dia dependeria de que dos reglas de CSS sigan de acuerdo.

     La visibilidad se mira con `getClientRects()` y NO con `offsetParent`: el
     cajon es `position:fixed`, y un elemento fijo tiene `offsetParent` null
     SIEMPRE, tambien cuando se ve. Escrito con offsetParent, esta misma guarda
     desactivaba la trampa entera en movil — pasó, y se cazo volviendo a correr
     la prueba del caso bueno despues de tocar el malo. */
  if (!d.getClientRects().length) return;
  var foc = Array.prototype.filter.call(d.querySelectorAll("a[href], button"),
    function(x){ return x.offsetParent !== null; });
  if (!foc.length) return;
  var b = document.querySelector(".burger");
  if (b && b.offsetParent !== null) foc.unshift(b);
  var first = foc[0], last = foc[foc.length-1], a = document.activeElement;
  if (e.shiftKey && a === first){ e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && a === last){ e.preventDefault(); first.focus(); }
  else if (foc.indexOf(a) === -1){ e.preventDefault(); first.focus(); }
});

/* ---------- reveal ---------- */
var revObserver;
function initReveal(){
  if (!revObserver){
    revObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); revObserver.unobserve(e.target);} });
    /* threshold 0 + margen inferior del 8% (auditoría 7 oct 2026). Con
       threshold:0.12 un bloque alto esperaba a que se viera el 12% de SU alto:
       la calculadora de #donar mide ~1.630 px en móvil, así que no aparecía
       hasta tener ~195 px en pantalla y dejaba una franja vacía bajo la
       cabecera a 375 × 812. Ahora todo se revela cuando su borde superior
       cruza el 92% de la ventana — para un bloque corriente es casi el mismo
       momento de antes; para uno alto deja de depender de su tamaño. */
    },{threshold:0, rootMargin:"0px 0px -8% 0px"});
  }
  document.querySelectorAll(".page.active .rv:not(.in)").forEach(function(el){ revObserver.observe(el); });
}

/* ---------- counters ---------- */
function animateCounters(){
  document.querySelectorAll(".page.active [data-count]").forEach(function(el){
    if (el.dataset.done) return;
    el.dataset.done = "1";
    var target = parseInt(el.getAttribute("data-count"),10);
    var suffix = el.getAttribute("data-suffix") || "";
    var start = null, dur = 1100;
    function step(ts){
      if (!start) start = ts;
      var p = Math.min((ts-start)/dur,1);
      el.textContent = Math.floor(p*target) + suffix;
      if (p<1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

/* ---------- calculator ---------- */
/* `freq:"u"` y no "m" (auditoria del 28 sep 2026): la calculadora abria en
   Mensual y cobraba UNA vez, mientras el debito automatico de verdad vive en
   /pago/metodo. Arranca en Unico; Mensual lleva alla. */
var calc = { cur:"COP", freq:"u", val:100000, mode:"ind", partnerId:"", projectId:"general", note:"" };
/* LA TASA LA TRAE EL SERVIDOR, de la TRM oficial. Este numero era 4200 y la TRM
   del 3 sep 2026 es 3140,55: un 34% de error en un dato con el que alguien decide
   cuanto donar.

   Se deja un valor inicial para que la calculadora tenga algo que mostrar en el
   primer pintado, pero se REEMPLAZA en cuanto responde `/api/trm` — y si no
   responde, la linea de equivalencia se esconde en vez de mentir.

   `TRM_INFO` guarda la fecha y la fuente porque una tasa sin fecha no se puede
   verificar, y aqui se publica lo que alguien pueda ir a comprobar. */
var USD_RATE = 3140.55;
var TRM_INFO = null;

function trmCarga(){
  return fetch("/api/trm").then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    if (!d || !d.trm) return null;
    USD_RATE = Number(d.trm);
    TRM_INFO = d;
    /* Se repinta lo que ya dependia del numero viejo. */
    try { setCur(calc.cur); } catch(e){}
    if (moduloListo("pago")){ try { miCalcula(); } catch(e){} }
    return d;
  }).catch(function(){ return null; });
}
var TIERS = [
  {min:0,  svg:'<svg class="ic-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-7"/><path d="M12 14c-.6-3-3.2-4.6-6.3-4 .3 3 2.6 4.8 6.3 4z"/></svg>', es:"Semilla", en:"Seed"},
  {min:50000, svg:'<svg class="ic-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-9"/><path d="M12 15c-.6-2.6-3-4-6-3.4.3 2.7 2.6 4.2 6 3.4z"/><path d="M12 13c.6-2.6 3-4 6-3.4-.3 2.7-2.6 4.2-6 3.4z"/></svg>', es:"Retoño",  en:"Sprout"},
  {min:120000, svg:'<svg class="ic-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22v-6"/><circle cx="12" cy="9.5" r="6"/></svg>', es:"Árbol",   en:"Tree"},
  {min:250000, svg:'<svg class="ic-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 22v-3M17 22v-3M12 22v-4"/><circle cx="7" cy="13" r="4"/><circle cx="17" cy="13" r="4"/><circle cx="12" cy="9" r="4.5"/></svg>', es:"Bosque",  en:"Forest"}
];
/* Equivalencias de impacto: se llenan con costos REALES de las fundaciones del Hub.
   Cada item: {es, esPl, en, enPl, cop} (singular/plural + costo COP de UNA unidad). Vacío = línea oculta.
   A futuro: con >1 unidad con costo defendible, añadir un selector de tipo de impacto (comida, resguardo, refugio, etc.). */
var IMPACT_UNITS = [
  { id:"ndf-plato", partner:"Fundación Niños del Futuro", cop:4000,
    es:"plato de comida", esPl:"platos de comida", en:"plate of food", enPl:"plates of food" }
  /* Futuro: { id:"x-kit", partner:"...", cop:NNNN, es:"kit escolar", esPl:"kits escolares", en:"school kit", enPl:"school kits" } */
];
function activeImpactUnit(){
  if (!IMPACT_UNITS.length) return null;
  // Si hay un proyecto elegido con unidad propia, esa manda.
  if (calc.projectId && calc.projectId !== "general"){
    for (var i=0;i<IMPACT_UNITS.length;i++){ if (IMPACT_UNITS[i].id===calc.projectId) return IMPACT_UNITS[i]; }
    /* Destino dirigido SIN costo propio: no hay equivalencia y no se presta la
       de otra fundación. Antes caía al primer ítem con costo, así que elegir la
       brigada mostraba «≈ 50 platos de comida» de Niños del Futuro: una cifra
       falsa sobre plata que va a comprar colchonetas y pañales. */
    return null;
  }
  // "Donde más se necesite" (fondo): usa la primera unidad como equivalencia de referencia.
  return IMPACT_UNITS[0];
}
function setImpactUnit(id){ calc.projectId = id; calcUpdate(); }

/* ---------- campaña abierta: Brigada de atención a emergencia ----------
   No es un proyecto de una fundación aliada, es una operación propia, así que no
   sale de partners.json y vive aquí, en un solo lugar.

   `destino` viaja en el campo `destino_id` del aporte, que hasta hoy solo
   guardaba ids de fundación. El prefijo `brigada-` reserva ese espacio de
   nombres para campañas propias y deja la consulta trivial:
   `WHERE destino_id LIKE 'brigada-%'`. Se prefirió esto a una columna nueva
   porque una migración más es otro despliegue que puede salir sin ella — y la
   emergencia fue ayer. */
var BRIGADA = {
  id: "brigada-emergencia",
  destino: "brigada-emergencia-2026-08"
};
function esBrigada(id){ return id === BRIGADA.id; }

/* MIRA MI CASA COMO DESTINO. Igual que la brigada: un destino REAL que no es
   una fundación aliada, así que no puede salir de `partners.json`.

   POR QUÉ NO ES UNA UNIDAD DE IMPACTO. Las unidades tienen costo contrastado
   —un plato, $4.000— y aquí no hay tal cosa: lo que cuesta reparar una casa
   depende de la casa. Publicar una cifra sería inventarla, y es justo lo que
   `#apadrinar` ya dice que no hace.

   Y NO FUERZA APORTE ÚNICO, a diferencia de la brigada. Aquella era una
   campaña con fecha de cierre; reparar viviendas no tiene una, así que un
   aporte mensual dirigido aquí es perfectamente coherente. */
var MMC_DESTINO = {
  id: "miramicasa-reparacion",
  destino: "miramicasa-reparacion"
};
function esMMC(id){ return id === MMC_DESTINO.id; }

/* Los destinos que NO son una fundación aliada, en un solo sitio. Antes la
   brigada se comprobaba con `esBrigada` en cinco puntos distintos y añadir un
   segundo destino habría significado añadir un segundo `if` en los cinco — y
   olvidarse de uno hace que el aporte caiga en `fondo` sin que nada avise.
   Devuelve la cadena que espera la API, o null si el destino es una aliada o
   el fondo general. */
function destinoNoAliado(id){
  if (esBrigada(id)) return BRIGADA.destino;
  if (CAMP_DEST[id]) return CAMP_DEST[id].destino;
  if (esMMC(id)) return MMC_DESTINO.destino;
  return null;
}

/* Construye el selector fundación → proyecto a partir de partners.json.
   Cada <option> lleva el id de la unidad de impacto (o 'general' para el fondo). */
/* Las <option> de los destinos, para la calculadora (`conBrigada`) y para la
   membresia (sin ella: ver `buildMbDestino`). El texto del fondo general sale
   del diccionario y ya no de un ternario en linea, porque ahora lo leen dos
   selectores y la membresia lo muestra tambien en su resumen. */
function opcionesDestino(conBrigada){
  var partners = (PARTNERS_DATA || PARTNERS_FALLBACK).filter(function(p){ return p.type==="foundation" && p.impactUnits && p.impactUnits.length; });
  var general = '<option value="general" data-partner="">'+escapeHtml(t("membres.cta.dest.general"))+'</option>';
  var html = "";
  if (conBrigada){
    /* La brigada va de primera y en su propio grupo: es lo urgente, y mezclarla
       entre los programas de las fundaciones la escondería. `general` sigue siendo
       el valor por defecto — quien llama lo fija con sel.value. */
    html = '<optgroup label="'+escapeHtml(t("calc.dest.emergencia"))+'">' +
           '<option value="'+MMC_DESTINO.id+'" data-partner="">'+escapeHtml(t("mmc.donar.opcion"))+'</option>' +
           '</optgroup>' + general;
  } else {
    html = general +
           '<optgroup label="'+escapeHtml(t("calc.dest.emergencia"))+'">' +
           '<option value="'+MMC_DESTINO.id+'" data-partner="">'+escapeHtml(t("mmc.donar.opcion"))+'</option>' +
           '</optgroup>';
  }
  for (var i=0;i<partners.length;i++){
    var p = partners[i];
    html += '<optgroup label="'+escapeHtml(p.name)+'">';
    for (var k=0;k<p.impactUnits.length;k++){
      var u = p.impactUnits[k];
      html += '<option value="'+escapeHtml(u.id)+'" data-partner="'+escapeHtml(p.id)+'">'+escapeHtml(progNombre(u))+'</option>';
    }
    html += '</optgroup>';
  }
  return html;
}
/* ---------- LA CALCULADORA COMO INFORME (20 nov 2026) ----------
   Antes era un <select> con optgroups; ahora es una lista con radios, filtrable
   por tema, y cada línea dice lo que alcanza el monto en ese programa. El estado
   sigue en `calc` (projectId, partnerId, val, freq, cur): es lo único que lee
   js/pago.js, así que el cobro no cambió.

   Los destinos especiales (fondo general, brigada, Mira Mi Casa) no salen de
   partners.json; las unidades sí, con su `tema`. Una unidad sin tema sale en
   «Todos» y no en ningún filtro: se le pone el tema en partners.json. */
var CALC_TEMAS = ["alimentacion","educacion","agua","emergencias"];
var CALC_DEST = [], CALC_POR_ID = Object.create(null);
var CINF = { filtro:"todos", plegado:false, err:false, aviso:"", sugerido:0, toco:false, ultimaN:"", tAnuncio:0 };
var CINF_MIN = 5000, CINF_MAX = 20000000, CINF_UMBRAL = 10000000;

function cinfSinParen(s){ return String(s||"").replace(/\s*\([^)]*\)\s*$/,""); }
/* El «+ 0.001»: 12 dólares se guardan como 40.639 pesos, y al volver daban
   11,99994; sin él se mostraban 11 y se cobraban 12. */
function cinfMiles(n){ return Math.floor(n + 0.001).toLocaleString(lang==="en" ? "en-US" : "es-CO"); }
/* `cinfCorto` es para donde la moneda ya está dicha al lado (las columnas y los
   montos sugeridos); en el resto, en inglés, los pesos llevan «COP». */
function cinfCorto(cop){ return calc.cur === "USD" ? "US$" + cinfMiles(cop / USD_RATE) : "$" + cinfMiles(cop); }
function cinfMon(){ return (lang === "en" && calc.cur !== "USD") ? "COP" : ""; }
function cinfFmt(cop){ return cinfCorto(cop) + (cinfMon() ? " " + cinfMon() : ""); }
function cinfUnidad(u, n){
  var s = (lang==="en") ? (u.en||u.es) : u.es, p = (lang==="en") ? (u.enPl||u.en||u.es) : (u.esPl||u.es);
  s = cinfSinParen(s); p = cinfSinParen(p);
  s = s.charAt(0).toLowerCase() + s.slice(1); p = p.charAt(0).toLowerCase() + p.slice(1);
  return n === 1 ? s : p;
}
/* La lista va AGRUPADA POR QUIEN EJECUTA (24 nov 2026, pedido de Sebas): primero
   Give&Grow (fondo general, brigada, Mira Mi Casa) y después cada fundación en
   orden alfabético, con su logo, su nombre y su frase. Cada programa lleva su
   logo propio si la fundación lo publicó en `profile.programs[].logo`; si no,
   el de la fundación. */
var CALC_GRUPOS = [];
/* EL NOMBRE DE UN PROGRAMA, en sus dos usos. `progGuardado` es el que viaja con
   el aporte (recibo, certificado, actas): siempre el de la fundación.
   `progNombre` es el de la pantalla: en inglés usa `projectEn` si lo hay, que
   solo lo llevan los nombres comunes («Becas»); los propios no se traducen. */
function progGuardado(u){ return u.project || cinfSinParen(u[lang]||u.es); }
function progNombre(u){ return (lang === "en" && u.projectEn) || progGuardado(u); }
/* Lo mismo para los programas y las líneas de la ficha, con `nameEn`. */
function progFicha(g){ return g ? (lang === "en" && g.nameEn) || redTxt(g.name) : ""; }
function cinfLogoPrograma(p, u){
  var progs = (p.profile && p.profile.programs) || [], nom = String(u.project || "").toLowerCase();
  for (var i=0;i<progs.length;i++){
    var n = progs[i] && progs[i].name, nn = String(typeof n === "string" ? n : (n && (n.es || n.en)) || "").toLowerCase();
    if (nom && nn === nom && progs[i].logo) return progs[i].logo;
  }
  return (p.logo && canShowLogo(p)) ? p.logo : "";
}
function cinfDestinos(){
  var d = [], gg = "/img/icon/gg-192.png";
  CALC_GRUPOS = [{ id:"gg", nombre:t("calc.gg.nombre"), frase:t("calc.gg.frase"), logo:gg }];
  d.push({ id:"general", grupo:"gg", logo:gg, tema:null, nombre:t("calc.dest.general"), sub:t("calc.dest.general.desc"), para:t("calc.para.general"), partner:"" });
  /* La brigada YA NO RECIBE APORTES (1 dic 2026, decisión de Sebas): salió de
     aquí, del botón de su página y del reporte de transferencias. `BRIGADA` y
     `esBrigada` se quedan porque su página sigue mostrando sus actas.
     En su lugar, las CAMPAÑAS de data/proyectos.json con `calculadora.destino`:
     destino de pago real, aporte único, y se van solas al pasar su `hasta`. */
  CAMP_DEST = {};
  cinfCampanasDestino().forEach(function(c){
    CAMP_DEST[c.id] = c;
    d.push({ id:c.id, grupo:"gg", logo:gg, tema:null, nombre:c.nombre, sub:c.sub, para:t("calc.para").replace("{p}", c.nombre), partner:"" });
  });
  d.push({ id:MMC_DESTINO.id, grupo:"gg", logo:"/img/icon/mmc-192.png", tema:"emergencias", nombre:t("calc.dest.mmc"), sub:t("calc.dest.mmc.desc"), para:t("calc.para.mmc"), partner:"", sinCosto:t("calc.mmc.sincosto") });
  var ps = (PARTNERS_DATA || PARTNERS_FALLBACK || []).filter(function(p){ return p.type==="foundation" && p.impactUnits && p.impactUnits.length; })
             .sort(function(a,b){ return String(a.name).localeCompare(String(b.name), "es"); });
  for (var i=0;i<ps.length;i++){
    var p = ps[i], pr = p.profile || {}, n = 0;
    for (var k=0;k<p.impactUnits.length;k++){
      var u = p.impactUnits[k]; if (!u || !u.id || !(u.cop > 0)) continue;
      d.push({ id:u.id, grupo:p.id, logo:cinfLogoPrograma(p, u), tema:(CALC_TEMAS.indexOf(u.tema)>=0 ? u.tema : null),
               nombre:progNombre(u), fund:p.name, partner:p.id, u:u, cop:u.cop });
      n++;
    }
    if (n) CALC_GRUPOS.push({ id:p.id, nombre:p.name, frase:redTxt(pr.tagline) || redTxt(pr.badge), logo:(p.logo && canShowLogo(p)) ? p.logo : "" });
  }
  return d;
}
/* Índice de temas: una línea de texto, sin conteos. Solo los temas que tienen algo. */
function cinfIndice(cont, temas, actual, todosKey, alElegir){
  if (!cont) return;
  var h = '<span class="cinf-ver-et">'+escapeHtml(t("calc.ver"))+'</span>';
  var ops = [{id:"todos", n:t(todosKey)}].concat(temas.map(function(x){ return {id:x, n:t("tema."+x)}; }));
  ops.forEach(function(o,i){
    h += '<span class="cinf-ver-i">'+(i?'<span class="cinf-sep" aria-hidden="true">·</span>':'')
      + '<button type="button" data-t="'+o.id+'" aria-pressed="'+(o.id===actual?"true":"false")+'">'+escapeHtml(o.n)+'</button></span>';
  });
  cont.innerHTML = h;
  cont.onclick = function(e){ var b = e.target.closest("button[data-t]"); if (b) alElegir(b.getAttribute("data-t")); };
}
/* LAS CAMPAÑAS DE GIVE&GROW EN LA CALCULADORA (1 dic 2026, pedido de Sebas).
   Salen de data/proyectos.json, la misma fuente de «Nuestros proyectos»: una
   campaña ACTIVA (y con su `hasta` sin pasar) que trae `calculadora` se pinta
   como un bloque dentro del grupo de Give&Grow, arriba de los destinos.

   NO ES UN DESTINO DE PAGO, a propósito. Regalos tiene su propio flujo —se
   escoge a un niño, o se aporta a la bolsa común— con su pedido, su guía y su
   seguimiento; meterlo en el cobro de la calculadora sería un segundo camino
   para el mismo dinero. El bloque lleva a la página de la campaña, y el botón
   con `monto_param` se lleva el monto en pesos ya escrito. */
var PROY_DATA = null, PROY_PROMISE = null, CAMP_DEST = {};
/* Las campañas activas que son DESTINO de pago en la calculadora. */
function cinfCampanasDestino(){
  if (!PROY_DATA) return [];
  var hoy = cinfHoyCO(), txt = function(o){ return o ? (o[lang] || o.es || "") : ""; };
  return PROY_DATA.filter(function(p){
    return p.publicado !== false && p.estado === "activa" && p.hasta && hoy <= p.hasta &&
           p.calculadora && /^[a-z0-9][a-z0-9-]{2,59}$/.test(p.calculadora.destino || "");
  }).map(function(p){
    return { id:p.calculadora.destino, destino:p.calculadora.destino, nombre:txt(p.calculadora.nombre) || txt(p.nombre),
             sub:txt(p.calculadora.texto), hasta:p.hasta };
  });
}
function esCampanaCalc(id){ return esBrigada(id) || !!CAMP_DEST[id]; }
function loadProyectos(){
  if (PROY_DATA) return Promise.resolve(PROY_DATA);
  if (PROY_PROMISE) return PROY_PROMISE;
  PROY_PROMISE = fetch("/data/proyectos.json").then(function(r){ if (!r.ok) throw 0; return r.json(); })
    .then(function(j){ PROY_DATA = (j && j.proyectos) || []; return PROY_DATA; })
    .catch(function(){ PROY_PROMISE = null; return null; });
  return PROY_PROMISE;
}
function cinfHoyCO(){ return new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10); }
function cinfCampanas(led){
  if (!PROY_DATA){
    loadProyectos().then(function(P){ if (P) buildProjectSelect(); });
    return;
  }
  if (!led) return;
  var viejo = led.querySelector(".cinf-camps"); if (viejo) viejo.parentNode.removeChild(viejo);
  var cab = led.querySelector('.cinf-gr[data-grupo="gg"] .cinf-gr-cab');
  if (!cab) return;
  var hoy = cinfHoyCO(), txt = function(o){ return o ? (o[lang] || o.es || "") : ""; };
  var activas = PROY_DATA.filter(function(p){
    return p.publicado !== false && p.estado === "activa" && p.hasta && hoy <= p.hasta &&
           p.calculadora && !p.calculadora.destino && p.calculadora.botones && p.calculadora.botones.length;
  });
  if (!activas.length) return;
  var h = '<div class="cinf-camps">';
  activas.forEach(function(p){
    var f = new Date(p.hasta + "T12:00:00Z").toLocaleDateString(lang === "en" ? "en-US" : "es-CO", { day:"numeric", month:"long", timeZone:"UTC" });
    h += '<div class="cinf-camp"><p class="cinf-camp-est">' + escapeHtml(t("calc.camp.est").replace("{f}", f)) + '</p>'
      + '<p class="cinf-camp-t"><b>' + escapeHtml(txt(p.nombre)) + '</b><span>' + escapeHtml(txt(p.calculadora.texto)) + '</span></p>'
      + '<p class="cinf-camp-acc">';
    p.calculadora.botones.forEach(function(b, i){
      var href = String(b.href || "");
      if (!/^\/[a-z0-9-]/.test(href)) return;      // solo páginas del sitio
      h += '<button type="button" class="' + (i === 0 ? "btn btn-g" : "btn btn-o") + ' cinf-camp-b" data-camp-href="' + escapeHtml(href) + '"'
        + (b.monto_param ? ' data-camp-monto="' + escapeHtml(String(b.monto_param).replace(/[^a-z_]/g, "")) + '"' : "") + '>'
        + escapeHtml(txt(b.texto)) + '</button>';
    });
    h += '</p></div>';
  });
  h += '</div>';
  cab.insertAdjacentHTML("afterend", h);
  var bloque = led.querySelector(".cinf-camps");
  bloque.onclick = function(e){
    var b = e.target.closest("[data-camp-href]"); if (!b) return;
    e.stopPropagation();
    var url = b.getAttribute("data-camp-href"), prm = b.getAttribute("data-camp-monto");
    if (prm){
      /* Solo el monto en pesos: la bolsa de Regalos cobra en pesos por Wompi; si
         la calculadora está en dólares, se abre la bolsa sin monto y se elige allá. */
      var m = (calc.cur === "COP" && calc.val > 0) ? Math.round(calc.val) : 0;
      url += (url.indexOf("?") >= 0 ? "&" : "?") + prm + "=" + m;
    }
    /* El idioma de la pantalla viaja: /regalos lo lee de ?lang=. */
    if (typeof lang !== "undefined" && lang && lang !== "es") url += (url.indexOf("?") >= 0 ? "&" : "?") + "lang=" + encodeURIComponent(lang);
    location.assign(url);
  };
}
function buildProjectSelect(){
  /* La membresía se repinta en el mismo momento que la calculadora: las dos
     dependen de que `partners.json` haya llegado. */
  try { buildMbDestino(); } catch(e){}
  try { buildRepDestino(); } catch(e){}
  var led = document.getElementById("calc-ledger");
  if (!led) return;
  CALC_DEST = cinfDestinos(); CALC_POR_ID = Object.create(null);
  CALC_DEST.forEach(function(d){ CALC_POR_ID[d.id] = d; });
  if (!CALC_POR_ID[calc.projectId]) calc.projectId = "general";
  calc.partnerId = CALC_POR_ID[calc.projectId].partner || "";
  var temas = CALC_TEMAS.filter(function(x){ return CALC_DEST.some(function(d){ return d.tema === x; }); });
  if (CINF.filtro !== "todos" && temas.indexOf(CINF.filtro) < 0) CINF.filtro = "todos";
  cinfIndice(document.getElementById("calc-ver"), temas, CINF.filtro, "calc.todos", function(x){ CINF.filtro = x; CINF.plegado = false; cinfPintarLedger(); });
  var h = "";
  CALC_GRUPOS.forEach(function(g){
    var filas = CALC_DEST.filter(function(d){ return d.grupo === g.id; });
    if (!filas.length) return;
    h += '<div class="cinf-gr" data-grupo="'+escapeHtml(g.id)+'" role="group" aria-label="'+escapeHtml(g.nombre)+'">'
      + '<div class="cinf-gr-cab">' + (g.logo ? '<img class="cinf-gr-logo" src="'+escapeHtml(g.logo)+'" alt="" loading="lazy">' : '')
      + '<p class="cinf-gr-t"><b>'+escapeHtml(g.nombre)+'</b>' + (g.frase ? '<span>'+escapeHtml(g.frase)+'</span>' : '') + '</p></div>';
    filas.forEach(function(d){
      var sub = d.cop
        ? '<span class="cinf-num">'+escapeHtml(fmtCOP(d.cop))+'</span> ' + escapeHtml(t("calc.por").replace("{u}", cinfUnidad(d.u,1)))
          + (d.u.verificada ? ' · '+escapeHtml(t("calc.verificado")) : '')
        : escapeHtml(d.sub);
      h += '<label class="cinf-fila" data-id="'+escapeHtml(d.id)+'">'
        + '<input type="radio" name="calc-destino" value="'+escapeHtml(d.id)+'">'
        + (d.logo ? '<img class="cinf-fila-logo" src="'+escapeHtml(d.logo)+'" alt="" loading="lazy">' : '<span class="cinf-fila-logo" aria-hidden="true"></span>')
        + '<span class="cinf-prog"><b>'+escapeHtml(d.nombre)+'</b><span class="cinf-sub">'+sub+'</span></span>'
        + '<span class="cinf-alc"></span></label>';
    });
    h += '</div>';
  });
  led.innerHTML = h;
  cinfCampanas(led);
  led.onchange = function(e){ if (e.target && e.target.name === "calc-destino") setProject(e.target.value); };
  /* Elegir con el dedo o el ratón pliega la lista; con flechas no (detail 0), para no romper el teclado. */
  led.onclick = function(e){
    var f = e.target.closest(".cinf-fila");
    if (f && e.detail > 0 && e.target.tagName !== "INPUT"){ CINF.plegado = true; cinfPintarLedger(); cinfIr("calc-paso-dest"); }
  };
  var cb = document.getElementById("calc-cambiar");
  if (cb) cb.onclick = function(){
    CINF.plegado = false; cinfPintarLedger();
    var r = led.querySelector("input:checked"); if (r) r.focus({preventScroll:true});
    cinfIr("calc-paso-dest");
  };
  cinfPintarLedger();
  cinfPonerMonto();
  calcUpdate();
}
function cinfIr(id){
  var e = document.getElementById(id);
  var quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (e && e.scrollIntoView) e.scrollIntoView({behavior: quieto ? "auto" : "smooth", block:"start"});
}
function cinfPintarLedger(){
  var led = document.getElementById("calc-ledger"); if (!led) return;
  var ver = document.getElementById("calc-ver");
  if (ver) ver.querySelectorAll("button[data-t]").forEach(function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-t")===CINF.filtro ? "true" : "false"); });
  led.querySelectorAll(".cinf-fila").forEach(function(r){
    var d = CALC_POR_ID[r.getAttribute("data-id")]; if (!d) return;
    r.hidden = !(CINF.filtro === "todos" || d.tema === CINF.filtro);
    var sel = d.id === calc.projectId;
    r.classList.toggle("sel", sel); r.querySelector("input").checked = sel;
  });
  /* Un grupo sin líneas visibles se esconde; plegado, solo queda el del elegido. */
  led.querySelectorAll(".cinf-gr").forEach(function(g){
    var vis = g.querySelector(".cinf-fila:not([hidden])"), sel = g.querySelector(".cinf-fila.sel");
    g.hidden = !vis || (CINF.plegado && !sel);
  });
  var d = CALC_POR_ID[calc.projectId], av = document.getElementById("calc-l-aviso");
  if (av){
    if (d && CINF.filtro !== "todos" && d.tema !== CINF.filtro){
      av.innerHTML = escapeHtml(t("calc.sigue").replace("{p}", d.nombre)) + ' <button type="button" class="cinf-enlace" id="calc-ver-todos">'+escapeHtml(t("calc.vertodos"))+'</button>';
      av.hidden = false;
      document.getElementById("calc-ver-todos").onclick = function(){ CINF.filtro = "todos"; cinfPintarLedger(); };
    } else if (CINF.avisoD){ av.textContent = CINF.avisoD; av.hidden = false; }
    else { av.hidden = true; av.textContent = ""; }
  }
  var paso = document.getElementById("calc-paso-dest");
  if (paso) paso.classList.toggle("plegado", CINF.plegado);
}
/* El «para quién» de un destino sin costo por unidad. Un destino nuevo sin
   `para` (la campaña Sonrisas, 3 dic 2026) pintaba «undefined» justo donde la
   calculadora confirma a dónde va el dinero: ahora cae en «para <nombre>». */
function cinfPara(d){ return (d && d.para) || t("calc.para").replace("{p}", (d && d.nombre) || ""); }
function setProject(unitId){
  if (!CALC_POR_ID[unitId]) return;
  CINF.avisoD = "";
  calc.projectId = unitId;
  calc.partnerId = CALC_POR_ID[unitId].partner || "";
  CINF.toco = true;
  cinfPintarLedger();
  CINF.sugDe = null;
  /* setFreq ya llama a calcUpdate; llamarlo dos veces solo repinta de más. */
  if (esCampanaCalc(unitId) && calc.freq !== "u"){ setFreq("u"); return; }
  calcUpdate(true);
}
/* CTA de la ficha y de la red: abre la calculadora con ESE destino elegido.
   Con `cop` (viene de la ficha), aporte único por ese valor; sin él, el monto
   que ya estaba escrito se respeta. */
function donarA(unitId, cop){
  /* Las demás páginas se sirven solas, sin la calculadora: `go` recargaría y se
     perdían el programa y el monto. Ahí viajan en la dirección, que /donar lee. */
  if (!MARCA_MMC && !document.getElementById("page-donar")){
    var q = queryPara("donar");
    ["d", "f", "m"].forEach(function(k){ q.delete(k); });
    if (cop > 0){ q.set("f", "u"); q.set("m", String(Math.round(cop))); }
    if (unitId) q.set("d", unitId);
    location.assign("/donar?" + q.toString());
    return;
  }
  go("donar");
  Promise.all([loadPartners(), loadProyectos()]).then(function(){
    try { buildProjectSelect(); } catch(e){}
    if (cop > 0){
      calc.val = cop; cinfPonerMonto();
      if (calc.freq !== "u") setFreq("u");
    }
    if (!unitId || !CALC_POR_ID[unitId]){ calcUpdate(); return; }
    if (CINF.filtro !== "todos" && CALC_POR_ID[unitId].tema !== CINF.filtro) CINF.filtro = "todos";
    CINF.plegado = true;
    setProject(unitId);
    setTimeout(function(){ cinfIr("calc-paso-dest"); }, 60);
  });
}
/* Nombre legible del destino elegido, tal como debe leerse en el recibo y en el
   certificado. Es el que se GUARDA; en pantalla va `CALC_POR_ID[…].nombre`. */
function etiquetaDestino(){
  if (!calc.projectId || calc.projectId === "general") return null;
  if (esBrigada(calc.projectId)) return t("brigada.opcion");
  if (CAMP_DEST[calc.projectId]) return CAMP_DEST[calc.projectId].nombre;
  if (esMMC(calc.projectId)) return t("mmc.donar.opcion");
  var d = CALC_POR_ID[calc.projectId];
  if (d && d.u) return progGuardado(d.u);
  return calc.projectId;
}

/* Abre la calculadora con la brigada ya elegida. Es el destino del enlace
   corto #brigada, que es lo que se comparte en redes y en WhatsApp. */
function donarBrigada(){ donarA(BRIGADA.id); }

function onNote(v){
  calc.note = String(v).slice(0,280);
  setText("calc-msg-count", calc.note.length);
}

/* Borrador de donación: reúne todo lo que el donante eligió en la calculadora.
   Es la fuente única que consumirán (a) el motor de recibos y (b) el registro
   en base de datos, el día que el gateway de pago quede confirmado y conectado.
   Modo: 'dirigida' si eligió un proyecto; 'fondo' si eligió "donde más se necesite". */
function buildDonationDraft(){
  var u = activeImpactUnit();
  var dirigida = !!(calc.projectId && calc.projectId !== "general");
  var monthlyCop = (calc.freq==="a") ? calc.val/12 : calc.val;
  return {
    montoCOP: calc.val,
    moneda: calc.cur,
    frecuencia: calc.freq,                 // m | a | u
    modo: dirigida ? "dirigida" : "fondo",
    partnerId: dirigida ? (calc.partnerId||"") : "",
    proyecto: dirigida ? (u && (u.project || u.es)) : "",
    unidadId: dirigida ? calc.projectId : "",
    nota: calc.note || "",
    beneficioTributarioCOP: Math.round(calc.val*0.25),
    nivel: (function(){ var tt=TIERS[0]; for(var i=0;i<TIERS.length;i++){ if(monthlyCop>=TIERS[i].min) tt=TIERS[i]; } return tt.es; })()
  };
}
/* Disponible para el futuro flujo de pago/recibo sin reescribir la captura. */
window.ggDonationDraft = buildDonationDraft;
/* ---------- pago en línea (Wompi) ----------
   El navegador NO firma nada: manda la intención al Worker, que asigna la guía,
   guarda el aporte, calcula la firma con el secreto de integridad y devuelve la
   URL. Aquí solo se navega. Por eso el secreto nunca sale del servidor y la CSP
   no necesita una sola excepción: una navegación no la gobierna `form-action`. */
/* CON QUE PASARELA. Wompi cubre Colombia -PSE, Nequi, tarjeta- y PayPal cubre a
   quien esta fuera. Antes esta zona era Wompi y nada mas, y PayPal vivia abajo en
   «otras formas», como si fuera un plan B; para alguien en España es el UNICO
   camino, no el segundo.

   El estado vive aqui y no en el DOM para que `irAPagar` no tenga que leer clases
   para saber que hacer. */
/* El BOTON DE DONACIONES de PayPal, para el aporte UNICO. En un solo sitio: es
   el mismo que publica la pestaña de «otras formas de aportar».

   Antes apuntaba a un «no-code checkout», que le decia Payment al donante. El
   boton de donaciones dice Donar, lleva el logo, deja escribir cualquier monto,
   acepta tarjeta sin cuenta de PayPal y —lo que de verdad importa— ofrece SUMAR
   LA COMISION para que el aporte llegue completo.

   Es un enlace y nada mas: la CSP prohibe su SDK (`script-src 'self'`), su
   formulario HTML (`form-action 'self'`) y su iframe. Navegar es lo unico que
   pasa, y por eso el `hosted_button_id` va en el URL y no en un formulario.

   NO SE LE PUEDE PASAR NI MONTO NI REFERENCIA: PayPal genera los parametros del
   boton alojado y solo acepta variables que no afecten el cobro. Por eso este
   camino es solo para el aporte unico y el mensual sigue por el formulario de
   membresia, que si escribe en la base. */
var PAYPAL_ENLACE = "https://www.paypal.com/donate/?hosted_button_id=6SXBC7CHC5BJW";
var PAGO_VIA = "wompi";

function setPagoVia(v){
  PAGO_VIA = (v === "paypal") ? "paypal" : "wompi";
  var w = document.getElementById("via-wompi");
  var pp = document.getElementById("via-paypal");
  if (w){ w.classList.toggle("on", PAGO_VIA === "wompi"); w.setAttribute("aria-pressed", PAGO_VIA === "wompi"); }
  if (pp){ pp.classList.toggle("on", PAGO_VIA === "paypal"); pp.setAttribute("aria-pressed", PAGO_VIA === "paypal"); }
  var msg = document.getElementById("pay-msg");
  if (msg){ msg.style.display = "none"; msg.textContent = ""; }
  /* Lo de arriba cambia de alto con la vía (dólares, avisos): el botón que se
     acaba de tocar se queda bajo el dedo. */
  payQuieto(PAGO_VIA === "paypal" ? pp : w, calcUpdate);
}
function payQuieto(el, cambia){
  var y = el ? el.getBoundingClientRect().top : 0;
  cambia();
  if (el) window.scrollBy({ top: el.getBoundingClientRect().top - y, behavior: "instant" });
}

/* PAYPAL NO RECIBE EL PROGRAMA en un aporte único: su botón alojado no acepta
   destino. Con uno elegido, el resumen deja de afirmarlo y el panel lo explica
   apenas se elige PayPal, con las dos salidas que sí lo dejan marcado. */
function ppSinDestino(){
  return PAGO_VIA === "paypal" && calc.freq === "u" && !!calc.projectId && calc.projectId !== "general";
}
function payPpDestino(){
  var c = document.getElementById("pay-pp-dest");
  if (!c) return;
  var si = ppSinDestino();
  c.style.display = si ? "" : "none";
  if (!si) return;
  var d = CALC_POR_ID[calc.projectId], p = (d && d.nombre) || etiquetaDestino() || "";
  /* Una campaña solo recibe aportes únicos: ahí queda una salida, la tarjeta. */
  var una = esCampanaCalc(calc.projectId);
  document.getElementById("pay-pp-dest-m").hidden = una;
  /* Es role="status": solo se escribe si cambió, para no repetirlo en cada tecla. */
  [["pay-pp-dest-t", t("pay.pp.sd").split("{p}").join(p) + " " + t(una ? "pay.pp.sd.una" : "pay.pp.sd.dos")],
   ["pay-pp-dest-n", t("pay.pp.sd.n").split("{p}").join(p)]].forEach(function(x){
    var e = document.getElementById(x[0]);
    if (e.textContent !== x[1]) e.textContent = x[1];
  });
}
/* Las dos salidas del aviso. El botón tocado desaparece con él: el foco pasa a
   lo que quedó elegido, para no dejarlo en el aire. */
function payPpSalida(a){
  payQuieto(document.getElementById(a === "mensual" ? "via-paypal" : "via-wompi"), function(){
    if (a === "mensual") setFreq("m"); else setPagoVia("wompi");
  });
  var f = document.getElementById(a === "mensual" ? "pay-go" : "via-wompi");
  if (f) f.focus({ preventScroll: true });
}
/* Que va a pasar al continuar, dicho antes de continuar. Mensual lleva a la
   membresia con debito automatico; anual es UN cobro. Con PayPal, lo que no es
   único abre la membresía en dólares, que cobra cada mes. */
function payRecNote(){
  /* El titulo y el parrafo cambian con la eleccion: dejar «Sales a Wompi»
     mientras esta elegido PayPal seria mentirle a quien va a pagar. Aquí y no en
     `setPagoVia`: al cambiar de idioma, el diccionario los devolvía a Wompi. En un
     aporte único el monto se escribe en PayPal: no se dice que lo convertimos. */
  var pp = PAGO_VIA === "paypal";
  var tt = document.querySelector(".pay-now-t"), pd = document.querySelector(".pay-now-p");
  if (tt) tt.textContent = t(pp ? "pay.now.t.pp" : "pay.now.t");
  if (pd) pd.textContent = t(!pp ? "pay.now.p" : calc.freq === "u" ? "pay.now.p.pp.u" : "pay.now.p.pp");
  payPpDestino();
  /* La casilla del certificado es solo del aporte unico o anual en pesos. Con
     PayPal no: la minuta certifica pesos colombianos y PayPal cobra en
     dolares, y ofrecerla seria prometer un papel que no se puede emitir. En
     Mensual tampoco aqui: /pago/metodo tiene la suya. */
  var pc = document.getElementById("pay-cert");
  if (pc) pc.style.display = (PAGO_VIA === "paypal" || calc.freq === "m") ? "none" : "";
  /* La franja de Donar dice solo lo que es cierto para ESTE pago. Con PayPal no
     hay certificado ni descuento (la minuta certifica pesos), y el aporte ÚNICO
     por PayPal sale por su botón alojado, que no lleva número de guía nuestro.
     La entidad y los estados financieros valen para todos. */
  var fr = document.querySelector("#page-donar .franja");
  if (fr){
    var rte = fr.querySelector(".franja-rte"), gu = fr.querySelector(".franja-guia");
    if (rte) rte.hidden = (PAGO_VIA === "paypal");
    if (gu) gu.hidden = (PAGO_VIA === "paypal" && calc.freq === "u");
  }
  /* El mensaje solo viaja por /api/checkout. Pedirlo donde no se envía sería
     hacerle escribir a alguien algo que se pierde. */
  var nota = document.querySelector("#page-donar .calc-note");
  if (nota) nota.hidden = (PAGO_VIA === "paypal" || calc.freq === "m");
  var n = document.getElementById("pay-rec-note");
  if (!n) return;
  if (calc.freq === "u"){ n.style.display = "none"; n.textContent = ""; return; }
  if (PAGO_VIA === "paypal"){ n.textContent = t("pay.pp.rec.m"); n.style.display = ""; return; }
  var d = CALC_POR_ID[calc.projectId];
  n.textContent = calc.freq === "a" ? t("pay.now.rec.a")
    : (d && d.id !== "general") ? t("pay.now.rec.m.dest").replace("{destino}", d.nombre + (d.fund ? " (" + d.fund + ")" : ""))
    : t("pay.now.rec.m");
  n.style.display = "";
}

/* En inglés, con coma y «COP»: «$50.000» se lee allá como cincuenta dólares. */
function fmtCOP(n){ return "$" + Math.round(n).toLocaleString(lang === "en" ? "en-US" : "es-CO") + (lang === "es" ? "" : " COP"); }
function fmtUSD(n){ return "$" + Math.round(n).toLocaleString("en-US"); }

function setCur(c){
  /* La calculadora vive en «Donar»; las demás páginas no la traen (16 nov 2026). */
  if (!document.getElementById("page-donar")) return;
  /* SIN TASA NO HAY DOLARES: no se entra en dólares sin la TRM del día (ver
     `trmCarga`). Se reintenta, porque el fallo real casi siempre es un parpadeo. */
  if (c === "USD" && !TRM_INFO){
    var sin = document.getElementById("calc-rate");
    if (sin) sin.textContent = t("calc.trm.no");
    trmCarga().then(function(d){ if (d && TRM_INFO) setCur("USD"); });
    return;
  }
  calc.cur = c;
  var bc = document.getElementById("cur-cop"), bu = document.getElementById("cur-usd");
  if (bc){ bc.classList.toggle("on", c==="COP"); bc.setAttribute("aria-pressed", c==="COP"); }
  if (bu){ bu.classList.toggle("on", c==="USD"); bu.setAttribute("aria-pressed", c==="USD"); }
  /* SE NOMBRA LA FECHA Y LA FUENTE de la tasa: así cualquiera la comprueba. */
  var lr = document.getElementById("calc-rate");
  if (lr){
    if (c !== "USD") lr.textContent = "";
    else if (TRM_INFO) lr.textContent = t("calc.trm").replace("{v}", "$" + Math.round(USD_RATE).toLocaleString(lang === "en" ? "en-US" : "es-CO")).replace("{f}", TRM_INFO.desde);
    else lr.textContent = t("calc.trm.no");
  }
  CINF.sugDe = null;
  cinfPonerMonto();
  calcUpdate();
}
function setFreq(f){
  calc.freq = f;
  if (!document.getElementById("page-donar")) return;
  ["m","a","u"].forEach(function(x){
    var b = document.getElementById("freq-"+x);
    if (b){ b.classList.toggle("on", f===x); b.setAttribute("aria-pressed", f===x); }
  });
  /* «Te llevamos a PayPal, donde escribes el monto» era de la frecuencia anterior. */
  var msg = document.getElementById("pay-msg");
  if (msg){ msg.style.display = "none"; msg.textContent = ""; }
  calcUpdate();
}
/* Persona o empresa ya no se pregunta en la calculadora: no cambiaba nada del
   cobro (calc.mode no lo leía nadie). Se conserva por si un enlace viejo la llama. */
function setCalcMode(m){ calc.mode = m; }
function setQuick(cop){ calc.val = cop; CINF.err = false; CINF.aviso = ""; CINF.sugerido = 0; CINF.toco = true; cinfPonerMonto(); calcUpdate(true); }
function syncSlider(){ cinfPonerMonto(); }
function onSlider(){ }
function onManual(raw){ var r = cinfLeer(raw, {}); calc.val = r.m; cinfPonerMonto(); calcUpdate(); }

/* ---------- el monto: dos campos, un solo valor ----------
   «Tu aporte» (la franja de arriba) y 02 son el MISMO monto. Convención
   colombiana: el punto separa miles y la coma, centavos; «100,000» con comas de
   miles también se entiende; lo ambiguo se pregunta, no se recorta. */
function cinfCampos(){ return [document.getElementById("calc-top"), document.getElementById("calc-manual")].filter(Boolean); }
function cinfMostrar(cop){ return cop ? cinfMiles(calc.cur === "USD" ? cop / USD_RATE : cop) : ""; }
function cinfPonerMonto(){ var v = cinfMostrar(calc.val); CINF.dec = false; if (!calc.val){ CINF.err = false; CINF.aviso = ""; } cinfCampos().forEach(function(i){ i.value = v; }); cinfMedir(); }
function cinfMedir(){
  cinfCampos().forEach(function(i){
    var e = i.parentNode.querySelector(".cinf-espejo"); if (!e) return;
    e.textContent = i.value || "0";
    i.style.width = Math.ceil(e.getBoundingClientRect().width + 4) + "px";
  });
}
function cinfDigitos(s){ var d = String(s).replace(/\D/g,"").replace(/^0+/,"").slice(0,12); return d ? parseInt(d,10) : 0; }
function cinfLeer(raw, o){
  var s = String(raw).replace(/[\s$]|US/gi,"").toLowerCase();
  if (!s) return {m:0};
  var w = s.match(/^(\d[\d.,]*)([a-zñó]+)$/);
  if (w){
    var mult = /^mil$/.test(w[2]) ? 1e3 : /^(millón|millon|millones)$/.test(w[2]) ? 1e6 : 0;
    /* «1.5 millones»: un punto con una o dos cifras detrás es decimal, no de miles. */
    var num = /^\d+\.\d{1,2}$/.test(w[1]) ? w[1] : w[1].replace(/\./g,"").replace(",",".");
    var base = parseFloat(num) || 0;
    /* Al teclear, «2 mil» y «2 millon» pueden ser el comienzo de «2 millones»: no
       se reescribe el campo todavía; lo hace el blur. */
    if (mult) return {m:Math.round(base*mult), fmt:!!o.pegado || w[2] === "millones"};
    if ("millones".indexOf(w[2])===0 || "millón".indexOf(w[2])===0) return {m:cinfDigitos(w[1])};
    return {m:0, err:true, aviso:"calc.solonum"};
  }
  if (/[^\d.,]/.test(s)) return {m:0, err:true, aviso:"calc.solonum"};
  /* «1.500.000» y «1,500,000» valen en los dos idiomas, aunque el primer grupo ya
     se haya reescrito con el otro separador. Con menos de tres cifras al final
     son centavos, o un grupo a medio escribir: manda la parte entera. */
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return {m:cinfDigitos(s), fmt:true};
  if (!(lang === "en" && !o.pegado && s.indexOf(".") < 0) && /^\d{1,3}([.,]\d{3})+[.,]\d{0,2}$/.test(s)) return {m:cinfDigitos(s.replace(/[.,]\d{0,2}$/,"")), dec:true};
  /* En inglés la coma es de miles: al teclear, «5,0000» es 50000 a medio
     escribir. Con dos cifras tras la última coma y PEGADO son centavos. */
  if (lang === "en" && /^[\d,]+$/.test(s) && !(o.pegado && /,\d{1,2}$/.test(s))) return {m:cinfDigitos(s), fmt:true};
  /* Y el punto es decimal, en inglés y también en dólares: los centavos se dejan
     fuera, en vez de multiplicar el monto por cien. */
  if ((lang === "en" || calc.cur === "USD") && /^[\d,]+\.\d{0,2}$/.test(s)) return {m:cinfDigitos(s.split(".")[0]), dec:true};
  if (/^[\d.]+$/.test(s)){
    if (o.pegado && /^\d+\.\d{1,2}$/.test(s)) return {m:cinfDigitos(s.split(".")[0]), fmt:true};
    /* «1.» y «1.5» a medio escribir: puede venir «1.500» o «1.5 millones». */
    if (!o.pegado && (/\.$/.test(s) || /^\d{1,3}\.\d{1,2}$/.test(s))) return {m:cinfDigitos(s)};
    return {m:cinfDigitos(s), fmt:true};
  }
  var dc = s.match(/^([\d.]*),(\d{0,2})$/);
  if (dc) return {m:cinfDigitos(dc[1]), dec:true};
  return {m:0, err:true, aviso:"calc.solonum"};
}
/* Reescribir con separadores sin que el cursor salte: se cuentan los dígitos a su izquierda. */
function cinfReescribir(inp, n){
  var v = inp.value, pos = inp.selectionStart == null ? v.length : inp.selectionStart;
  var nuevo = n ? cinfMiles(n) : "", total = nuevo.replace(/\D/g,"").length;
  var izq = Math.min(total, v.slice(0,pos).replace(/\D/g,"").length - (v.replace(/\D/g,"").length - total));
  inp.value = nuevo;
  var c = 0, i = 0;
  if (izq > 0){ for (i=0;i<nuevo.length;i++){ if (/\d/.test(nuevo[i]) && ++c === izq){ i++; break; } } }
  if (document.activeElement === inp){ try { inp.setSelectionRange(i,i); } catch(e){} }
}
function cinfConectar(){
  cinfCampos().forEach(function(inp){
    if (inp.getAttribute("data-cinf")) return;
    inp.setAttribute("data-cinf","1");
    inp.addEventListener("input", function(e){
      var tp = e.inputType || "", borrando = /^delete/.test(tp);
      /* Lo que llega entero (pegar, soltar, autocompletar, un teclado que inserta
         varias cifras de una vez) no está a medio escribir. */
      var pegado = !tp || /paste|drop|replacement/i.test(tp) || (tp === "insertText" && String(e.data || "").length > 1), r, dec;
      if (borrando && /^[\d.,\s$]*$/.test(inp.value)){
        /* Si había centavos, borrar uno no los junta con los pesos: «50,000.0» no
           es quinientos mil. En «100.00», que viene de «100.000», sí se juntan. */
        dec = CINF.dec && inp.value.match(/^(.*)[.,]\d{0,2}\s*$/);
        r = dec ? {m:cinfDigitos(dec[1]), dec:true} : {m:cinfDigitos(inp.value), fmt:true};
      } else r = cinfLeer(inp.value, {pegado:pegado});
      CINF.err = !!r.err; CINF.aviso = r.aviso || ""; CINF.dec = !!r.dec; CINF.toco = true;
      calc.val = calc.cur === "USD" ? Math.round(r.m * USD_RATE) : r.m;
      if (r.fmt) cinfReescribir(inp, r.m);
      cinfCampos().forEach(function(o){ if (o !== inp) o.value = inp.value; });
      calcUpdate(true);
    });
    inp.addEventListener("blur", function(){ if (calc.val && !CINF.err && inp.value !== cinfMostrar(calc.val)) cinfPonerMonto(); });
    inp.addEventListener("keydown", function(e){ if (e.key === "Enter"){ e.preventDefault(); inp.blur(); } });
  });
  var banda = document.getElementById("cinf-banda");
  if (banda && window.ResizeObserver && !banda.getAttribute("data-obs")){
    banda.setAttribute("data-obs","1");
    new ResizeObserver(function(){ document.documentElement.style.setProperty("--cinf-banda-h", (banda.offsetHeight + 8) + "px"); }).observe(banda);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(cinfMedir);
}
/* Montos sugeridos: se adaptan a la unidad. Si una unidad cuesta más de $25.000,
   1, 2 y 4 unidades; si cuesta menos, 10, 25, 50 y 100 (dentro del rango en línea). */
function cinfPresets(d){
  if (!d || !d.cop) return [50000,100000,250000,500000].map(function(m){ return {m:m, t:""}; });
  var ks = d.cop > 25000 ? [1,2,4] : [10,25,50,100];
  return ks.map(function(k){ return {m:k*d.cop, t:k+" "+cinfUnidad(d.u, k)}; })
           .filter(function(p){ return p.m >= CINF_MIN && p.m <= CINF_MAX; });
}
function cinfSug(d){
  var box = document.getElementById("calc-quick"); if (!box) return;
  var clave = calc.projectId + "|" + calc.cur + "|" + lang;
  if (CINF.sugDe !== clave){
    box.innerHTML = cinfPresets(d).map(function(p){
      return '<button type="button" data-m="'+p.m+'">'+(p.t ? '<span class="cinf-s-t">'+escapeHtml(p.t)+'</span> <span class="cinf-s-m">'+escapeHtml(cinfCorto(p.m))+'</span>'
               : '<span class="cinf-s-t cinf-num">'+escapeHtml(cinfCorto(p.m))+'</span>') + '</button>';
    }).join("");
    box.onclick = function(e){ var b = e.target.closest("button[data-m]"); if (b) setQuick(parseInt(b.getAttribute("data-m"),10)); };
    CINF.sugDe = clave;
  }
  box.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed", (+b.getAttribute("data-m") === calc.val && !CINF.err) ? "true" : "false"); });
}
/* La línea del resultado: la cifra grande (elemento firma) o una frase cuando no alcanza. */
function cinfResultado(d, m, valido){
  var r = {tipo:"linea", n:"", mon:"", u:"", linea:"", notas:[], ajustar:0, plano:""};
  if (!valido){ r.linea = (m || CINF.err) ? t("calc.rango") : t("calc.escribe"); return r; }
  if (!d.cop){ r.tipo = "cifra"; r.n = cinfCorto(m); r.mon = cinfMon(); r.u = cinfPara(d) + "."; r.plano = cinfFmt(m) + " " + r.u; return r; }
  var u = m / d.cop, ent = Math.floor(u + 1e-9);
  var prog = d.nombre, repite = cinfUnidad(d.u,2).toLowerCase().indexOf(String(prog).toLowerCase()) >= 0;
  var cola = (repite ? "" : " " + t("calc.para").replace("{p}", prog)) + ", " + t("calc.de").replace("{f}", d.fund) + ".";
  if (ent < 1){
    var p = u*100 < 1 ? t("calc.menos1") : t("calc.pct").replace("{n}", Math.floor(u*100));
    r.linea = t("calc.parte").replace("{p}", p).replace("{u}", cinfUnidad(d.u,1)).replace("{f}", cinfFmt(d.cop - m));
    r.plano = r.linea; r.ajustar = d.cop; return r;
  }
  r.tipo = "cifra"; r.n = cinfMiles(ent); r.u = cinfUnidad(d.u, ent) + cola; r.plano = r.n + " " + r.u;
  if (m > CINF_UMBRAL){ r.notas.push(t("calc.grande")); return r; }
  var resto = m - ent*d.cop;
  if (resto > 0) r.notas.push(t("calc.completas").replace("{f}", cinfFmt(d.cop - resto)).replace("{n}", cinfMiles(ent+1)).replace("{u}", cinfUnidad(d.u, 2)));
  if (calc.freq === "m") r.notas.push(t("calc.doce").replace("{n}", cinfMiles(Math.floor(u*12 + 1e-9))).replace("{u}", cinfUnidad(d.u, 2)).replace("{t}", cinfFmt(m*12)));
  return r;
}
function calcUpdate(animar){
  /* La calculadora vive en «Donar»; las demás páginas no la traen (16 nov 2026). */
  if (!document.getElementById("page-donar") || !document.getElementById("calc-ledger")) return;
  cinfConectar();
  var d = CALC_POR_ID[calc.projectId] || CALC_POR_ID.general || {id:"general", nombre:t("calc.dest.general"), para:t("calc.para.general")};
  var m = calc.val, fr = calc.freq, valido = !CINF.err && m >= CINF_MIN && m <= CINF_MAX;
  var sim = document.getElementById("calc-sim"); if (sim) sim.textContent = calc.cur === "USD" ? "US$" : "$";
  document.querySelectorAll(".cinf-monto-b .cinf-sim").forEach(function(s){ s.textContent = calc.cur === "USD" ? "US$" : "$"; });
  document.querySelectorAll("#page-donar .cinf-monto").forEach(function(c){ c.setAttribute("data-mon", cinfMon()); });
  cinfMedir();

  /* La campaña (brigada) es una operación puntual, no una membresía: fuerza
     aporte único y esconde la frecuencia. */
  var campana = esCampanaCalc(calc.projectId), cd = CAMP_DEST[calc.projectId];
  var fq = document.getElementById("calc-freq-g"); if (fq) fq.hidden = campana;
  var cn = document.getElementById("calc-campana-nota");
  if (cn){
    cn.hidden = !campana;
    cn.textContent = !campana ? "" : cd
      ? t("calc.camp.unico").replace("{f}", new Date(cd.hasta + "T12:00:00Z").toLocaleDateString(lang === "en" ? "en-US" : "es-CO", { day:"numeric", month:"long", timeZone:"UTC" }))
      : t("calc.brigada.unico");
  }

  /* Validación: el aviso sale en la franja y en 02; el botón de pagar se apaga. */
  var txt = (CINF.aviso ? t(CINF.aviso) : "") || (m && m < CINF_MIN ? t("calc.minimo") : (m > CINF_MAX ? t("calc.maximo") : ""));
  setText("calc-aviso", txt); setText("cinf-b-aviso", txt);
  cinfCampos().forEach(function(i){ if (txt) i.setAttribute("aria-invalid","true"); else i.removeAttribute("aria-invalid"); });
  var pg = document.getElementById("pay-go"); if (pg) pg.disabled = !valido;
  /* Y el porqué, junto al botón apagado: el campo queda varias pantallas arriba
     en el celular. Sin `role=status`: #calc-aviso ya lo anuncia, y dos veces
     estorba. El botón lo nombra con aria-describedby. */
  var pq = document.getElementById("pay-porque"), porque = valido ? "" : (txt || t("calc.minimo"));
  if (pq){ pq.textContent = porque; pq.style.display = porque ? "" : "none"; }
  var pmv = document.getElementById("pay-msg");
  if (pmv && porque){ pmv.textContent = ""; pmv.style.display = "none"; }

  /* La franja: frecuencia y destino en una línea (el monto está en su campo). */
  var bt = document.getElementById("cinf-b-txt");
  if (bt) bt.innerHTML = escapeHtml(t("calc.b."+fr)) + ' · <b>' + escapeHtml(d.cop ? t("calc.para").replace("{p}", d.nombre) : cinfPara(d)) + '</b>';

  /* 01 en vivo: cada línea dice lo que alcanza este monto en ese programa. */
  document.querySelectorAll("#calc-ledger .cinf-fila").forEach(function(r){
    var x = CALC_POR_ID[r.getAttribute("data-id")], c = r.querySelector(".cinf-alc"), h;
    if (!x || !c) return;
    if (!valido) h = '<span class="cinf-falta">—</span>';
    else if (!x.cop) h = '<b>'+escapeHtml(cinfCorto(m))+'</b>';
    else {
      var n = Math.floor(m / x.cop + 1e-9);
      h = n >= 1 ? '<b>'+escapeHtml(cinfMiles(n))+'</b><small>'+escapeHtml(cinfUnidad(x.u, n))+'</small>'
                 : '<span class="cinf-falta">'+escapeHtml(t("calc.falta").replace("{f}", cinfCorto(x.cop - m)))+'</span>';
    }
    if (c.innerHTML !== h){ c.innerHTML = h; var b = c.querySelector("b"); if (animar && b) b.classList.add("cinf-cambia"); }
  });

  cinfSug(d);
  var uni = document.getElementById("calc-uni");
  if (uni) uni.innerHTML = d.cop
    ? escapeHtml(t("calc.cada").replace("{u}", cinfUnidad(d.u,1)).replace("{c}", "\u0000")).replace("\u0000", '<b class="cinf-num">'+escapeHtml(fmtCOP(d.cop))+'</b>')
      + " " + escapeHtml(t(d.u.verificada ? "calc.costo.verif" : "calc.costo.rep"))
    : escapeHtml(d.sinCosto || t("calc.sincosto"));

  var R = cinfResultado(d, m, valido);
  var fi = document.getElementById("calc-firma"), fn = document.getElementById("calc-firma-n");
  if (fi && fn){
    fi.hidden = R.tipo !== "cifra";
    if (R.tipo === "cifra"){
      if (R.n + R.mon !== CINF.ultimaN){
        fn.innerHTML = escapeHtml(R.n) + (R.mon ? ' <small>'+escapeHtml(R.mon)+'</small>' : "");
        fn.style.setProperty("--len", Math.max(3, R.n.replace(/[.,]/g,"").length + (R.n.match(/[.,]/g)||[]).length*.35 + (R.mon ? 1.6 : 0)));
        if (animar){ fi.classList.remove("cinf-mueve"); void fi.offsetWidth; fi.classList.add("cinf-mueve"); }
        CINF.ultimaN = R.n + R.mon;
      }
      setText("calc-firma-u", R.u);
    } else CINF.ultimaN = "";
  }
  var fl = document.getElementById("calc-firma-linea");
  if (fl){
    fl.innerHTML = R.tipo === "linea" ? escapeHtml(R.linea) + (R.ajustar ? ' <button type="button" class="cinf-enlace" id="calc-ajustar">'+escapeHtml(t("calc.ajustar").replace("{m}", cinfFmt(R.ajustar)))+'</button>' : "") : "";
    var aj = document.getElementById("calc-ajustar"); if (aj) aj.onclick = function(){ setQuick(R.ajustar); };
  }
  /* Sin equivalencia no se calla: la brigada dice qué se ha entregado. */
  if (campana && valido && esBrigada(calc.projectId)) R.notas.push(t("calc.brigada.nota"));
  setText("calc-firma-nota", R.notas.join(" "));
  if (CINF.toco){ clearTimeout(CINF.tAnuncio); CINF.tAnuncio = setTimeout(function(){ setText("calc-anuncio", R.plano || R.linea); }, 600); }

  var inc = document.getElementById("calc-incluye");
  if (inc){
    var it = d.u && d.u.incluye ? (d.u.incluye[lang] || d.u.incluye.es) : "";
    inc.hidden = !it;
    inc.innerHTML = it ? '<div><dt>'+escapeHtml(t("calc.incluye"))+'</dt><dd>'+escapeHtml(it)+'</dd></div>' : "";
  }

  /* 03 · Resumen: la frase dice destino y aporte; las filas, solo lo que la frase no dice. */
  var para = d.cop ? t("calc.para").replace("{p}", d.nombre) + ", " + t("calc.de").replace("{f}", d.fund) : cinfPara(d);
  var fra = document.getElementById("calc-frase");
  /* Por PayPal, un aporte único no lleva el programa: no se afirma aquí. */
  var ppSolo = ppSinDestino();
  if (fra) fra.innerHTML = valido ? '<b class="cinf-num">'+escapeHtml(cinfFmt(m))+'</b>'+escapeHtml(ppSolo ? t("calc.tf.pp") : t("calc.tf."+fr)+" "+para+".") : "";
  var monthlyCop = (fr==="a") ? m/12 : m;
  var tier = TIERS[0];
  for (var i=0;i<TIERS.length;i++){ if (monthlyCop >= TIERS[i].min) tier = TIERS[i]; }
  var filas = "";
  if (d.cop && !ppSolo) filas += '<div><dt>'+escapeHtml(t("calc.r.costo"))+'</dt><dd><span class="cinf-num">'+escapeHtml(fmtCOP(d.cop))+'</span> · 1 '+escapeHtml(cinfUnidad(d.u,1))
    + '<small>'+escapeHtml(t(d.u.verificada ? "calc.costo.verif" : "calc.costo.rep"))+'</small></dd></div>';
  /* Con PayPal no hay certificado ni, por eso, descuento; y el aporte único por
     su botón no lleva guía nuestra. La membresía por PayPal sí la lleva. */
  var porPaypal = PAGO_VIA === "paypal";
  var leg = document.querySelector("#page-donar .cinf-legal"); if (leg) leg.hidden = porPaypal;
  if (!porPaypal) filas += '<div><dt>'+escapeHtml(t("calc.r.desc"))+'</dt><dd>'+escapeHtml(t("calc.desc.v").replace("{v}", valido ? cinfFmt(m*0.25) : "—").replace("{n}", valido ? cinfFmt(m*0.75) : "—"))+'</dd></div>';
  if (fr === "m" && valido) filas += '<div><dt>'+escapeHtml(t("calc.r.anual"))+'</dt><dd class="cinf-num">'+escapeHtml(cinfFmt(m*12))+'</dd></div>';
  if (fr !== "u" && !campana) filas += '<div><dt>'+escapeHtml(t("calc.r.nivel"))+'</dt><dd><span class="cinf-tier">'+tier.svg+'</span> '+escapeHtml(tier[lang] || tier.es)
    + (TRM_INFO ? '<small>'+escapeHtml("~ " + Math.round(monthlyCop/USD_RATE) + (lang==="en" ? " USD / month" : " USD / mes"))+'</small>' : '')+'</dd></div>';
  filas += '<div><dt>'+escapeHtml(t("calc.r.evid"))+'</dt><dd>'
    + (porPaypal && fr === "u" ? escapeHtml(t("calc.evid.pp")) : escapeHtml(t(campana ? "calc.evid.brigada" : "calc.evid"))+'<small>'+escapeHtml(t("calc.guia"))+'</small>')+'</dd></div>';
  var res = document.getElementById("calc-resumen"); if (res) res.innerHTML = filas;
  payRecNote();
}
function setText(id,v){ var e=document.getElementById(id); if(e) e.textContent=v; }

/* ---------- RSE simulator ---------- */
function empSim(){
  var budget = parseInt((document.getElementById("ce-budget").value||"0").replace(/[^0-9]/g,""),10)||0;
  var team = parseInt(document.getElementById("ce-team").value||"0",10)||0;
  var pkg, journey;
  if (budget >= 25000000){ pkg = (lang==="en")?"Strategic Alliance":"Alianza Estrategica"; journey = (lang==="en")?"Included + co-creation":"Incluido + co-creacion"; }
  else if (budget >= 8000000){ pkg = "Impact Partner"; journey = (lang==="en")?("Included for up to "+team+" people"):("Incluido para hasta "+team+" personas"); }
  else { pkg = (lang==="en")?"Seed Partner":"Aliado Semilla"; journey = (lang==="en")?"Not included":"No incluido"; }
  setText("ce-pkg", pkg);
  setText("ce-journey", journey);
  setText("ce-net", fmtCOP(budget*0.75));
}

/* ---------- payments ---------- */
var PAY_METHODS = ["banco","paypal"];
function payMethod(m, focusTab){
  PAY_METHODS.forEach(function(x){
    var tab = document.getElementById("paytab-"+x);
    var pan = document.getElementById("pay-"+x);
    var sel = x===m;
    if (tab){ tab.classList.toggle("on", sel); tab.setAttribute("aria-selected", sel); tab.tabIndex = sel ? 0 : -1; }
    if (pan) pan.classList.toggle("on", sel);
  });
  if (focusTab){ var f=document.getElementById("paytab-"+m); if (f) f.focus(); }
}
// navegación por teclado del tablist de pago (patrón WAI-ARIA)
document.addEventListener("keydown", function(e){
  var tab = e.target.closest && e.target.closest(".pay-tab[role=\"tab\"]");
  if (!tab) return;
  var i = PAY_METHODS.indexOf(tab.id.replace("paytab-",""));
  if (i < 0) return;
  var n = PAY_METHODS.length, j = -1;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i+1)%n;
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i-1+n)%n;
  else if (e.key === "Home") j = 0;
  else if (e.key === "End") j = n-1;
  if (j < 0) return;
  e.preventDefault();
  payMethod(PAY_METHODS[j], true);
});
function copyAccount(){
  var txt = "31000009221";
  if (navigator.clipboard) navigator.clipboard.writeText(txt);
  var lbl = document.getElementById("copy-label");
  if (lbl){ lbl.textContent = t("copied"); setTimeout(function(){ lbl.textContent = t("copy"); }, 1600); }
}

function formSend(ev){
  ev.preventDefault();
  var g=function(id){ var el=document.getElementById(id); return el ? (el.value||"").trim() : ""; };
  var n=g("cf-name"), e=g("cf-email"), m=g("cf-msg"), tel=g("cf-tel");
  var note=document.getElementById("cf-note"), btn=document.getElementById("cf-btn");
  if (g("cf-web2")){ document.getElementById("cf").reset(); return allyMsg(note, t("cf.ok"), true); }
  if (!e || !document.getElementById("cf-email").checkValidity()) return allyMal(note, "cf-email", e ? "ally.err.email" : "cf.err.correo");
  /* El celular también aquí (decisión de Sebas, 28 sep 2026): la respuesta más
     rápida muchas veces es por WhatsApp. */
  if (!telOk(tel)) return allyMal(note, "cf-tel", "form.err.tel");
  if (!m) return allyMal(note, "cf-msg", "cf.err.msg");
  if (!document.getElementById("cf-datos").checked) return allyMal(note, "cf-datos", "cf.err.datos");
  /* El mensaje queda en el panel (decisión de Sebas, 24 dic 2026). Antes era un
     `mailto:`: sin programa de correo no se enviaba nada y nadie se enteraba.
     Ese camino queda solo de salida si el servidor no lo recibe. */
  btn.disabled=true;
  allyMsg(note, t("cf.enviando"), true);
  fetch("/api/inscripcion", { method:"POST", headers:{ "content-type":"application/json" },
    body: JSON.stringify({ tipo:"contacto", nombre:n, email:e, telefono:tel, mensaje:m, autoriza_datos:true,
      web2:"", idioma: lang==="en" ? "en" : "es" })
  }).then(formRespuesta)
    .then(function(){ btn.disabled=false; document.getElementById("cf").reset(); allyMsg(note, t("cf.ok"), true); })
    .catch(function(err){
      btn.disabled=false;
      formFallo(note, err, CF_ERRS, "cf.err.envio");
      if (err && (err.status === 429 || CF_ERRS[err.codigo])) return;
      var a=document.createElement("a");
      a.className="cinf-enlace"; a.textContent="contacto@thegiveandgrowproject.org";
      a.href="mailto:contacto@thegiveandgrowproject.org?subject="+encodeURIComponent((lang==="en"?"Web contact — ":"Contacto web — ")+(n||e))+"&body="+encodeURIComponent(m+"\n\n"+n+"\n"+tel);
      note.appendChild(document.createTextNode(" ")); note.appendChild(a);
    });
  return false;
}
var CF_ERRS = {
  email_invalido: ["#cf-email", "ally.err.email"],
  telefono_requerido: ["#cf-tel", "form.err.tel"],
  mensaje_requerido: ["#cf-msg", "cf.err.msg"],
  autorizacion_requerida: ["#cf-datos", "cf.err.datos"]
};

/* ---------- gallery + lightbox ---------- */
var IMG_BASE = "/img/";
/* LOS TRES TAMAÑOS DE UNA FOTO DE JORNADA, y por qué hacen falta tres.
   `thumb/` (400px) ya existía y la rejilla de evidencia lo usaba. El problema
   lo dio la medición, no la lectura: en un teléfono de 375px con pantalla 2x,
   esa rejilla dibuja la foto a 345px de CSS, o sea 690 píxeles REALES. Una
   miniatura de 400 estirada a 690 se ve blanda, y la tira de las fichas ni
   siquiera usaba la miniatura — cargaba el original de 1400px para pintarlo a
   268. Medido en producción antes de tocar nada.

   `m/` (800px) es el tamaño que faltaba: cubre los 690 de la rejilla y los 540
   de la tira, y deja que el navegador elija según la pantalla en vez de que
   elijamos nosotros por todos. El original se sigue usando en el visor grande,
   que es donde alguien sí quiere verla completa.

   Siempre .webp aunque el original sea .jpg: `cwebp` los convirtió todos. */
function fotoSrcset(ruta){
  var m = /^(.*\/)?jornadas\/(.+)\.[a-z]+$/i.exec(ruta);
  if (!m) return null;
  var raiz = m[2];
  return IMG_BASE + "jornadas/thumb/" + raiz + ".webp 400w, "
       + IMG_BASE + "jornadas/m/" + raiz + ".webp 800w";
}
/* Red en el mapa: cada fundación/empresa aliada se agrega a PARTNERS.
   type: "foundation" | "company" | "hub". Coordenadas a nivel de zona/barrio (nunca direcciones privadas). */
/* EL RESPALDO SOLO LLEVA LO PROPIO DE GIVE&GROW, y esa es la regla, no una
   casualidad de esta lista.

   Traía además a Fundación Niños del Futuro —nombre y enlace— escrita a mano
   aquí dentro, o sea FUERA del sistema de consentimiento: sin bloque `consent`,
   sin nada que la ate a la autorización que sí está registrada en
   `partners.json`. Hoy NDF autoriza su nombre, así que no había nada indebido
   publicado. Lo que fallaba era la REVOCACIÓN: el día que una fundación retire
   el consentimiento y se la saque de `partners.json`, esta copia la seguiría
   publicando cada vez que la descarga falle, que es justo cuando este respaldo
   entra. Comprobado en el navegador cortando la red: la lista de aliadas
   quedaba con su nombre y su enlace.

   Con solo el HUB —que es Give&Grow, y no necesita autorización de un tercero—
   el mapa sigue dibujándose y centrado en Medellín. Se comprobó: 380 px de alto
   y su marcador. Es una degradación honesta en lugar de una lista vieja.

   El check #14 del gate impide que vuelva a entrar aquí nadie que no sea `hub`. */
var PARTNERS_FALLBACK = [
  { name:"HUB SOCIAL Give&Grow", type:"hub", lat:6.2442, lng:-75.5812, areaKey:"map.area.med" }
];
var PARTNERS_DATA = null;
/* SE CACHEA LA PROMESA, NO SOLO EL RESULTADO — y es el MISMO bug que
   `loadInventory` ya tuvo y arregló, tres funciones más abajo, con este comentario:
   «dos llamadas disparadas antes de que la primera responda encontraban
   INVENTORY_DATA todavía en null y pedían el archivo dos veces». A `loadPartners`
   nadie se lo aplicó, y tiene ONCE llamadores.

   Medido en producción el 1 sep 2026 en `miramicasa.…/#casas`:
   `/data/partners.json` se pedía SEIS VECES en una sola carga. 6 KB cada una, 36
   en total, para un archivo que no cambia entre ellas. En la página que abre una
   familia con mala señal eso es más que todo el CSS del sitio comprimido (30 KB).

   El `if (PARTNERS_DATA)` de arriba SÍ funciona — pero solo después de que la
   primera respuesta llegue. Entre la primera llamada y su respuesta, las otras
   diez ven `null` y salen a la red. Guardar la promesa cierra esa ventana.

   ⚠️ EL FALLO NO SE REINTENTA, y eso NO cambia: al fallar se fija
   `PARTNERS_FALLBACK` en `PARTNERS_DATA`, así que el `if` de arriba devuelve el
   fallback para siempre. Es distinto de `loadInventory`, que anula su promesa y
   vuelve a intentar — y es a propósito: aquí hay un fallback usable y allá no. */
var PARTNERS_PROMISE = null;
function loadPartners(){
  if (PARTNERS_DATA) return Promise.resolve(PARTNERS_DATA);
  if (PARTNERS_PROMISE) return PARTNERS_PROMISE;
  PARTNERS_PROMISE = fetch("/data/partners.json")
    .then(function(r){ if(!r.ok) throw 0; return r.json(); })
    .then(function(j){
      PARTNERS_DATA = (j && j.partners && j.partners.length) ? j.partners : PARTNERS_FALLBACK;
      var units=[];
      for (var i=0;i<PARTNERS_DATA.length;i++){
        var p=PARTNERS_DATA[i], us=p.impactUnits||[];
        for (var k=0;k<us.length;k++){ us[k].partner=p.name; units.push(us[k]); }
      }
      if (units.length){ IMPACT_UNITS = units; try{ calcUpdate(); }catch(e){} }
      try{ buildProjectSelect(); }catch(e){}
      return PARTNERS_DATA;
    })
    .catch(function(){ PARTNERS_DATA = PARTNERS_FALLBACK; return PARTNERS_DATA; });
  return PARTNERS_PROMISE;
}
/* ---------- evidencia: entregas publicadas (Fase 6) ----------
   Una entrega se asocia a un DESTINO, no a un aporte: el dinero es fungible y
   una jornada se paga entre varios. Es contribución, no atribución — la misma
   doctrina que ya está publicada en #medicion. */
var BRIGADA_DESTINO = "brigada-emergencia-2026-08";

function entregaHTML(e, pre){
  /* `l.map(entregaHTML)` pasa el índice como segundo argumento. */
  pre = typeof pre === "string" ? pre : "brig.ev.";
  var fotos = (e.fotos||[]).map(function(f){
    return '<a class="ev-foto" href="'+escapeHtml(f.url)+'" target="_blank" rel="noopener">' +
           '<img src="'+escapeHtml(f.url)+'" alt="'+escapeHtml(f.alt||"")+'" loading="lazy"></a>';
  }).join("");
  var meta = [];
  if (e.familias) meta.push("<b>"+e.familias+"</b> "+escapeHtml(t(pre + "familias")));
  if (e.aliada) meta.push(escapeHtml(t(pre + "con"))+" "+escapeHtml(e.aliada));
  if (e.recibido_por) meta.push(escapeHtml(t(pre + "recibio"))+": "+escapeHtml(e.recibido_por));
  return '<article class="ev-item">' +
    '<div class="ev-cab"><span class="ev-num">'+escapeHtml(e.numero)+'</span>' +
    '<span class="ev-fecha">'+escapeHtml(e.fecha)+'</span></div>' +
    '<h4 class="ev-sector">'+escapeHtml(e.sector)+(e.lugar?' <span class="ev-lugar">'+escapeHtml(e.lugar)+'</span>':'')+'</h4>' +
    (meta.length?'<p class="ev-meta">'+meta.join(" · ")+'</p>':'') +
    '<p class="ev-res">'+escapeHtml(e.resumen)+'</p>' +
    (fotos?'<div class="ev-fotos">'+fotos+'</div>':'') +
  '</article>';
}

/* Lo último pintado en cada caja, para repetirlo en el otro idioma. */
var ENT_PINTA = {}, TRACK_PINTA = null;
function pintarEntregas(cajaId, destino, conVacio){
  var caja = document.getElementById(cajaId);
  if (!caja) return;
  /* NO PUDE CONSULTAR ≠ NO HA PASADO NADA. El `catch` de red ya era honesto
     —«No pudimos cargar las entregas»— pero había una puerta de atrás: si la API
     responde 503 o 500 (`base_no_configurada`, `error_interno`), el JSON parsea
     perfectamente y `d.entregas` queda `undefined`, así que `l` salía vacía y se
     pintaba el mensaje de VACÍO sin pasar por el `catch`.

     Y aquí el mensaje de vacío no era tibio: decía «La brigada no ha salido»,
     una afirmación sobre el mundo. Mostrarla porque la base está caída habría
     sido la mentira más gruesa del sitio. En el rastreo es igual de serio con
     otro público: a un donante que ya pagó se le diría que no hay entregas para
     su destino.

     ⚠️ Y AL MIRARLO SE VIO QUE ESA FRASE YA ERA FALSA POR SÍ SOLA, incluso sin
     fallo: la brigada SÍ salió, del 20 al 23 de agosto de 2026, y el mismo sitio
     publica seis fotos de esa jornada en la galería de impacto. El sitio se
     contradecía a sí mismo. Ahora `brig.ev.vacio` habla de lo único que es
     cierto —que no hay entregas publicadas CON SU ACTA— y no de si alguien
     salió o no.

     Mismo arreglo que en el banco público de casas (`bcPinta`), y a propósito se
     leen igual: comprobar `r.ok`, comprobar la FORMA de la respuesta, y separar
     el fallo del vacío.

     El fallo se muestra SIEMPRE, aunque el llamador pase `conVacio` en false:
     ese parámetro dice «no metas ruido cuando legítimamente no hay nada», no
     «esconde los errores». */
  var poner = function(html){
    ENT_PINTA[cajaId] = function(){ var c = document.getElementById(cajaId); if (c) c.innerHTML = html(); };
    ENT_PINTA[cajaId]();
  };
  var falla = function(){
    poner(function(){ return '<p class="ev-vacio">'+escapeHtml(t("ev.error"))+'</p>'; });
  };
  delete ENT_PINTA[cajaId];

  fetch("/api/entregas?destino="+encodeURIComponent(destino))
    .then(function(r){
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    })
    .then(function(d){
      if (!d || d.error || !Array.isArray(d.entregas)) throw new Error("respuesta sin datos");
      var l = d.entregas;
      if (!l.length){
        /* Dos públicos distintos: en la brigada se habla de las jornadas en
           general; en el rastreo el donante pregunta por SU destino, que puede
           ser cualquiera. (El mensaje de la brigada decía «no ha salido» y se
           corrigió: era falso, la brigada salió del 20 al 23 de agosto.) */
        var vacio = (cajaId === "track-entregas") ? "track.ev.vacio" : "brig.ev.vacio";
        poner(function(){ return conVacio ? '<p class="ev-vacio">'+escapeHtml(t(vacio))+'</p>' : ""; }); return;
      }
      poner(function(){ return l.map(entregaHTML).join(""); });
    })
    .catch(falla);
}

function renderHeroImpact(){
  var el = document.getElementById("hero-impact"); if (!el) return;
  loadPartners().then(function(){
    /* Referencia fija, no `activeImpactUnit()`: el hero es de la portada y no
       tiene por qué apagarse porque el visitante dejó otro destino elegido en
       la calculadora. */
    var u = IMPACT_UNITS.length ? IMPACT_UNITS[0] : null; if (!u){ el.hidden = true; return; }
    var n = Math.floor(20000 / u.cop);
    var label = (lang==="en") ? (n===1?u.en:(u.enPl||u.en)) : (n===1?u.es:(u.esPl||u.es));
    var amount = (lang==="en") ? "$20,000 COP" : "$20.000";
    el.innerHTML = t("hero.impact").replace("{a}","<b>"+amount+"</b>").replace("{x}","<b>"+n+" "+escapeHtml(label)+"</b>");
    el.hidden = false;
    el.classList.remove("hero-impact-espera");
  });
}
/* ALMA SE APARTA DEL HERO EN MÓVIL. El círculo flotante de ALMA va abajo a la
   izquierda, y en la primera pantalla del celular caía encima del segundo botón
   del hero. Mientras el hero de la portada está a la vista, el body lleva
   `hero-vista` y el CSS lo esconde solo por debajo de 768 px; en escritorio no
   cambia nada. Sin IntersectionObserver no se marca nada y el botón se queda
   donde estaba, que es el comportamiento de antes. */
function initFabHero(){
  var hero = document.querySelector("#page-inicio .hero");
  if (!hero || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(function(entries){
    var e = entries[0];
    /* Solo cuenta si la portada es la página activa: el hero sigue en el DOM
       cuando se navega a otra, y ahí ALMA tiene que verse. */
    var enPortada = hero.closest(".page") && hero.closest(".page").classList.contains("active");
    document.body.classList.toggle("hero-vista", !!(e.isIntersecting && e.intersectionRatio > 0.35 && enPortada));
  }, { threshold: [0, 0.35, 0.6] }).observe(hero);
}
/* LOS FLOTANTES SE APARTAN DE LOS FORMULARIOS EN MÓVIL (auditoría 7 oct 2026).
   A 375 px, ALMA (abajo a la izquierda) y WhatsApp (abajo a la derecha) caían
   encima de controles: la casilla «Alianza» del formulario de #socialfest no se
   podía tocar sin hacer scroll de más. Dos señales, y ninguna esconde nada en
   escritorio (el CSS solo actúa por debajo de 768 px):
     · `fab-form`: un formulario ocupa la franja de abajo de la pantalla, la
       misma que ocupan los círculos (el 15% inferior). Se mira solo esa franja y
       no «el formulario está a la vista» para que mientras se lee el texto de
       arriba los botones sigan ahí.
     · `fab-foco`: hay un campo con el foco — con el teclado abierto la franja
       de abajo es lo único que queda, y el campo suele estar ahí.
   Las páginas ocultas no cruzan la franja (display:none), así que navegar entre
   rutas limpia la marca sola. */
var FAB_FORMS = "form.ally-form, #page-contacto #cf, #page-donar .calc, #page-mi-aporte .card, #mb-elige";
function initFabForms(){
  var dentro = [];
  if ("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        var i = dentro.indexOf(e.target);
        if (e.isIntersecting && i < 0) dentro.push(e.target);
        else if (!e.isIntersecting && i > -1) dentro.splice(i, 1);
      });
      document.body.classList.toggle("fab-form", dentro.length > 0);
    }, { rootMargin: "-85% 0px 0px 0px" });
    document.querySelectorAll(FAB_FORMS).forEach(function(el){ io.observe(el); });
  }
  function campo(el){
    return el && el.matches && el.matches("input, select, textarea") && !el.closest("#alma-panel");
  }
  document.addEventListener("focusin", function(e){
    if (campo(e.target)) document.body.classList.add("fab-foco");
  });
  document.addEventListener("focusout", function(e){
    if (campo(e.target) && !campo(e.relatedTarget)) document.body.classList.remove("fab-foco");
  });
}
/* LOS FLOTANTES SE APARTAN AL BAJAR (pulido visual, 7 oct 2026). Leyendo hacia
   abajo en el teléfono, ALMA y WhatsApp tapaban la última línea de lo que se
   estaba leyendo. Al bajar se marca `fab-scroll` y el CSS los esconde por
   debajo de 768 px con el mismo fundido que `fab-form`; al subir —que es cuando
   se busca un atajo— o al quedarse quieto un momento, vuelven. Los primeros
   120 px no cuentan: arriba del todo no hay nada que tapar todavía. */
function initFabScroll(){
  var ultimo = window.pageYOffset || 0, quieto = null, pendiente = false;
  function mirar(){
    pendiente = false;
    var y = window.pageYOffset || 0, d = y - ultimo;
    if (Math.abs(d) < 6) return;
    document.body.classList.toggle("fab-scroll", d > 0 && y > 120);
    ultimo = y;
    clearTimeout(quieto);
    quieto = setTimeout(function(){ document.body.classList.remove("fab-scroll"); }, 1500);
  }
  window.addEventListener("scroll", function(){
    if (!pendiente){ pendiente = true; requestAnimationFrame(mirar); }
  }, { passive: true });
}
function initIconDraw(){
  var shapes = document.querySelectorAll(".ic-svg path, .ic-svg circle, .ic-svg rect, .ic-svg line, .ic-svg polyline, .ic-svg polygon");
  for (var i=0;i<shapes.length;i++) shapes[i].setAttribute("pathLength","1");
}
// Rol de una fundación en el Hub: 'recibe' (beneficiaria) y/o 'aporta' (fortalece al Hub).
// Sin rol declarado se asume ['recibe'] — retrocompatible con las aliadas ya cargadas.
function fundRoles(p){
  return (Array.isArray(p.rol) && p.rol.length) ? p.rol : ["recibe"];
}
function fundRecibe(p){ return fundRoles(p).indexOf("recibe") >= 0; }
function fundAporta(p){ return fundRoles(p).indexOf("aporta") >= 0; }
/* LA RED COMO ÍNDICE (20 nov 2026). Una entrada por fundación que recibe, en
   orden alfabético: nombre y logo (sin placa de día), la frase, la foto sin
   nada encima, dónde y con quién, y sus programas con el costo de una unidad.
   Cada programa abre la calculadora con ese destino (`donarA`), sin tocar el
   monto. El filtro por tema usa el `tema` de cada unidad y, para quien no
   publica costos, el `temas` de la fundación en partners.json. */
var RED_FILTRO = "todos";
function redTemas(p){
  var x = {};
  (p.impactUnits||[]).forEach(function(u){ if (u && u.cop && CALC_TEMAS.indexOf(u.tema) >= 0) x[u.tema] = 1; });
  (p.temas||[]).forEach(function(tm){ if (CALC_TEMAS.indexOf(tm) >= 0) x[tm] = 1; });
  return Object.keys(x);
}
function redTxt(v){ return v == null ? "" : (typeof v === "string" ? v : (v[lang] || v.es || "")); }
function renderAliadas(){
  var el = document.getElementById("aliadas-grid"); if (!el) return;
  loadPartners().then(function(list){
    var fs = list.filter(function(p){ return p.type === "foundation" && fundRecibe(p); })
                 .sort(function(a,b){ return String(a.name).localeCompare(String(b.name), "es"); });
    var temas = CALC_TEMAS.filter(function(x){ return fs.some(function(p){ return redTemas(p).indexOf(x) >= 0; }); });
    if (RED_FILTRO !== "todos" && temas.indexOf(RED_FILTRO) < 0) RED_FILTRO = "todos";
    cinfIndice(document.getElementById("red-ver"), temas, RED_FILTRO, "red.todas", function(x){ RED_FILTRO = x; redFiltrar(); });
    var html = "";
    fs.forEach(function(p){
      var pr = p.profile || {};
      var logo = (p.logo && canShowLogo(p)) ? '<img class="rinf-logo" src="'+escapeHtml(p.logo)+'" alt="" loading="lazy">' : '';
      var foto = "";
      var g = (p.consent && p.consent.photos === true && p.gallery && p.gallery[0]) ? p.gallery[0] : null;
      if (g && g.src) foto = '<figure class="rinf-fig"><div class="rinf-foto">'+(function(){ var ss = fotoSrcset(g.src); return '<img src="'+escapeHtml(g.src)+'"'+(ss ? ' srcset="'+escapeHtml(ss)+'" sizes="(max-width:720px) 100vw, 300px"' : '')+' alt="'+escapeHtml(redTxt(g.alt))+'" loading="lazy" decoding="async" width="800" height="600">'; })()+'</div>'
        + '<figcaption>'+escapeHtml(t("red.foto").replace("{f}", p.name))+'</figcaption></figure>';
      var us = (p.impactUnits||[]).filter(function(u){ return u && u.id && u.cop > 0; });
      var prog;
      if (us.length){
        prog = '<ul class="rinf-mini">' + us.map(function(u, k){
          return '<li data-tema="'+escapeHtml(u.tema||"")+'"'+(k >= 4 ? ' hidden' : '')+'><button type="button" data-dest="'+escapeHtml(u.id)+'">'
            + '<span class="rinf-m-t"><b>'+escapeHtml(u.project ? progNombre(u) : cinfUnidad(u,1))+'</b> <span>'+escapeHtml(cinfUnidad(u,1))+(u.verificada ? ", "+escapeHtml(t("red.verificado")) : "")+'</span></span>'
            + '<span class="rinf-m-c">'+escapeHtml(fmtCOP(u.cop))+'<i aria-hidden="true">→</i></span><span class="sr-only"> '+escapeHtml(t("red.llevar"))+'</span></button></li>';
        }).join("") + '</ul>'
          + (us.length > 4 ? '<p class="rinf-mas"><button type="button" class="cinf-enlace" data-mas>'+escapeHtml(t("red.vermas").replace("{n}", us.length))+'</button></p>' : '');
      } else {
        var progs = (pr.programs||[]).map(progFicha).filter(Boolean);
        prog = '<p class="rinf-sincosto">' + (fundAporta(p) ? '<b>'+escapeHtml(t("red.aporta.t"))+'</b> '+escapeHtml(t("red.aporta.p")) : escapeHtml(t("red.sincosto"))) + '</p>'
          + (progs.length ? '<p class="rinf-todos">'+escapeHtml(t("red.programas") + progs.join(", "))+'.</p>' : '');
      }
      var area = redTxt(p.area), pob = redTxt(p.poblacion);
      html += '<li class="rinf-ent" data-temas="'+escapeHtml(redTemas(p).join(" "))+'">'
        + '<div class="rinf-cab"><div class="rinf-tit">'+logo+'<h3 class="rinf-nom">'+escapeHtml(p.name)+'</h3></div>'
        + (redTxt(pr.badge) ? '<p class="rinf-ins">'+escapeHtml(redTxt(pr.badge))+'</p>' : '')
        + (function(){ var r = respaldo(p); return r ? '<p class="rinf-ins">'+escapeHtml(t("sello.respaldo").replace("{f}", r.name))+'</p>' : ''; })()
        + (redTxt(pr.tagline) ? '<p class="rinf-frase">'+escapeHtml(redTxt(pr.tagline))+'</p>' : '')
        + foto + '</div>'
        + '<div class="rinf-izq"><dl class="rinf-datos">'
        + (area ? '<div><dt>'+escapeHtml(t("red.dnd"))+'</dt><dd>'+escapeHtml(area)+'</dd></div>' : '')
        + (pob ? '<div><dt>'+escapeHtml(t("red.con"))+'</dt><dd>'+escapeHtml(pob)+'</dd></div>' : '')
        + '</dl><p class="rinf-pie-ent"><a class="rinf-ficha" href="#fundacion/'+encodeURIComponent(p.id)+'">'+escapeHtml(t("red.ficha"))
        + '<span class="sr-only"> · '+escapeHtml(p.name)+'</span> <span aria-hidden="true">→</span></a></p></div>'
        + '<div class="rinf-prog">'+prog+'</div></li>';
    });
    el.innerHTML = html;
    el.onclick = function(e){
      var mas = e.target.closest("[data-mas]");
      if (mas){ mas.closest(".rinf-prog").querySelectorAll(".rinf-mini li[hidden]").forEach(function(l){ l.hidden = false; }); mas.parentNode.remove(); return; }
      var b = e.target.closest("button[data-dest]"); if (b) donarA(b.getAttribute("data-dest"));
    };
    redFiltrar();
  });
}
function redFiltrar(){
  var ver = document.getElementById("red-ver");
  if (ver) ver.querySelectorAll("button[data-t]").forEach(function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-t")===RED_FILTRO ? "true" : "false"); });
  var n = 0;
  document.querySelectorAll("#aliadas-grid .rinf-ent").forEach(function(li){
    var ok = RED_FILTRO === "todos" || (" "+li.getAttribute("data-temas")+" ").indexOf(" "+RED_FILTRO+" ") >= 0;
    li.hidden = !ok; if (ok) n++;
  });
  var v = document.getElementById("red-vacio");
  if (v){ v.hidden = n > 0; v.textContent = n ? "" : t("red.vacio"); }
}
/* Las fundaciones EN LA PORTADA. Misma fuente que el muro del HUB
   —`partners.json` vía `loadPartners()`— y la misma regla de consentimiento,
   porque quien filtra es `loadPartners`, no esta función.

   LO QUE AÑADE FRENTE A `renderAliadas`: la unidad de impacto MÁS BARATA de
   cada fundación con su costo. Es el dato que convierte «tenemos aliadas» en
   «esto cuesta esto», y es el único número de la portada que alguien puede ir
   a contrastar. Se elige la más barata a propósito: es la que hace pensar
   «eso lo puedo dar yo».

   Si una aliada todavía no tiene unidad definida, la tarjeta sale igual y sin
   inventar: se omite la línea del costo. */
function renderHomeFundaciones(){
  var el = document.getElementById("home-funds-grid"); if (!el) return;
  loadPartners().then(function(list){
    var html = "", n = 0;
    for (var i=0;i<list.length;i++){
      var p = list[i];
      if (p.type !== "foundation" || !fundRecibe(p)) continue;
      n++;
      var area = p.area ? (p.area[lang]||p.area.es||"") : "";
      var pob  = p.poblacion ? (p.poblacion[lang]||p.poblacion.es||"") : "";
      var us = (p.impactUnits||[]).filter(function(u){ return u && u.cop; });
      var barata = null;
      for (var k=0;k<us.length;k++) if (!barata || us[k].cop < barata.cop) barata = us[k];
      var etiqueta = barata ? (barata[lang]||barata.es||"") : "";
      html += '<a class="hfund" href="#fundacion/'+encodeURIComponent(p.id)+'">'
            + '<b>'+escapeHtml(p.name)+'</b>'
            + (area ? '<span class="mu">'+escapeHtml(area)+'</span>' : '')
            + (pob ? '<span class="hfund-pob">'+escapeHtml(pob)+'</span>' : '')
            + (barata && etiqueta
                ? '<span class="hfund-un"><i>'+escapeHtml(t(barata.verificada ? "home.funds.una" : "home.funds.rep"))+'</i>'
                  + escapeHtml(etiqueta) + ': ' + escapeHtml(fmtCOP(barata.cop)) + '</span>'
                : '')
            + '<span class="hfund-go" aria-hidden="true">&rarr;</span></a>';
    }
    el.innerHTML = n ? html : '<p class="mu">'+escapeHtml(t("home.funds.vacio"))+'</p>';
  });
}
// Muro "Aliadas que aportan" (#hub): fundaciones cuyo rol incluye 'aporta'.
// Misma fuente (partners.json); muestra QUÉ le entrega cada una al Hub y a Give&Grow.
function renderAportantes(){
  var el = document.getElementById("aportantes-grid"); if (!el) return;
  var empty = document.getElementById("aportantes-empty");
  loadPartners().then(function(list){
    var html = "", n = 0;
    for (var i=0;i<list.length;i++){
      var p = list[i];
      if (p.type !== "foundation" || !fundAporta(p)) continue;
      n++;
      var area = p.area ? (p.area[lang]||p.area.es||"") : "";
      var aporta = p.aporta ? (p.aporta[lang]||p.aporta.es||"") : "";
      html += '<a class="pcard pcard-emp" href="#fundacion/'+encodeURIComponent(p.id)+'">'
            + ((p.logo && canShowLogo(p)) ? '<img class="pcard-logo" src="'+escapeHtml(p.logo)+'" alt="" loading="lazy">' : '')
            + '<span class="pcard-body"><b>'+escapeHtml(p.name)+'</b>'
            + (area ? '<span class="mu">'+escapeHtml(area)+'</span>' : '')
            + '<span class="emp-mods"><span class="emp-mod">'+escapeHtml(t("net.type.foundation.aporta"))+'</span></span>'
            + (aporta ? '<span class="emp-recips"><span class="emp-recip"><i>'+escapeHtml(t("emp.card.aporta"))+'</i> '+escapeHtml(aporta)+'</span></span>' : '')
            + '</span><span class="pcard-go" aria-hidden="true">&rarr;</span></a>';
    }
    el.innerHTML = html;
    el.style.display = n ? "" : "none";
    if (empty) empty.style.display = n ? "none" : "";
  });
}
// Muro de empresas aliadas (#empresas). Misma fuente que fundaciones (partners.json),
// filtrado a type:company. Sin aliadas verificadas -> estado semilla honesto.
function renderEmpresas(){
  var el = document.getElementById("empresas-grid"); if (!el) return;
  var empty = document.getElementById("empresas-empty");
  /* TAMBIÉN LOS COMERCIOS DEL PROGRAMA DE GRATITUD (14 oct 2026, Social Fest).
     Una empresa que ofrece un beneficio a los miembros ES una empresa aliada, y
     la modalidad «Programa de Gratitud» ya existía para estas tarjetas. Se leen
     de gratitud.json —su única fuente— y NO se copian a partners.json: allí el
     mapa le pondría un segundo pin a quien ya tiene el suyo desde Gratitud. La
     tarjeta lleva a su ficha de comercio, que es donde está su beneficio. */
  Promise.all([loadPartners(), loadGratitud()]).then(function(res){
    var list = res[0] || [], grat = res[1];
    var html = "", n = 0;
    for (var i=0;i<list.length;i++){
      var p = list[i]; if (p.type !== "company") continue;
      n++;
      var sector = p.sector ? (p.sector[lang]||p.sector.es||"") : "";
      var mods = Array.isArray(p.modalidad) ? p.modalidad : [];
      var tags = mods.map(function(m){ return '<span class="emp-mod">'+escapeHtml(t("emp.mod."+m))+'</span>'; }).join("");
      var aporta = p.aporta ? (p.aporta[lang]||p.aporta.es||"") : "";
      var recibe = p.recibe ? (p.recibe[lang]||p.recibe.es||"") : "";
      var recip = "";
      if (aporta) recip += '<span class="emp-recip"><i>'+escapeHtml(t("emp.card.aporta"))+'</i> '+escapeHtml(aporta)+'</span>';
      if (recibe) recip += '<span class="emp-recip"><i>'+escapeHtml(t("emp.card.recibe"))+'</i> '+escapeHtml(recibe)+'</span>';
      var inner = ((p.logo && canShowLogo(p)) ? '<img class="pcard-logo" src="'+escapeHtml(p.logo)+'" alt="" loading="lazy">' : '')
        + '<span class="pcard-body"><b>'+escapeHtml(p.name)+'</b>'
        + (sector ? '<span class="mu">'+escapeHtml(sector)+'</span>' : '')
        + (tags ? '<span class="emp-mods">'+tags+'</span>' : '')
        + (recip ? '<span class="emp-recips">'+recip+'</span>' : '')
        + '</span>';
      /* A LA FICHA, no a su sitio web. Antes la tarjeta saltaba fuera del sitio
         —o no llevaba a ninguna parte si la empresa no tenía web—; ahora abre su
         ficha, y su web va dentro, en los enlaces. */
      html += '<a class="pcard pcard-emp" href="#empresa/'+encodeURIComponent(p.id)+'">'+inner
        + '<span class="pcard-go" aria-hidden="true">&rarr;</span></a>';
    }
    var comercios = (grat && grat.comercios) || [], cats = (grat && grat.categorias) || {};
    for (var j=0;j<comercios.length;j++){
      var c = comercios[j]; if (c.status !== "activa") continue;
      n++;
      var cat = cats[c.categoria] ? (cats[c.categoria][lang]||cats[c.categoria].es||"") : "";
      var donde = [cat, c.ciudad || ""].filter(Boolean).join(" · ");
      var ben = c.beneficio ? (c.beneficio[lang]||c.beneficio.es||"") : "";
      html += '<a class="pcard pcard-emp" href="#comercio/'+encodeURIComponent(c.id)+'">'
        + ((c.logo && c.consent && c.consent.logo === true) ? '<img class="pcard-logo" src="'+escapeHtml(c.logo)+'" alt="" loading="lazy">' : '')
        + '<span class="pcard-body"><b>'+escapeHtml(c.name)+'</b>'
        + (donde ? '<span class="mu">'+escapeHtml(donde)+'</span>' : '')
        + '<span class="emp-mods"><span class="emp-mod">'+escapeHtml(t("emp.mod.gratitud"))+'</span></span>'
        + (ben ? '<span class="emp-recips"><span class="emp-recip"><i>'+escapeHtml(t("emp.card.aporta"))+'</i> '+escapeHtml(ben)+'</span></span>' : '')
        + '</span><span class="pcard-go" aria-hidden="true">&rarr;</span></a>';
    }
    el.innerHTML = html;
    el.style.display = n ? "" : "none";
    if (empty) empty.style.display = n ? "none" : "";
  });
}
// Política de Privacidad (#privacidad). Documento largo y bilingüe: vive en
// data/privacidad.json, la misma fuente que el Worker sirve en /privacidad y
// /privacy con el texto en el HTML, para quien llega sin JavaScript (auditoría
// para inversionistas, 12 oct 2026). Antes estaba aquí y solo existía con JS.
// El HTML es del repositorio, no de un formulario: entra tal cual.
var PRIVACY = null, PRIVACY_CARGA = null;
function renderPrivacy(){
  var el = document.getElementById("privacy-body"); if (!el) return;
  if (PRIVACY){ el.innerHTML = PRIVACY[lang] || PRIVACY.es; return; }
  if (!PRIVACY_CARGA){
    PRIVACY_CARGA = fetch("/data/privacidad.json")
      .then(function(r){ if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function(j){ PRIVACY = j; })
      .catch(function(){ PRIVACY_CARGA = null; });
  }
  PRIVACY_CARGA.then(function(){
    if (PRIVACY){ renderPrivacy(); return; }
    /* Si el JSON no llegó, la política sigue a un clic: la página del Worker
       la tiene en el HTML. */
    el.innerHTML = lang === "en"
      ? "<p><a href=\"/privacy\">Read the privacy policy</a></p>"
      : "<p><a href=\"/privacidad\">Leer la política de privacidad</a></p>";
  });
}
/* ═══ LA FICHA COMO REGISTRO — fundaciones y comercios ═══════════════════
   Rediseño del 26 sep 2026, a pedido de Sebas («no se ve bien»). Lo que había:
   · las etiquetas del encabezado (zona, población, años) iban en un .eco-row,
     que CENTRA su contenido: quedaban corridas hacia dentro, sin alinearse ni
     con el título ni con el logo. Y tenían forma de botón sin serlo.
   · el texto largo corría a ~120 caracteres por línea, en gris y en tamaño de
     entradilla: difícil de leer.
   · barras de acento a la izquierda en la cita y en el cupón, el patrón que la
     auditoría visual marcó; y en el comercio, «Instagram» centrado y suelto
     por el mismo .eco-row.

   Ahora las dos fichas comparten una estructura: encabezado (logo, ceja con el
   tipo, nombre, entradilla), una franja de DATOS con regla fuerte —la misma
   gramática de libro que Transparencia: una ficha es papel, no vidrio—, y un
   cuerpo en dos columnas cuya columna lateral lleva la pieza firma de cada
   tipo: lo que logra tu aporte en una fundación, el cupón en un comercio.

   ESCALA. Todo sale de partners.json y gratitud.json y cada bloque es
   opcional: una aliada nueva con la mitad de los campos se ve completa, no
   rota. Si una ficha no tiene texto ni galería, el cuerpo pasa a una columna
   para no dejar una columna vacía al lado de la lateral. */
function fichaDatos(pares){
  var filas = pares.filter(function(x){ return x && x[1]; });
  if (!filas.length) return "";
  return '<dl class="ficha-datos">' + filas.map(function(x){
    return '<div><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>';
  }).join("") + '</dl>';
}
/* Los valores llegan YA escapados: esta función solo arma. */
function fichaCabecera(o){
  return '<a class="card-link ficha-volver" href="'+o.backHref+'">&larr; '+o.backLabel+'</a>'
    + '<header class="ficha-head'+(o.logo ? '' : ' sin-logo')+'">'
    + (o.logo ? '<img class="ficha-logo" src="'+o.logo+'" alt="'+(o.logoAlt||"")+'">' : '')
    + '<div class="ficha-titulo">'
    + (o.ceja ? '<span class="ey">'+o.ceja+'</span>' : '')
    + '<h1 class="ficha-name">'+o.nombre+'</h1>'
    + (o.entradilla ? '<p class="ficha-tagline">'+o.entradilla+'</p>' : '')
    + '</div></header>';
}
function fichaCuerpo(principal, lateral, extra){
  var solo = !principal.replace(/<[^>]*>/g, "").trim();
  return '<div class="ficha-cuerpo'+(solo ? ' solo' : '')+(extra ? ' '+extra : '')+'">'
    + (solo ? '' : '<div class="ficha-main">'+principal+'</div>')
    + '<aside class="ficha-aside">'+lateral+'</aside></div>';
}
function fichaEnlaces(links){
  var l = links.filter(Boolean);
  return l.length ? '<p class="ficha-enlaces">'+l.join("")+'</p>' : "";
}
function fichaBloques(titulo, items){
  if (!items || !items.length) return "";
  return '<h2 class="ficha-sec">'+titulo+'</h2><div class="ficha-prog">'+items.join("")+'</div>';
}

function renderFicha(fid){
  var el = document.getElementById("ficha-body"); if (!el) return;
  loadPartners().then(function(list){
    var p = null;
    for (var i=0;i<list.length;i++){ if (list[i].id === fid){ p = list[i]; break; } }
    if (!p){ go("hub"); return; }
    applyFichaMeta(p);
    var pr = p.profile || {};
    var esc = escapeHtml;
    var pick = function(o){ return o ? esc(o[lang]||o.es||"") : ""; };
    var area = pick(p.area), pob = pick(p.poblacion), badge = pick(pr.badge),
        years = pick(pr.years), about = pick(pr.about), hubTxt = pick(pr.hub),
        quote = pick(pr.quote), tagline = pick(pr.tagline);
    var u = (p.impactUnits && p.impactUnits[0]) || null;

    var html = fichaCabecera({
      backHref: "#hub", backLabel: t("ficha.back"),
      logo: (p.logo && canShowLogo(p)) ? esc(p.logo) : "",
      ceja: badge, nombre: esc(p.name), entradilla: tagline
    });
    html += fichaDatos([
      [t("ficha.k.zona"), area],
      [t("ficha.k.pob"), pob],
      [t("ficha.k.anios"), years],
      [t("ficha.lider"), pr.leader ? esc(pr.leader) : ""]
    ]);

    var main = "";
    main += (function(){
      var r = respaldo(p); if (!r) return "";
      var img = (r.logo && canShowLogo(r)) ? '<img src="'+esc(r.logo)+'" alt="" loading="lazy">' : '';
      return '<a class="sello" href="#fundacion/'+encodeURIComponent(r.id)+'">'
           + img
           + '<span><b>'+esc(t("sello.respaldo").replace("{f}", r.name))+'</b>'
           + '<small>'+esc(t("sello.nota").replace("{f}", r.name))+'</small></span>'
           + '<span class="sello-go" aria-hidden="true">&rarr;</span></a>';
    })();
    if (about) main += '<p class="ficha-about">'+about+'</p>';
    if (quote) main += '<blockquote class="ficha-quote">'+quote+'</blockquote>';
    main += fichaBloques(t("ficha.prog.t"), (pr.programs||[]).map(function(g){
      var gLogo = g.logo ? '<div class="prog-logo"><img src="'+esc(g.logo)+'" alt="'+esc(progFicha(g))+'" loading="lazy"></div>' : '';
      return '<div class="fprog">'+gLogo+'<h3>'+esc(progFicha(g))+'</h3><p>'+esc((g.desc && (g.desc[lang]||g.desc.es))||"")+'</p></div>';
    }));
    /* LAS LÍNEAS DE TRABAJO, que no son lo mismo que los programas: un programa
       es algo que está corriendo y se puede contar; una línea es el marco que
       explica por qué existe. Primero lo que hay, después el marco. Opcional. */
    main += fichaBloques(t("ficha.lineas.t"), (pr.lineas||[]).map(function(ln){
      return '<div class="fprog"><h3>'+esc(progFicha(ln))+'</h3><p>'+esc((ln.desc && (ln.desc[lang]||ln.desc.es))||"")+'</p></div>';
    }));
    main += fichaBloques(t("sello.red.t"), respaldadas(p).map(function(hh){
      return '<a class="fprog fprog-link" href="#fundacion/'+encodeURIComponent(hh.id)+'">'
           + '<h3>'+esc(hh.name)+' <span aria-hidden="true">&rarr;</span></h3>'
           + '<p>'+esc((hh.area && (hh.area[lang]||hh.area.es))||"")+'</p></a>';
    }));
    /* Galería curada auto-alojada (consentimiento verificado en canShowGallery) */
    if (p.type === "foundation"){
      var gal = (canShowGallery(p) && p.gallery && p.gallery.length) ? p.gallery : null;
      main += '<h2 class="ficha-sec">'+t("ficha.gal.t")+'</h2>';
      if (gal){
        main += '<div class="gal-strip" role="list">';
        for (var gi=0; gi<gal.length; gi++){
          var ph = gal[gi], alt = (ph.alt && (ph.alt[lang]||ph.alt.es)) || "";
          main += '<button type="button" class="gal-item" role="listitem" aria-label="'+t("ficha.gal.open")+'" data-act="openLightbox(\''+esc(p.id)+'\','+gi+')">'
                + '<img src="'+esc(ph.src)+'"'
                + (function(){ var ss = fotoSrcset(ph.src); return ss
                    /* .gal-item mide min(300px,72vw); 300/0.72 = 416.7px. */
                    ? ' srcset="'+esc(ss)+'" sizes="(max-width:416px) 72vw, 300px"' : ''; })()
                + ' alt="'+esc(alt)+'" loading="lazy"></button>';
        }
        main += '</div>';
      } else {
        main += '<p class="ficha-vacio">'+t("ficha.gal.empty")+'</p>';
      }
    }
    if (hubTxt) main += '<h2 class="ficha-sec">'+t("ficha.hub.t")+'</h2><p class="ficha-texto">'+hubTxt+'</p>';
    main += fichaEnlaces([
      p.url ? '<a href="'+esc(p.url)+'" target="_blank" rel="noopener">'+t("ficha.web")+' &#8599;</a>' : '',
      p.instagram ? '<a href="'+esc(p.instagram)+'" target="_blank" rel="noopener">Instagram &#8599;</a>' : '',
      '<button type="button" id="ficha-share" class="ficha-share" data-act="shareFicha(\''+esc(p.id)+'\')">'+t("ficha.share")+'</button>'
    ]);

    /* LA PIEZA FIRMA: lo que logra tu aporte aquí, con la unidad real de la
       aliada. Sin unidad definida, la lateral queda con la invitación a donar
       y sin inventar una cifra. */
    var lat = '<div class="ficha-apoyo">'
      + '<span class="ey">'+t("ficha.aside.ey")+'</span>'
      + '<h2>'+(u ? t("ficha.imp.t") : t("ficha.cta.t"))+'</h2>';
    if (u){
      /* Con varias unidades, se elige el programa primero: cada uno tiene
         su costo y sus montos. «Donar ahora» lleva ese programa y ese monto
         a la calculadora (19 nov 2026, pedido de Sebas). */
      var us = p.impactUnits;
      if (us.length > 1){
        lat += '<p class="fimp-cap">'+t("ficha.imp.prog")+'</p><div class="fimp-units" role="group" aria-label="'+esc(t("ficha.imp.prog"))+'">' + us.map(function(x,xi){
          return '<button type="button" class="fimp-u'+(xi===0?' on':'')+'" aria-pressed="'+(xi===0)+'" data-act="fichaImpUnidad(this,\''+esc(p.id)+'\','+xi+')">'+esc(progNombre(x))+'</button>';
        }).join('') + '</div>';
      }
      lat += '<div class="fimp-row" id="fimp-row">' + fimpMontos(p.id, u) + '</div><p id="fimp-out" data-fid="'+esc(p.id)+'" data-ui="0"></p><div id="fimp-inc" class="fimp-inc" hidden></div>';
    }
    lat += '<a class="ficha-cta-btn" href="/donar"'+(u ? ' data-act="donarDesdeFicha(\''+esc(p.id)+'\')"' : '')+'>'+t("ficha.cta.btn")+'</a>'
      + '<p class="ficha-apoyo-nota">'+t("ficha.cta.p")+'</p>' + tiraHtml() + '</div>';

    html += fichaCuerpo(main, lat, "");
    el.innerHTML = html;
    var q0 = el.querySelector(".fimp-q.on");
    if (q0) fichaImpCalc(q0, p.id);
  });
}
/* Consentimiento: hook (Tarea 6 lo conecta al bloque consent{} de partners.json) */
function canShowGallery(p){
  if (p.type === "hub") return true;
  return !!(p.consent && p.consent.photos === true);
}
/* EL SELLO DE RESPALDO.
   ==========================================================================
   Una fundación sombrilla —hoy Ancla Colombia— financia, supervisa y acompaña
   programas de organizaciones locales. Cuando esas organizaciones entren al HUB
   por su cuenta, su ficha tiene que decir de dónde viene ese respaldo: es la
   mitad de la información que un donante necesita para entender qué está
   mirando.

   SE DERIVA, NO SE ESCRIBE. La organización respaldada solo declara
   `respaldadaPor: "<id>"`. El nombre, el logo y el permiso para enseñarlo salen
   de la entrada de quien respalda, que es la única fuente. Así, el día que a esa
   fundación se le retire el consentimiento del logo, el sello se queda sin logo
   en TODAS partes sin tocar una sola ficha más; y si se la saca de
   `partners.json`, el sello desaparece entero. Escribir el nombre a mano en cada
   ficha habría creado tantas copias que revocar como organizaciones respaldadas.

   «RESPALDADA POR» Y NO «PROGRAMA DE», y la diferencia importa. Ancla no ejecuta
   por ellas: financia y supervisa programas que lideran organizaciones locales
   —lo dice su propia descripción—. Llamarlas «programa de Ancla» borraría su
   autonomía, que es justo lo que el HUB existe para no hacer. */
function respaldo(p){
  if (!p || !p.respaldadaPor) return null;
  var lista = PARTNERS_DATA || PARTNERS_FALLBACK || [];
  for (var i=0;i<lista.length;i++){
    if (lista[i].id === p.respaldadaPor) return lista[i];
  }
  return null;  /* se la sacaron de la red: el sello no se pinta */
}

/* Las organizaciones que respalda una sombrilla. Se usa en SU ficha, y devuelve
   vacío mientras no haya ninguna — así no se dibuja una sección prometiendo una
   red que todavía no existe. */
function respaldadas(p){
  var lista = PARTNERS_DATA || PARTNERS_FALLBACK || [], out = [];
  for (var i=0;i<lista.length;i++){
    if (lista[i].respaldadaPor === p.id) out.push(lista[i]);
  }
  return out;
}

function canShowLogo(p){
  if (p.type === "hub") return true;
  return !!(p.consent && p.consent.logo === true);
}
/* Lightbox nativo con <dialog>: sin librerías, accesible, ESC cierra */
var LB = { list:null, ix:0 };
function ensureLightbox(){
  var d = document.getElementById("gal-lb");
  if (d) return d;
  d = document.createElement("dialog");
  d.id = "gal-lb"; d.className = "gal-lb";
  d.innerHTML = '<button type="button" class="gal-lb-btn gal-lb-x" aria-label="'+t("ficha.gal.close")+'" data-act="closeGalLb()">'
    + '<svg class="ic-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button>'
    + '<button type="button" class="gal-lb-btn gal-lb-prev" aria-label="'+t("ficha.gal.prev")+'" data-act="stepLightbox(-1)">'
    + '<svg class="ic-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="14 6 8 12 14 18"/></svg></button>'
    + '<figure class="gal-lb-fig"><img id="gal-lb-img" alt=""><figcaption id="gal-lb-cap" class="mu"></figcaption></figure>'
    + '<button type="button" class="gal-lb-btn gal-lb-next" aria-label="'+t("ficha.gal.next")+'" data-act="stepLightbox(1)">'
    + '<svg class="ic-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="10 6 16 12 10 18"/></svg></button>';
  d.addEventListener("click", function(e){ if (e.target === d) closeGalLb(); });
  d.addEventListener("keydown", function(e){
    if (e.key === "ArrowLeft") stepLightbox(-1);
    else if (e.key === "ArrowRight") stepLightbox(1);
  });
  document.body.appendChild(d);
  return d;
}
function openLightbox(pid, ix){
  loadPartners().then(function(list){
    var p = null;
    for (var i=0;i<list.length;i++){ if (list[i].id === pid){ p = list[i]; break; } }
    if (!p || !canShowGallery(p) || !p.gallery || !p.gallery.length) return;
    LB.list = p.gallery; LB.ix = ix || 0;
    var d = ensureLightbox();
    paintLightbox();
    if (!d.open) d.showModal();
  });
}
function paintLightbox(){
  var ph = LB.list[LB.ix]; if (!ph) return;
  var alt = (ph.alt && (ph.alt[lang]||ph.alt.es)) || "";
  var img = document.getElementById("gal-lb-img");
  img.src = ph.src; img.alt = alt;
  document.getElementById("gal-lb-cap").textContent = alt;
  var multi = LB.list.length > 1;
  document.querySelector(".gal-lb-prev").style.display = multi ? "" : "none";
  document.querySelector(".gal-lb-next").style.display = multi ? "" : "none";
}
function stepLightbox(d){
  if (!LB.list) return;
  LB.ix = (LB.ix + d + LB.list.length) % LB.list.length;
  paintLightbox();
}
function closeGalLb(){
  var d = document.getElementById("gal-lb");
  if (d && d.open) d.close();
}

/* ---------- FAQ ---------- */
function toggleFaq(btn){
  var item = btn.parentElement;
  var ans = item.querySelector(".faq-a");
  var open = item.classList.toggle("open");
  ans.style.maxHeight = open ? (ans.scrollHeight + "px") : "0";
  btn.setAttribute("aria-expanded", open ? "true" : "false");
}

/* ---------- ALMA chat ---------- */
// El system prompt, el modelo y max_tokens viven en el WORKER DE ESTE MISMO
// SITIO (/api/alma), fijos del lado del servidor. El cliente solo manda los
// mensajes: si pidiera modelo o system, se ignoran.
//
// Vivía en un Worker aparte que se actualizaba pegando código en el dashboard, y
// fue lo único del ecosistema que pasó un mes desincronizado — el prompt viejo
// le decía a una familia con la casa agrietada que fuera a la alcaldía. Al ser
// del mismo origen ya no hace falta CORS ni preconnect a un host externo.
var almaHistory = [];
function almaFmt(text){
  var s = String(text).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  // links [label](url)
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, function(m,l,u){ return '<a href="'+u+'" target="_blank" rel="noopener">'+l+'</a>'; });
  // bare http(s) urls
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, function(m,pre,u){ return pre+'<a href="'+u+'" target="_blank" rel="noopener">'+u+'</a>'; });
  // Las páginas del sitio se vuelven botones que cierran el chat y llevan ahí.
  s = almaEnlacesInternos(s);
  // bold
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  var lines = s.split(/\n/), out = [], i = 0;
  function inline(t){ return t; }
  while (i < lines.length){
    if (/^\s*[-*]\s+/.test(lines[i])){
      var ul = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])){ ul.push("<li>"+lines[i].replace(/^\s*[-*]\s+/,"")+"</li>"); i++; }
      out.push("<ul>"+ul.join("")+"</ul>"); continue;
    }
    if (/^\s*\d+\.\s+/.test(lines[i])){
      var ol = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])){ ol.push("<li>"+lines[i].replace(/^\s*\d+\.\s+/,"")+"</li>"); i++; }
      out.push("<ol>"+ol.join("")+"</ol>"); continue;
    }
    if (/^\s*$/.test(lines[i])){ i++; continue; }
    var para = [];
    while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i])){ para.push(lines[i]); i++; }
    out.push("<p>"+para.join("<br>")+"</p>");
  }
  return out.join("");
}
/* LAS PÁGINAS QUE NOMBRA ALMA SE PUEDEN VISITAR (14 oct 2026). El prompt ya le
   hacía decir «repórtala en #reportar», pero eso salía como texto: la persona
   tenía que cerrar el chat y buscar la página. Ahora una dirección con
   almohadilla que sea una ruta real del sitio —y también un enlace completo a
   thegiveandgrowproject.org/#ruta— se vuelve un botón que cierra el chat y
   lleva ahí, en esta misma pestaña. Lo que no es una ruta se queda como texto:
   nada de enlaces a páginas inventadas. El texto ya llega escapado. */
function almaNombreRuta(r){
  if (r === "inicio") return lang === "en" ? "Home" : "Inicio";
  var m = ROUTE_META[r];
  var tt = m && m.t ? (m.t[lang] || m.t.es || "") : "";
  return tt ? tt.split(" · ")[0] : "#" + r;
}
function almaBotonRuta(r){
  return '<a href="#' + r + '" class="alma-ir" data-act="almaIr(\'' + r + '\')">' + escapeHtml(almaNombreRuta(r)) + ' &rarr;</a>';
}
function almaEnlacesInternos(s){
  s = s.replace(/<a href="https?:\/\/(?:www\.)?thegiveandgrowproject\.org\/#([a-z][a-z0-9-]*)" target="_blank" rel="noopener">[^<]*<\/a>/g, function(m, r){
    return isSpaRoute(r) ? almaBotonRuta(r) : m;
  });
  return s.replace(/(^|[\s(«])#([a-z][a-z0-9-]*)(?=$|[\s).,;:!?»])/g, function(m, pre, r){
    return isSpaRoute(r) ? pre + almaBotonRuta(r) : m;
  });
}
function almaIr(r){
  almaPanel(false);
  go(r);
}
/* ALMA INVITA CON PREGUNTAS DE LA PÁGINA (17 oct 2026). La primera versión
   (14 oct) era un aviso igual en todas las páginas, a los 4,5 s, que decía
   «ALMA» cuatro veces, tapaba las tarjetas del hero y los resultados de
   #socialfest, y cuyo único botón abría un chat vacío: la persona todavía
   tenía que inventarse la pregunta. Ahora:
     · QUÉ DICE: dos o tres preguntas reales de ESA página. Tocar una abre ALMA
       y la envía, así que el primer clic ya trae una respuesta. Solo están las
       que ALMA responde bien con su prompt: se probaron una a una contra
       /api/alma el 17 oct 2026, y se quitaron las que inventaban detalles.
       Cada pregunta se entiende sola, porque ALMA no sabe desde qué página le
       escriben. Una ruta sin lista no muestra nada.
     · CUÁNDO: por intención, no por reloj. Nunca en la primera pantalla —que
       es el hero—; después, al leer un tercio de la página o tras 20 s en
       ella. Nunca encima de un formulario ni con un campo en uso.
     · CUÁNTAS VECES: si la cierra, no vuelve en esa ruta (localStorage). Si
       abre ALMA, tampoco: ya sabe que está ahí. En las rutas donde se decide
       un pago, una vez por sesión como mucho, aunque no la cierre.
   No roba el foco ni se anuncia: es una sugerencia, no un diálogo. */
var ALMA_INTRO_KEY = "gg-alma-invita";
var ALMA_INTRO_RUTAS = {
  "inicio":        ["rastro","entrar","empresa"],
  "origen":        ["quien","desde"],
  "hub":           ["entrar","hubcosto"],
  "fundaciones":   ["entrar","hubcosto","hubdespues"],
  "socialfest":    ["entrar","hubcosto","empresa"],
  "empresas":      ["empresa","journey"],
  "voluntariado":  ["journey","ingque"],
  "donar":         ["transferir","cert","renta"],
  "reportar":      ["recibo","cert"],
  "rastrea":       ["acta","recibo"],
  "mi-aporte":     ["acta","recibo"],
  "membresias":    ["exterior","gratnivel","renta"],
  "gratitud":      ["comercios","gratnivel"],
  "transparencia": ["efirma","desde","logros"],
  "teoria-de-cambio": ["logros","horas"],
  "impacto":       ["logros","rastro"],
  "brigada":       ["brigada","insumos"],
  "proyecto":      ["habitable","peligro"],
  "vivienda":      ["habitable","peligro"],
  "casas":         ["habitable","aportar"],
  "apadrinar":     ["reserva","aportar"],
  "ingenieros":    ["ingque","ingdecl"]
};
var ALMA_INTRO_DECISION = { donar:1, reportar:1, membresias:1, apadrinar:1 };
var ALMA_INTRO_TIEMPO = 20000;
/* Lo que la invitación no puede tapar. El chequeo es geométrico: se mide
   dónde caería y se mira si pisa alguno de estos de la página activa. */
var ALMA_INTRO_EVITA = "form, .calc, #mb-elige, .field, .ally-form, input:not([type=hidden]), select, textarea";
var almaInv = { ruta:null, desde:0, reloj:null, visible:false };
function almaIntroMemoria(){
  try { var m = JSON.parse(localStorage.getItem(ALMA_INTRO_KEY) || "{}"); return (m && typeof m === "object") ? m : {}; }
  catch (e) { return {}; }
}
function almaIntroRecordar(r){
  if (!r) return;
  try { var m = almaIntroMemoria(); m[r] = 1; localStorage.setItem(ALMA_INTRO_KEY, JSON.stringify(m)); } catch (e) {}
}
function almaIntroEnSesion(r){ try { return sessionStorage.getItem(ALMA_INTRO_KEY + ":" + r) === "1"; } catch (e) { return false; } }
function almaIntroElegible(r){
  if (!ALMA_INTRO_RUTAS[r] || almaIntroMemoria()[r]) return false;
  return !(ALMA_INTRO_DECISION[r] && almaIntroEnSesion(r));
}
function almaIntroOcultar(recordar){
  var el = document.getElementById("alma-intro");
  if (recordar && almaInv.visible) almaIntroRecordar(almaInv.ruta);
  almaInv.visible = false;
  document.body.classList.remove("alma-invita");
  if (!el || el.hidden) return;
  el.classList.remove("on", "aparte");
  el.hidden = true;
}
function almaIntroCerrar(){
  /* El foco estaba en la X, que desaparece: se deja en el botón de ALMA, que
     es a lo que la invitación apuntaba. Solo si el foco estaba dentro. */
  var el = document.getElementById("alma-intro");
  var dentro = el && el.contains(document.activeElement);
  almaIntroOcultar(true);
  var b = document.getElementById("alma-open");
  if (dentro && b) b.focus();
}
function almaPregunta(k){
  almaIntroOcultar(true);
  /* El panel devuelve el foco, al cerrarse, a lo que lo tenía al abrirse; la
     pregunta que se tocó ya no existe, así que se le da al botón de ALMA. */
  var b = document.getElementById("alma-open");
  if (b) b.focus();
  almaPanel(true);
  almaAsk(t("alma.q." + k));
}
/* ¿Pisa algo que no se puede tapar? Se mide con la caja ya puesta. */
function almaIntroPisa(el){
  var a = el.getBoundingClientRect();
  if (!a.width) return false;
  var pag = document.querySelector(".page.active");
  if (!pag) return false;
  var cs = pag.querySelectorAll(ALMA_INTRO_EVITA);
  for (var i = 0; i < cs.length; i++){
    var b = cs[i].getBoundingClientRect();
    if (b.width && b.height && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top) return true;
  }
  return false;
}
function almaIntroOcupado(){
  var ae = document.activeElement;
  if (ae && ae.matches && ae.matches("input, select, textarea")) return true;
  var p = document.getElementById("alma-panel");
  if (p && p.classList.contains("open")) return true;
  return document.body.classList.contains("menu-open");
}
function almaIntroPintar(r){
  var el = document.getElementById("alma-intro"), ul = document.getElementById("alma-intro-qs");
  if (!el || !ul) return null;
  ul.innerHTML = ALMA_INTRO_RUTAS[r].map(function(k){
    return '<li><button type="button" class="alma-intro-q" data-act="almaPregunta(\'' + k + '\')" data-i18n="alma.q.' + k + '">' + escapeHtml(t("alma.q." + k)) + '</button></li>';
  }).join("");
  if (!ul.dataset.oye){
    ul.dataset.oye = "1";
    ul.addEventListener("scroll", function(){ almaIntroMas(ul); }, { passive:true });
  }
  return el;
}
/* En el teléfono las preguntas se deslizan de lado: ¿queda alguna a la
   derecha, o ya se pasó alguna a la izquierda? */
function almaIntroMas(ul){
  ul.classList.toggle("mas", ul.scrollLeft + ul.clientWidth < ul.scrollWidth - 4);
  ul.classList.toggle("antes", ul.scrollLeft > 4);
}
function almaIntroMirar(){
  var r = currentRoute;
  if (r !== almaInv.ruta) return;
  var el = document.getElementById("alma-intro");
  if (almaInv.visible){
    /* Ya está a la vista: si al desplazarse cae sobre un formulario, se aparta
       sin cerrarse, y vuelve cuando el formulario sale de debajo. */
    if (el) el.classList.toggle("aparte", almaIntroPisa(el) || almaIntroOcupado());
    return;
  }
  if (!almaIntroElegible(r) || almaIntroOcupado()) return;
  var y = window.pageYOffset || 0, vh = window.innerHeight || 1;
  var total = Math.max(1, document.documentElement.scrollHeight - vh);
  if (y < vh * 0.8) return;
  if (y / total < 0.33 && Date.now() - almaInv.desde < ALMA_INTRO_TIEMPO) return;
  el = almaIntroPintar(r);
  if (!el) return;
  el.hidden = false;
  if (almaIntroPisa(el)){ el.hidden = true; return; }
  almaIntroMas(document.getElementById("alma-intro-qs"));
  almaInv.visible = true;
  document.body.classList.add("alma-invita");
  if (ALMA_INTRO_DECISION[r]){ try { sessionStorage.setItem(ALMA_INTRO_KEY + ":" + r, "1"); } catch (e) {} }
  requestAnimationFrame(function(){ el.classList.add("on"); });
}
/* La llama go() al entrar en cada ruta: lo de la ruta anterior se va sin
   recordarse (no la cerró: se fue), y el reloj vuelve a empezar. */
function almaIntroRuta(r){
  almaIntroOcultar(false);
  clearTimeout(almaInv.reloj);
  almaInv.ruta = r; almaInv.desde = Date.now();
  if (almaIntroElegible(r)) almaInv.reloj = setTimeout(almaIntroMirar, ALMA_INTRO_TIEMPO + 50);
}
function initAlmaIntro(){
  var pendiente = false;
  window.addEventListener("scroll", function(){
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function(){ pendiente = false; almaIntroMirar(); });
  }, { passive:true });
  /* Escape la cierra cuando no hay otra cosa a la que le toque: con el foco
     dentro de ella o en ningún control. */
  document.addEventListener("keydown", function(e){
    if (e.key !== "Escape" || !almaInv.visible) return;
    var el = document.getElementById("alma-intro"), ae = document.activeElement;
    if ((el && el.contains(ae)) || !ae || ae === document.body) almaIntroCerrar();
  });
  if (almaInv.ruta !== currentRoute) almaIntroRuta(currentRoute);
}
function almaPush(role, html){
  var box = document.getElementById("alma-msgs");
  var div = document.createElement("div");
  div.className = "amsg " + (role==="you" ? "you" : "bot");
  div.innerHTML = html;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}
var almaBusy = false;
function almaSetBusy(b){
  almaBusy = b;
  var inp = document.getElementById("alma-input"), btn = document.getElementById("alma-send");
  if (inp) inp.disabled = b;
  if (btn){ btn.disabled = b; btn.style.opacity = b ? "0.6" : ""; }
}
/* ---------- Panel lateral de ALMA ----------
   ALMA dejó de ser una página (v5 Fase 2): es una columna disponible en cualquier
   ruta. Maneja foco (trampa + retorno al disparador), Esc y el estado aria. */
var almaLastFocus = null;
/* EN UN TELÉFONO NO SE ENFOCA LA CAJA SOLA (auditoría 28 sep 2026). Enfocarla
   abre el teclado, que tapa media pantalla justo cuando la persona iba a leer el
   saludo y los chips; y en iOS, con letra menor de 16px, además hacía zoom. Con
   ratón o teclado sí se enfoca: ahí no hay teclado que aparezca y ahorra un clic.
   Se pregunta por el PUNTERO y no por el ancho, porque una tableta ancha también
   saca el teclado. */
function almaTactil(){
  try { return !!(window.matchMedia && window.matchMedia("(pointer:coarse)").matches); } catch (e) { return false; }
}
function almaPanel(open){
  var p = document.getElementById("alma-panel");
  if (!p) return false;
  var s = document.getElementById("alma-scrim");
  var b = document.getElementById("alma-open");
  if (open){
    // Los chips se arman con la ruta desde la que se abrió: ALMA responde en contexto.
    almaFromRoute = currentRoute || "inicio";
    almaIntroOcultar(false);
    almaIntroRecordar(currentRoute);
    renderAlmaChips();
    almaLastFocus = document.activeElement;
    p.classList.add("open"); if (s) s.classList.add("open");
    if (b) b.setAttribute("aria-expanded","true");
    document.body.classList.add("alma-lock");
    var i = document.getElementById("alma-input");
    if (i && !almaTactil()) setTimeout(function(){ i.focus(); }, 60);
  } else {
    p.classList.remove("open"); if (s) s.classList.remove("open");
    if (b) b.setAttribute("aria-expanded","false");
    document.body.classList.remove("alma-lock");
    if (almaLastFocus && almaLastFocus.focus) almaLastFocus.focus();
    almaLastFocus = null;
  }
  return false;
}
document.addEventListener("keydown", function(e){
  var p = document.getElementById("alma-panel");
  if (!p || !p.classList.contains("open")) return;
  if (e.key === "Escape"){ almaPanel(false); return; }
  if (e.key !== "Tab") return;
  var f = p.querySelectorAll("button, input, a[href]");
  if (!f.length) return;
  var first = f[0], last = f[f.length-1];
  if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
});
function almaAsk(t){ var i=document.getElementById("alma-input"); if(!i) return; i.value=(t||"").trim(); almaSend(); }
function almaSend(){
  if (almaBusy) return;
  var input = document.getElementById("alma-input");
  var text = (input.value||"").trim();
  if (!text) return;
  input.value = "";
  almaPush("you", almaFmt(text));
  almaHistory.push({role:"user", content:text});
  var thinking = almaPush("bot", '<span class="alma-typing" aria-label="' + (lang === "en" ? "Typing" : "Escribiendo") + '"><i></i><i></i><i></i></span>');
  almaSetBusy(true);
  /* UN TOPE DE 20 SEGUNDOS (auditoría 28 sep 2026). Sin él, con mala señal —la
     de una familia en zona de sismo— el fetch se quedaba colgado y los tres
     puntos de «escribiendo» no se iban nunca: la caja seguía bloqueada y no
     había forma de volver a preguntar sin recargar. 20 s cubre una respuesta
     larga del modelo con holgura; pasado eso, lo honesto es decir que falló. */
  var ctl = (typeof AbortController === "function") ? new AbortController() : null;
  var tope = ctl ? setTimeout(function(){ ctl.abort(); }, 20000) : null;
  var turno = almaHistory.length - 1;
  fetch("/api/alma", {
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({ messages: almaHistory }),
    signal: ctl ? ctl.signal : undefined
  })
  .then(function(r){ return r.json(); })
  .then(function(data){
    /* DOS FORMAS DE ERROR, y hay que entender las dos. Lo que responde
       Anthropic viene como {error:{message}}; lo que responde NUESTRO endpoint
       —sin llave, límite de mensajes, origen ajeno— viene como
       {error:"codigo", ayuda:"…"}, que es la forma del resto del proyecto.
       Leyendo solo la primera, a quien tocara el límite de mensajes le salía
       «Error: undefined», que no le dice nada a nadie. */
    /* EL .catch DE ABAJO YA ESTABA EN LOS DOS IDIOMAS Y ESTAS RAMAS NO, aunque
       ALMA tiene escrito «responde en el idioma del usuario» y contesta en
       ingles a quien le escribe en ingles. O sea que a un visitante ingles se le
       respondia en ingles hasta que algo fallaba, y entonces en espanol.
       El `ayuda` viene del servidor y siempre es espanol —lo escribe el mismo
       endpoint que sirve al panel—, asi que en ingles se traduce por codigo, que
       es lo que ya hace el resto del sitio con los errores de membresia. */
    var en = (lang === "en");
    var reply, esRespuesta = false;
    if (data.content && data.content[0]) { reply = data.content[0].text; esRespuesta = true; }
    /* AQUÍ HABÍA UNA RAMA QUE IMPRIMÍA `data.error.message` TAL CUAL, y ese
       campo venía de Anthropic: con una llave vencida, el chat le mostraba
       «Error: API key is invalid.» —en inglés— a una familia que entró a
       preguntar por una grieta. Con una cuenta de prepago agotada habría dicho
       «Your credit balance is too low». El servidor ya dejó de reenviar ese
       cuerpo (ver `apiAlma`), y la rama se va también de aquí: si algún día
       vuelve a colarse una forma ajena, el cliente tampoco la imprime. */
    else if (data.error === "demasiados_mensajes")
      reply = en ? "You have sent too many messages in a row. Wait a minute."
                 : (data.ayuda || "Has enviado demasiados mensajes seguidos. Espera un minuto.");
    else if (data.ayuda && !en) reply = data.ayuda;
    else
      reply = en ? "I could not answer right now. Try again in a moment."
                 : "No pude responder ahora mismo. Intenta en un momento.";
    thinking.innerHTML = almaFmt(reply);
    /* Y UN AVISO DE ERROR NO ES UNA RESPUESTA DE ALMA. Se empujaba al historial
       igual que un mensaje suyo, así que en el turno siguiente se le mandaba de
       vuelta al modelo como si lo hubiera dicho él. */
    if (esRespuesta) almaHistory.push({role:"assistant", content:reply});
    else { almaOlvidaTurno(turno, text); almaReintentar(thinking, text); }
    document.getElementById("alma-msgs").scrollTop = 99999;
  })
  .catch(function(){
    /* Sin red, o el tope de arriba. Antes remitía al correo personal de una
       persona: un buzón que no es de la fundación y que no se atiende en
       horario. #contacto es el canal institucional y sigue ahí cuando ALMA no. */
    almaOlvidaTurno(turno, text);
    thinking.innerHTML = "";
    var p = document.createElement("p");
    p.appendChild(document.createTextNode(t("alma.err.red") + " "));
    var a = document.createElement("a");
    a.href = "#contacto"; a.textContent = t("alma.err.contacto");
    a.addEventListener("click", function(){ almaPanel(false); });
    p.appendChild(a); p.appendChild(document.createTextNode("."));
    thinking.appendChild(p);
    almaReintentar(thinking, text);
  })
  .then(function(){
    if (tope) clearTimeout(tope);
    almaSetBusy(false);
    var inp = document.getElementById("alma-input");
    if (inp && !almaTactil()) inp.focus();
  });
}
/* EL TURNO QUE FALLÓ SE SACA DEL HISTORIAL. Si se quedaba, la pregunta siguiente
   viajaba detrás de una pregunta sin respuesta —dos turnos de usuario seguidos—
   y el modelo contestaba a las dos, o a la equivocada. Solo se quita si sigue
   siendo el último y es el mismo texto: nunca se borra otra cosa. */
function almaOlvidaTurno(i, text){
  var h = almaHistory[i];
  if (i === almaHistory.length - 1 && h && h.role === "user" && h.content === text) almaHistory.pop();
}
/* Un chip «Reintentar» debajo del aviso: vuelve a mandar la MISMA pregunta, sin
   obligar a escribirla otra vez en un teléfono. Se crea con addEventListener y
   no con data-act porque lleva el texto en el cierre, no en el HTML. */
function almaReintentar(burbuja, text){
  var b = document.createElement("button");
  b.type = "button"; b.className = "alma-chip alma-retry"; b.textContent = t("alma.retry");
  b.addEventListener("click", function(){
    if (almaBusy) return;
    b.remove();
    almaAsk(text);
  });
  burbuja.appendChild(b);
}

/* ---------- init ---------- */
/* LO DEL EVENTO SE VA SOLO (Social Fest, 12 oct 2026). La píldora del inicio y
   las entradas del menú llevan `data-evento-hasta` (AAAA-MM-DD, día colombiano
   inclusive). Pasada esa fecha se quitan al cargar: nadie tiene que acordarse
   de borrarlas y el sitio no queda anunciando un evento que ya pasó. La página
   #socialfest sigue viva para quien llegue después por el QR. */
function caducarEvento(){
  var hoy;
  try { hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date()); }
  catch (e) { hoy = new Date().toISOString().slice(0, 10); }
  [].slice.call(document.querySelectorAll("[data-evento-hasta]")).forEach(function(el){
    if (hoy > el.getAttribute("data-evento-hasta")) el.parentNode.removeChild(el);
  });
}
function init(){
  caducarEvento();
  /* El año del pie: el HTML trae 2026 de respaldo, y un reloj atrasado no lo baja. */
  var anio = document.getElementById("foot-anio");
  if (anio) anio.textContent = Math.max(2026, new Date().getFullYear());
  montarFranjas();
  // language
  /* `?lang=en` abre el sitio en inglés (auditoría para inversionistas, 12 oct
     2026): sin esto el inglés solo se activaba con el botón, y no había un
     enlace que mandarle a un financiador extranjero. Cualquier otro valor
     deja el español. */
  /* `?lang=sv` solo vale en regalos; en otra página `setLang` lo vuelve inglés. */
  var qLang = new URLSearchParams(location.search).get("lang");
  setLang(qLang === "en" || qLang === "sv" || qLang === "fr" ? qLang : "es");
  /* /transparencia, /donar, /teoria-de-cambio… son la misma SPA servida con
     path propio para los buscadores (ver `RUTAS_PATH`). Desde el 16 nov 2026
     la dirección se queda como llegó: ver `rutaDeLaURL` y `go`. */
  /* `?sobre=mmc` deja elegido el tema en los dos formularios de quejas: así
     llega quien viene desde su caso de Mira Mi Casa. Solo un valor que ya sea
     una opción del select. */
  var qjSobre = new URLSearchParams(location.search).get("sobre");
  if (qjSobre) ["qj-rel", "qjc-rel"].forEach(function(id){
    var sel = document.getElementById(id);
    if (sel && sel.querySelector('option[value="' + qjSobre.replace(/[^a-z]/g, "") + '"]')) sel.value = qjSobre;
  });
  /* LAS TRES PUERTAS DE SOCIAL FEST TIENEN DIRECCIÓN (14 oct 2026). El QR del
     taller va impreso como /socialfest#sf-red, y los correos de seguimiento
     llevan #sf-empresa y #sf-inversion. Hasta hoy /socialfest era una página
     intermedia que saltaba a /#socialfest y en el salto se perdía el #sf-red:
     quien salía del taller caía arriba de la página, no en «Si vienes del
     taller». Ahora el Worker sirve la SPA en /socialfest y aquí se baja al
     bloque. Y /#sf-red ya no se resuelve como ruta (era un 404). */
  var sfAncla = (location.hash.match(/^#sf-(red|empresa|inversion)$/) || [])[1];
  if (sfAncla){
    /* Un QR o un correo viejo con /#sf-red: se lleva a /socialfest con su ancla. */
    if (rutaDelPath() !== "socialfest"){ location.replace("/socialfest" + location.search + "#sf-" + sfAncla); return; }
    history.replaceState(null, "", location.pathname + location.search);
  }
  /* EL REPORTE DE JORNADA TAMBIÉN TIENE DIRECCIÓN: /empresas enlaza
     /medicion#med-reporte. Sin esto la almohadilla se leía como ruta (404). */
  var medAncla = location.hash === "#med-reporte" && rutaDelPath() === "medicion";
  if (medAncla) history.replaceState(null, "", location.pathname + location.search);
  // routing from hash
  var hash = rutaDeLaURL();
  /* Wompi devuelve al donante a /gracias?id=… — una ruta con path, no con hash.
     El fallback de SPA ya sirvió index.html; aquí se enruta a mano y se deja el
     hash limpio, conservando el identificador en memoria. */
  if (location.pathname === "/gracias" || location.pathname === "/gracias/"){
    /* `graciasArranca` vive en js/pago.js. Corre cuando el archivo llega, o
       sea DESPUÉS del primer `applyLang` en español —que es justo el orden que
       necesita: escribir los mensajes fijos encima del texto del diccionario—.
       En inglés, `postLang` vuelve a llamar a `graciasFijo` al llegar el
       diccionario, igual que antes. */
    cargarModulo("pago").then(function(){ graciasArranca(); }, avisoModulo);
    hash = "gracias";
  }
  /* `/caso/<numero>?t=<token>` — el enlace que tiene la familia. Mismo patrón
     que /gracias: el fallback de SPA ya sirvió index.html y aquí se enruta a
     mano. El token se queda en la URL y no se copia a ninguna parte. */
  if (mcArranca()) hash = "caso";
  /* `?g=<guia>` — lo que lleva dentro el QR del aporte. Abre el rastreo con la
     guía ya puesta y la busca sola: quien escanea desde un recibo impreso no
     tiene por qué teclear catorce caracteres en un teléfono.

     Se valida ANTES de tocar nada. Lo que llega por la URL lo escribe
     cualquiera, y aunque `trackSearch` normaliza y el resultado pasa por
     `escapeHtml`, una guía con forma buena es la condición para dar el salto
     de ruta — así un `?g=` inventado no cambia la página de nadie. */
  /* `?d=<destino>` — lo que lleva el botón de donar de Mira Mi Casa, y lo que
     puede llevar cualquier enlace que quiera traer a alguien con su causa ya
     elegida. Solo se acepta un destino que EXISTA en el selector: así un `?d=`
     inventado no deja la calculadora en un estado que no se puede pintar. */
  /* `?f=m|a|u` — la frecuencia ya elegida, sola o junto a `?d=`. Una campaña de
     aporte único la vuelve a poner en «Único» (ver `setProject`). */
  var qFrec = new URLSearchParams(location.search).get("f") || "";
  if (/^[mau]$/.test(qFrec)) setTimeout(function(){ setFreq(qFrec); }, 0);
  /* `?m=<pesos>` — el monto elegido en la ficha de una fundación. */
  var qMonto = Math.round(Number(new URLSearchParams(location.search).get("m")) || 0);
  if (qMonto >= CINF_MIN && qMonto <= CINF_MAX && document.getElementById("page-donar"))
    setTimeout(function(){ calc.val = qMonto; cinfPonerMonto(); calcUpdate(); }, 0);
  /* `?ppm=<dólares>&ppd=<destino>` — el mensual por PayPal que se armó en Donar.
     No se llama `pp`: con `pp=1` devuelve PayPal a quien pagó un regalo. */
  var qPP = Number(new URLSearchParams(location.search).get("ppm")) || 0;
  if (qPP >= 5 && qPP <= 2000 && hash === "membresias" && document.getElementById("mif-monto"))
    Promise.all([cargarModulo("pago"), loadPartners(), loadProyectos()]).then(function(){
      miAbrir(qPP, new URLSearchParams(location.search).get("ppd") || "general");
    }, avisoModulo);
  var qDest = (new URLSearchParams(location.search).get("d") || "").trim();
  /* Con otra página en la almohadilla (/donar?d=…#rastrea) manda la almohadilla. */
  if (qDest && (!location.hash || hash === "donar")){
    setTimeout(function(){
      /* Y proyectos.json: un destino de campaña (Sonrisas al Mar 2) sale de ahí. */
      Promise.all([loadPartners(), loadProyectos()]).then(function(){
        try { buildProjectSelect(); } catch(e){}
        if (CALC_POR_ID[qDest]){ CINF.plegado = true; setProject(qDest); }
        /* Un destino que ya no está (una campaña que cerró, un enlace viejo) no
           cae callado en el fondo general: se dice, y la lista queda abierta. */
        else if (/^[a-z0-9][a-z0-9-]{2,59}$/.test(qDest)){ CINF.plegado = false; CINF.avisoD = t("calc.d.cerrado"); cinfPintarLedger(); }
      });
    }, 0);
    hash = "donar";
  }

  var qGuia = (new URLSearchParams(location.search).get("g") || "").toUpperCase();
  if (/^GG-\d{4}-\d{6}$/.test(qGuia) && (!location.hash || hash === "rastrea")){
    hash = "rastrea";
    setTimeout(function(){
      var inp = document.getElementById("track-input");
      if (!inp) return;
      inp.value = qGuia;
      trackSearch();
    }, 0);
  }
  mmcMarca();
  go(hash, true);
  /* En miramicasa.org casi todo recorrido termina en js/mmc.js (el formulario,
     el caso, el banco): se pide en cuanto la primera pantalla ya está puesta,
     para que el siguiente toque no espere a la red. En el dominio de la
     fundación no: ahí lo pide la ruta que lo usa. */
  if (MARCA_MMC) cargarModulo("mmc").catch(function(){});
  /* Se baja DESPUÉS de que esté el idioma: en inglés el diccionario llega
     después y, al traducir, la página cambia de alto y el salto quedaba corto. */
  if (sfAncla) ensureLang(lang).then(function(){ setTimeout(function(){ sfIr(sfAncla, true); }, 450); });
  if (medAncla) ensureLang(lang).then(function(){ setTimeout(function(){
    var s = document.getElementById("med-reporte");
    if (s){ s.setAttribute("tabindex", "-1"); s.scrollIntoView({ block: "start" }); s.focus({ preventScroll: true }); }
  }, 450); });
  window.addEventListener("popstate", function(){ go(rutaDeLaURL(), true); });
  // Navegación por delegación (reemplaza inline; CSP fase 1).
  // Ignora elementos que aún conservan onclick inline → migración incremental sin doble disparo.
  document.addEventListener("click", function(e){
    var el = e.target.closest("[data-nav], a[href^='#'], a[href^='/']");
    if (!el || el.getAttribute("onclick") || el.hasAttribute("data-act")) return;
    var href = el.getAttribute("href") || "", route;
    if (el.hasAttribute("data-nav")) route = el.getAttribute("data-nav");
    else if (href.charAt(0) === "#") route = href.slice(1);
    else {
      /* LOS ENLACES INTERNOS LLEVAN LA DIRECCIÓN PROPIA (6 nov 2026): /donar y
         no #donar. Para Google, lo que va después de una # es la portada, así
         que las 20 páginas de `RUTAS_PATH` no tenían ni un enlace interno y solo
         las conocía por el sitemap: Search Console las dejaba en «Descubierta:
         actualmente sin indexar». El clic se sigue resolviendo aquí, sin
         recargar; con Ctrl/Cmd, la rueda o target=_blank se abre la dirección
         de verdad, que el Worker sirve con su propia sección. */
      route = (conIdioma(href, "es").match(/^\/([a-z][a-z-]*)\/?$/) || [])[1];
      if (!route || (RUTAS_PATH.indexOf(route) < 0 && route !== "socialfest")) return;
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || el.target === "_blank") return;
    }
    if (!isSpaRoute(route)) return;   // deja pasar skip-link (#), anclas internas, etc.
    e.preventDefault();
    go(route);
  }, true);   // captura: funciona aun dentro de popups de Leaflet (que detienen la propagación)
  // Despachador de acciones por delegación (CSP fase 2)
  document.addEventListener("click", function(e){ var el=e.target.closest("[data-act]"); if(!el) return; if(el.tagName==="A") e.preventDefault(); runAct(el.getAttribute("data-act"), el, e); }, true);
  document.addEventListener("input", function(e){ var el=e.target.closest("[data-input]"); if(!el) return; runAct(el.getAttribute("data-input"), el, e); });
  document.addEventListener("change", function(e){ var el=e.target.closest("[data-change]"); if(!el) return; runAct(el.getAttribute("data-change"), el, e); });
  document.addEventListener("submit", function(e){ var el=e.target.closest("[data-submit]"); if(!el) return; e.preventDefault(); runAct(el.getAttribute("data-submit"), el, e); });
  /* LA VALIDACIÓN LA HACE CADA MANEJADOR, NO EL NAVEGADOR (auditoría
     preevento, 12 oct 2026). Con `required` y sin `novalidate`, el globo nativo
     se adelantaba al evento submit: un campo vacío mostraba «Completa este
     campo» en el idioma DEL TELÉFONO —no en el de la página— y el mensaje
     propio, bilingüe, con `aria-invalid` y foco (`allyMal`), nunca llegaba a
     salir. Cada manejador revisa todos sus `required` (comprobado uno por uno).
     Se pone desde aquí y no en el HTML: sin JS no hay manejador, y entonces la
     validación nativa es lo único que queda. `required` sigue en el marcado
     porque es lo que anuncia el lector de pantalla. */
  document.querySelectorAll("form[data-submit]").forEach(function(f){ f.noValidate = true; });
  ffBorradorAbre();
  document.addEventListener("keydown", function(e){ if(e.key!=="Enter") return; var el=e.target.closest("[data-enter]"); if(!el) return; runAct(el.getAttribute("data-enter"), el, e); });
  // nav scroll
  window.addEventListener("scroll", onScroll, {passive:true});
  onScroll();
  // slider initial
  syncSlider();
  setCur("COP");
  setFreq("u");
  setCalcMode("ind");
  calcUpdate();
  // ALMA greeting
  var amsgs = document.getElementById("alma-msgs");
  if (amsgs && !amsgs.dataset.done){ amsgs.dataset.done="1"; almaPush("bot", almaFmt(t("alma.hello"))); }
  // alma enter key
  var ainput = document.getElementById("alma-input");
  if (ainput) ainput.addEventListener("keydown", function(e){ if(e.key==="Enter"){ e.preventDefault(); almaSend(); } });
  // lightbox keys
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape"){ var dm=document.getElementById("nav-mobile"); if(dm && dm.classList.contains("open")){ closeDrawer(true); return; } }
  });
  initReveal();
  animateCounters();
  if (currentRoute==="inicio") updateLiveStats();
}
/* El ARRANQUE no va aquí: está al FINAL del archivo. Ver la nota de allá. */
/* LA PRECARGA DE LA RED, y por que NO en Mira Mi Casa.

   `partners.json` son las fundaciones, los comercios y el hub: 18,5 KB (5,9 en
   gzip). En el sitio de la fundacion tiene sentido precargarlo, porque casi
   cualquier recorrido acaba en una de esas pantallas.

   En el subdominio no lo tiene. `RUTAS_MMC` son vivienda, caso, casas,
   ingenieros, apadrinar y privacidad, y NINGUNA usa esos datos — `#casas` tiene
   su propia API. Se comprobo: los once sitios que llaman a `loadPartners` son
   renderizadores del lado de la fundacion (aliadas, aportantes, empresas, ficha,
   mapa, lightbox, calculadora).

   Asi que en la puerta de entrada de una familia era una peticion entera de
   desperdicio, compitiendo con las fuentes y con app.js en el enlace de una zona
   a la que se le cayo media torre. Poco peso, si; pero el criterio en esta
   pantalla no es «cuanto pesa» sino «hacia falta».

   SE QUITA LA PRECARGA, NO LA CAPACIDAD: quitar un prefetch no puede romper
   nada. Si algun dia una pantalla de MMC necesitara la red, `loadPartners()`
   sigue pidiendola a demanda y su promesa sigue cacheada.

   Queda un camino menor sin cubrir, y se dice: `postLang` llama a los
   renderizadores de la fundacion, asi que cambiar de idioma en el subdominio si
   dispara la peticion. No se toca porque eso ya no es la primera carga, que es
   lo que se estaba protegiendo. */
if (!MARCA_MMC) loadPartners();
/* La TRM se pide siempre: la usan la calculadora y la membresia internacional, y
   las dos existen en los dos hosts. */
trmCarga();
if ((navigator.language||"").indexOf("en")===0) ensureLang("en");
initIconDraw();
initFabHero();
initFabForms();
initAlmaIntro();
initFabScroll();

/* ---------- tema día/noche: automático + preferencia manual ----------
   EL AUTOMÁTICO SIGUE AL DISPOSITIVO (decisión de Sebas, 25 sep 2026). Antes
   seguía la hora del visitante: de 6 a 18 claro, el resto oscuro. Alguien con el
   teléfono en modo oscuro a mediodía recibía el sitio en claro, que es lo
   contrario de lo que pidió en su teléfono. Ahora manda `prefers-color-scheme`,
   y la hora queda solo como respaldo para cuando el sistema no dice nada —en la
   práctica, casi nunca: los navegadores sin preferencia informan «claro»—.
   El script en línea de index.html hace la MISMA cuenta antes del primer
   pintado; si se cambia una, se cambia la otra (y su hash en _headers: check #21). */
var THEME_KEY = "gg-theme";
var themeTimer = null;
function themeStored(){ try { var s = localStorage.getItem(THEME_KEY); return (s==="light"||s==="dark") ? s : "auto"; } catch(e){ return "auto"; } }
function themeStore(m){ try { if (m==="auto") localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, m); } catch(e){} }
function themeByClock(){ var h = new Date().getHours(); return (h>=6 && h<18) ? "light" : "dark"; }
function themeBySystem(){
  if (!window.matchMedia) return null;
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  if (window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
  return null;
}
function themeResolve(m){ return m==="auto" ? (themeBySystem() || themeByClock()) : m; }
function themeApply(mode, anim){
  var root = document.documentElement;
  var res = themeResolve(mode);
  if (anim && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)){
    root.classList.add("theming");
    setTimeout(function(){ root.classList.remove("theming"); }, 380);
  }
  root.setAttribute("data-theme", res);
  /* Las páginas que sirve el Worker sin un solo script (/verificar, el carnet,
     la membresía…) no pueden leer localStorage ni preguntarle al sistema. Se
     les deja el tema que se está pintando AQUÍ en una cookie, y `temaGuardado`
     en worker.js la lee: quien ve el sitio en oscuro abre /verificar en oscuro.
     Solo «light» o «dark»; nada que identifique a nadie. */
  try { document.cookie = "gg-tema=" + res + "; Path=/; Max-Age=31536000; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : ""); } catch(e){}
  /* El mapa solo existe si js/impacto.js ya llegó (la pestaña Mapa de #impacto). */
  if (moduloListo("impacto")) ggMapTiles();
  /* EL COLOR DE LA BARRA ES DE CADA MARCA. Esto escribía siempre los de
     Give&Grow, así que en miramicasa.org pisaba el azul que pone el Worker
     (#0D3B66) y el nocturno del script en línea (#07131F): en el celular, la
     barra de Mira Mi Casa salía en el verde de la fundación. */
  var mc = document.querySelector('meta[name="theme-color"]');
  var mmc = root.getAttribute("data-marca") === "mmc";
  if (mc) mc.setAttribute("content", res==="dark" ? (mmc ? "#07131F" : "#0F1613") : (mmc ? "#0D3B66" : "#1F5C38"));
  var b = document.getElementById("theme-btn");
  if (b){
    b.setAttribute("data-mode", mode);
    var k = mode==="auto" ? "theme.auto" : (mode==="light" ? "theme.light" : "theme.dark");
    b.setAttribute("data-i18n", k);
    /* «aria-label,title» y no solo «aria-label»: las dos se escriben aqui con el
       mismo texto, pero al CAMBIAR DE IDIOMA applyLang solo repinta las que estan
       en esta lista. Con una sola, el tooltip se quedaba en el idioma anterior —
       en ingles decia «Tema: oscuro. Clic para modo automatico» mientras el
       aria-label ya decia «Theme: dark». */
    b.setAttribute("data-i18n-attr", "aria-label,title");
    var label = t(k);
    b.setAttribute("aria-label", label);
    b.setAttribute("title", label);
  }
  if (themeTimer){ clearInterval(themeTimer); themeTimer = null; }
  /* El reloj solo se vigila si es él quien decide: cuando el sistema tiene
     preferencia, el cambio llega por el evento de abajo. */
  if (mode==="auto" && !themeBySystem()){
    themeTimer = setInterval(function(){
      var cur = document.documentElement.getAttribute("data-theme");
      var want = themeResolve("auto");
      if (cur !== want) themeApply("auto", true);
    }, 60000);
  }
}
function themeCycle(){
  var order = ["auto","light","dark"];
  var next = order[(order.indexOf(themeStored()) + 1) % order.length];
  themeStore(next);
  themeApply(next, true);
}
themeApply(themeStored(), false);
/* Si la persona cambia el modo de su teléfono con la página abierta —o el
   sistema lo cambia solo al anochecer—, el automático lo sigue. Una elección
   manual guardada no se toca. */
if (window.matchMedia){
  var mqTema = window.matchMedia("(prefers-color-scheme: dark)");
  var alCambiarSistema = function(){ if (themeStored()==="auto") themeApply("auto", true); };
  if (mqTema.addEventListener) mqTema.addEventListener("change", alCambiarSistema);
  else if (mqTema.addListener) mqTema.addListener(alCambiarSistema);
}

/* ---------- barra de recorrido: la fundación de 0 a 100 ---------- */
var JOURNEY = ["inicio","origen","hub","impacto","fundaciones","empresas","membresias","gratitud","transparencia","faq","contacto","donar"];
var JOURNEY_KEYS = {inicio:"nav.inicio",origen:"nav.origen",hub:"nav.hub",impacto:"nav.impacto",fundaciones:"nav.fundaciones",empresas:"nav.empresas",membresias:"nav.membres",gratitud:"nav.gratitud",transparencia:"nav.transp",faq:"nav.faq",contacto:"nav.contacto",donar:"nav.donar"};
function renderJourney(id){
  var bar = document.getElementById("journey-nav");
  var idx = JOURNEY.indexOf(id);
  if (idx === -1){ if (bar) bar.style.display = "none"; return; }
  if (!bar){
    bar = document.createElement("div");
    bar.id = "journey-nav";
    bar.className = "wrap";
  }
  bar.style.display = "";
  var prev = idx > 0 ? JOURNEY[idx-1] : null;
  var next = idx < JOURNEY.length-1 ? JOURNEY[idx+1] : null;
  var segs = "";
  for (var s=0; s<JOURNEY.length; s++){ segs += '<span class="j-seg'+(s<=idx?" on":"")+'"></span>'; }
  var html = '<div class="journey">'
    + '<span class="j-meta"><span data-i18n="journey.t">El recorrido</span> · <b>' + (idx+1) + '</b>/' + JOURNEY.length + '</span>'
    + '<div class="j-track" aria-hidden="true">' + segs + '</div>'
    + '<div class="j-links">';
  if (prev) html += '<a class="j-prev" href="#'+prev+'">&larr; <span data-i18n="'+JOURNEY_KEYS[prev]+'"></span></a>';
  if (next) html += '<a class="j-next" href="#'+next+'"><span><span data-i18n="journey.next">Siguiente</span>: <span data-i18n="'+JOURNEY_KEYS[next]+'"></span></span> &rarr;</a>';
  else html += '<span class="j-done" data-i18n="journey.done">Recorrido completo.</span>';
  html += '</div></div>';
  bar.innerHTML = html;
  var page = document.getElementById("page-"+id);
  if (page) page.appendChild(bar);
  var nodes = bar.querySelectorAll("[data-i18n]");
  for (var i=0;i<nodes.length;i++){ nodes[i].textContent = t(nodes[i].getAttribute("data-i18n")); }
}
renderJourney(currentRoute || "inicio");

/* ---------- accesibilidad: saltar al contenido ---------- */
/* Desplazarse a una sección DENTRO de la página, sin tocar el hash.
   Un `href="#p-rol"` aquí no sirve: el sitio es una SPA de hash y el enrutador
   leería eso como un cambio de ruta que no existe. Así que se desplaza a mano y
   se le pasa el foco, que es lo que hace falta para que con teclado o con
   lector de pantalla el salto signifique algo y no solo mueva el scroll. */
/* Salida rápida de la ruta confidencial: `replace` y no `href`, para que
   «atrás» no devuelva a esta página. */
function qjSalir(){
  window.location.replace("https://www.google.com/");
}
function irASeccion(id){
  var el = document.getElementById(id);
  if (!el) return false;
  el.setAttribute("tabindex", "-1");
  var suave = !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  el.focus({ preventScroll: true });
  return false;
}

/* LLEGAR A UNA PARTE DE OTRA PÁGINA: `/regalos?ver=entrega`,
   `/proyectos?ver=<id del proyecto>` (26 dic 2026). La almohadilla no sirve: es
   la ruta. Lo llama la página cuando ya pintó lo que promete el enlace, porque
   llega de una API. Sin animación: es una llegada, no un paseo. */
function verPedido(){
  var v = new URLSearchParams(location.search).get("ver") || "";
  return /^[a-z0-9-]{2,60}$/.test(v) ? v : "";
}
function bajaA(el){
  if (!el || el.hidden) return;
  el.setAttribute("tabindex", "-1");
  el.scrollIntoView({ behavior: "instant", block: "start" });
  el.focus({ preventScroll: true });
}

function skipToContent(){
  var page = document.querySelector("main.page.active") || document.querySelector("main");
  if (page){ page.setAttribute("tabindex","-1"); page.focus(); page.scrollIntoView(); }
  return false;
}

/* ============ Rastrea tu donación ============ */
function escapeHtml(text){
  /* La comilla SIMPLE también. No había sido explotable porque hoy ningún dato
     de usuario cae en un atributo delimitado por comillas simples, pero el
     equivalente de esta función en el panel sí lo era —ver el esc() de
     worker.js— y dejar dos escapadores con reglas distintas es cómo se cuela
     el siguiente. */
  return String(text==null?"":text).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
/* Los montos de la ficha según la unidad: si un monto chico no alcanza ni
   para una (un filtro de $250.000, un mes de baile de $300.000), se ofrecen
   1, 2 y 4 unidades; si no, los cuatro montos de siempre. */
function fimpMontos(fid, u){
  var grande = u && u.cop > 25000;
  var qs = grande ? [u.cop, u.cop*2, u.cop*4] : [10000, 20000, 50000, 100000];
  return qs.map(function(q,qi){
    return '<button type="button" class="fimp-q'+(qi===(grande?0:1)?' on':'')+'" aria-pressed="'+(qi===(grande?0:1))+'" data-cop="'+q+'" data-act="fichaImpCalc(this,\''+escapeHtml(fid)+'\')">'+fmtCOP(q)+'</button>';
  }).join('');
}
function fichaImpUnidad(btn, fid, ui){
  var out = document.getElementById("fimp-out"), row = document.getElementById("fimp-row");
  if (!out || !row) return;
  document.querySelectorAll(".fimp-u").forEach(function(b){ var on = b===btn; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  out.setAttribute("data-ui", ui);
  loadPartners().then(function(list){
    var p=null; for (var i=0;i<list.length;i++){ if(list[i].id===fid){ p=list[i]; break; } }
    if (!p || !p.impactUnits || !p.impactUnits[ui]) return;
    row.innerHTML = fimpMontos(fid, p.impactUnits[ui]);
    fichaImpCalc(row.querySelector(".fimp-q.on"), fid);
  });
}
/* «Donar ahora» de la ficha: la calculadora abre con el programa y el monto
   que la persona ya eligió aquí, como aporte único. */
function donarDesdeFicha(fid){
  var out = document.getElementById("fimp-out"), q = document.querySelector(".fimp-q.on");
  var ui = out ? (parseInt(out.getAttribute("data-ui"),10) || 0) : 0;
  var cop = q ? (parseInt(q.getAttribute("data-cop"),10) || 0) : 0;
  loadPartners().then(function(list){
    var p=null; for (var i=0;i<list.length;i++){ if(list[i].id===fid){ p=list[i]; break; } }
    var u = p && p.impactUnits && p.impactUnits[ui];
    donarA(u ? u.id : "", cop);
  });
}
/* Mini-calculadora de impacto en la ficha de fundación (usa impactUnits reales) */
function fichaImpCalc(btn, fid){
  var out = document.getElementById("fimp-out"); if (!out) return;
  var cop = parseInt(btn && btn.dataset ? btn.dataset.cop : 20000, 10) || 20000;
  document.querySelectorAll(".fimp-q").forEach(function(b){ b.classList.toggle("on", b===btn); b.setAttribute("aria-pressed", b===btn); });
  loadPartners().then(function(list){
    var p=null; for (var i=0;i<list.length;i++){ if(list[i].id===fid){ p=list[i]; break; } }
    if (!p || !p.impactUnits || !p.impactUnits.length){ out.textContent=""; return; }
    var parts = [], ui = parseInt(out.getAttribute("data-ui"),10) || 0;
    for (var k=0;k<p.impactUnits.length;k++){
      if (k !== ui) continue;
      var u=p.impactUnits[k], n=Math.floor(cop/u.cop);
      if (n<1) continue;
      var label = (n===1) ? (u[lang]||u.es) : (u[lang+"Pl"]||u.esPl||u.es);
      parts.push("<b>"+n+" "+escapeHtml(label)+"</b>");
    }
    var amount = fmtCOP(cop);
    out.innerHTML = parts.length
      ? t("ficha.imp.calc").replace("{a}","<b>"+amount+"</b>").replace("{x}",parts.join(" · "))
      : t("ficha.imp.min");
    /* Lo que la fundación dice que incluye cada unidad, tal como lo verificó el
       equipo (0068). Sin «qué incluye» en los dos idiomas, no se pinta. */
    var inc = document.getElementById("fimp-inc"), uu = p.impactUnits[ui];
    if (inc){
      var txt = uu && uu.incluye ? (uu.incluye[lang] || uu.incluye.es || "") : "";
      inc.hidden = !txt;
      inc.innerHTML = txt ? '<span class="fimp-inc-t">'+escapeHtml(t("ficha.imp.incluye").replace("{u}", uu[lang]||uu.es))+'</span>'
        + '<p>'+escapeHtml(txt)+'</p>'
        + (uu.verificada ? '<p class="fimp-inc-v">'+escapeHtml(t("ficha.imp.verif"))+'</p>' : '') : "";
    }
  });
}
var INVENTORY_DATA = null;
/* Se cachea la PROMESA y no solo el resultado. Con el resultado, dos llamadas
   disparadas antes de que la primera responda encontraban INVENTORY_DATA
   todavía en null y pedían el archivo dos veces — medido en la portada. */
var INVENTORY_PROMISE = null;
function loadInventory(){
  if (INVENTORY_DATA) return Promise.resolve(INVENTORY_DATA);
  if (INVENTORY_PROMISE) return INVENTORY_PROMISE;
  INVENTORY_PROMISE = fetch("/data/inventario.json")
    .then(function(r){ if(!r.ok) throw 0; return r.json(); })
    .then(function(j){ INVENTORY_DATA = j; return j; })
    .catch(function(){ INVENTORY_PROMISE = null; return null; });
  return INVENTORY_PROMISE;
}
/* Estados públicos y su orden en la línea de tiempo */
var TRACK_STEPS = ["recibida","en_distribucion","entregada"];
var TRACK_LABELS = {
  recibida:      {es:"Recibida", en:"Received"},
  en_distribucion:{es:"En distribución", en:"In distribution"},
  entregada:     {es:"Entregada", en:"Delivered"}
};
function normalizeGuide(s){
  return String(s||"").toUpperCase().replace(/\s+/g,"").trim();
}
/* LA CASILLA DE #mi-aporte NO BUSCA: le pasa la guía a #rastrea. Así hay una
   sola búsqueda en todo el sitio —la de `trackSearch`, con su lectura de D1,
   su respaldo en el libro y su «no pude preguntar»— y el resultado aparece
   donde siempre, con el ejemplo oculto y el QR. Duplicarla aquí sería tener dos
   rastreos que un día dirían cosas distintas sobre la misma guía. */
function maRastrear(){
  var src = document.getElementById("ma-guia");
  var dst = document.getElementById("track-input");
  if (!src || !dst) return;
  if (!normalizeGuide(src.value)){ src.focus(); return; }
  dst.value = src.value;
  go("rastrea");
  trackSearch();
}
function trackSearch(){
  var inp = document.getElementById("track-input");
  var box = document.getElementById("track-result");
  var ng  = document.getElementById("track-noguide-box");
  if (ng) ng.style.display = "none";
  var guide = normalizeGuide(inp && inp.value);
  if (!guide){ if(inp) inp.focus(); return; }
  box.style.display = "";
  var poner = function(html){ TRACK_PINTA = function(){ box.innerHTML = html(); }; TRACK_PINTA(); };
  delete ENT_PINTA["track-entregas"];
  poner(function(){ return '<p class="track-loading">'+t("track.loading")+'</p>'; });
  /* Con un resultado real delante, el recorrido de ejemplo sobra y puede
     confundirse con el propio aporte: se oculta. Y el resultado vive debajo del
     hero, así que si quedó fuera de la vista (la guía llegó por el QR, o la
     pantalla es baja) se baja hasta él. */
  var pag = document.getElementById("page-rastrea");
  if (pag) pag.classList.add("con-resultado");
  var rb = box.getBoundingClientRect();
  if (rb.top > window.innerHeight * 0.7) window.scrollTo(0, window.scrollY + rb.top - 96);

  /* D1 PRIMERO y el libro después. El rastreo leía solo `inventario.json` —lo
     que escribe la automatización de Sheets— así que una donación hecha por el
     sitio, que vive en D1, no se encontraba. Y el recibo que le llega al donante
     le dice justamente que venga aquí con su guía. */
  /* «NO ESTÁ» Y «NO PUDE PREGUNTAR» NO SON LO MISMO, y aquí se colapsaban en el
     mismo `null`. Si la API fallaba pero el libro estático sí cargaba —cosa
     perfectamente posible: uno es el Worker y el otro un archivo— al donante se
     le decía «No encontramos esa guía» sobre una donación que existe.

     A quien confió su plata se le puede decir «ahora no puedo», nunca «no
     existe» cuando sí existe. */
  var apiFallo = false;
  fetch("/api/aporte/" + encodeURIComponent(guide))
    .then(function(r){ return r.ok ? r.json() : null; })
    .catch(function(){ apiFallo = true; return null; })
    .then(function(a){
      /* Solo manda D1 si el aporte llegó a un estado PÚBLICO. Una `intencion` es
         una guía que se emitió y nunca se pagó: mostrarla como «Recibida» sería
         falso, y además taparía la donación real que el libro sí tiene con ese
         mismo número — que es justo lo que pasaba mientras los dos numeradores
         se pisaban. */
      var publico = a && a.guia && PUBLICOS.indexOf(a.estado) >= 0;
      if (publico){
        poner(function(){ return trackRender(deAporte(a), "sitio"); });
        pintarEntregas("track-entregas", a.destino || "", true);
        return;
      }
      return loadInventory().then(function(inv){
        var d = null;
        if (inv && inv.donaciones){
          for (var i=0;i<inv.donaciones.length;i++){ if (normalizeGuide(inv.donaciones[i].guia)===guide){ d = inv.donaciones[i]; break; } }
        }
        if (d){ poner(function(){ return trackRender(d, "libro"); }); return; }
        /* Ni pública en D1 ni en el libro. Si D1 la conoce sin confirmar, se lo
           decimos: a alguien cuyo pago falló le sirve más saberlo que ver un
           «no existe». */
        if (a && a.guia){ poner(function(){ return trackSinConfirmar(a); }); return; }
        if (!inv || !inv.donaciones || apiFallo){ poner(function(){ return '<p class="track-error">'+t("track.err.load")+'</p>'; }); return; }
        poner(function(){ return trackNotFound(guide); });
      });
    });
}

/* Estados del aporte que el donante puede ver como recorrido. El pago sin
   confirmar no es un paso: para el donante el recorrido empieza cuando el
   dinero entró de verdad. */
var PUBLICOS = ["aprobada", "en_distribucion", "entregada"];

/* Guía emitida cuyo pago nunca se confirmó. Pasa cuando el donante abandona la
   pasarela o el medio de pago la rechaza. */
function trackSinConfirmar(a){
  /* Una transferencia reportada no es un pago fallido: es un pago que estamos
     verificando contra el extracto. Decirle lo mismo a los dos sería confundir
     a quien sí transfirió. */
  var esReporte = a.estado === "reportada";
  return '<div class="track-card track-nf">'
    + '<h3>'+t(esReporte ? "track.rp.t" : "track.sc.t")+'</h3>'
    + '<p>'+t(esReporte ? "track.rp.p" : "track.sc.p").replace("{guia}", "<b>"+escapeHtml(a.guia)+"</b>")+'</p>'
    + '</div>';
}

/* Traduce un aporte de D1 a la forma que ya pinta trackRender. Los estados de
   pago que no son públicos —intencion, pendiente, rechazada— no se muestran
   como un paso del recorrido: para el donante, el recorrido empieza cuando el
   pago está confirmado. */
function deAporte(a){
  var mapa = { aprobada:"recibida", en_distribucion:"en_distribucion", entregada:"entregada" };
  return {
    guia: a.guia,
    fecha: (a.aprobada_en || a.creada_en || "").slice(0,10),
    tipo: "dinero",
    modo: a.modo === "dirigida" ? "dirigida" : "fondo",
    destino: a.destino || "",
    desc: a.proyecto || "",
    estado: mapa[a.estado] || "recibida",
    entrega: ""
  };
}
function trackNotFound(guide){
  return '<div class="track-card track-nf">'
    + '<h3>'+t("track.nf.t")+'</h3>'
    + '<p>'+t("track.nf.p").replace("{guia}", "<b>"+escapeHtml(guide)+"</b>")+'</p>'
    + '<button type="button" class="track-noguide" data-act="trackNoGuide()">'+t("track.noguide")+'</button>'
    + '</div>';
}
function trackRender(d, fuente){
  var estado = d.estado || "recibida";
  var idx = TRACK_STEPS.indexOf(estado);
  if (idx<0) idx = 0;
  var pasos = "";
  for (var i=0;i<TRACK_STEPS.length;i++){
    var s = TRACK_STEPS[i];
    var cls = i<idx ? "done" : (i===idx ? "current" : "pending");
    var lab = TRACK_LABELS[s][lang] || TRACK_LABELS[s].es;
    pasos += '<div class="tl-step '+cls+'">'
          +  '<span class="tl-dot" aria-hidden="true"></span>'
          +  '<span class="tl-label">'+lab+'</span></div>';
  }
  var tipo = (d.tipo==="especie") ? t("track.type.especie") : t("track.type.dinero");
  var modo = (d.modo==="dirigida") ? t("track.mode.dirigida") : t("track.mode.fondo");
  var desc = d.desc ? escapeHtml(d.desc) : "";
  var entrega = "";
  if (estado==="entregada" && d.entrega){
    entrega = '<div class="track-ev"><span class="track-ev-ic" aria-hidden="true">✓</span><div><b>'+t("track.delivered.t")+'</b><p>'+escapeHtml(d.entrega)+'</p></div></div>';
  }
  return '<div class="track-card">'
    + '<div class="track-head"><div><span class="track-guide">'+escapeHtml(d.guia)+'</span>'
    + '<span class="track-date">'+t("track.since")+' '+escapeHtml(d.fecha||"")+'</span></div>'
    + '<span class="track-badge track-badge-'+estado+'">'+(TRACK_LABELS[estado]?(TRACK_LABELS[estado][lang]||TRACK_LABELS[estado].es):estado)+'</span></div>'
    + '<div class="track-timeline">'+pasos+'</div>'
    + '<div class="track-meta"><span>'+tipo+'</span><span>·</span><span>'+modo+'</span>'+(desc?'<span>·</span><span>'+desc+'</span>':'')+'</div>'
    + entrega
    + '<p class="track-foot">'+t("track.foot")+'</p>'
    /* El QR de ESTA guía. Lo dibuja el Worker —`/api/qr/<guia>.svg`— y no el
       navegador: el generador vive en `qr.js`, que es un módulo del Worker, y
       no hay ninguna razón para bajarle trescientas líneas de Reed-Solomon a
       cada visitante. `loading="lazy"` porque está al final de la tarjeta. */
    + '<div class="track-qr">'
    + '<img src="/api/qr/'+encodeURIComponent(d.guia)+'.svg" width="132" height="132" loading="lazy" alt="'+t("track.qr.alt")+'">'
    + '<p class="mu">'+t("track.qr.p")+'</p></div>'
    + (fuente ? '<p class="track-fuente">'+t(fuente==="sitio"?"track.fuente.sitio":"track.fuente.libro")+'</p>' : "")
    + '</div>'
    /* Las entregas del destino, no de este aporte: contribución, no
       atribución. Solo tiene sentido para lo que vive en D1, que es lo único
       que sabe a qué destino fue. */
    + (fuente === "sitio"
        ? '<div class="track-ev-box"><h3>'+t("track.ev.t")+'</h3>'
          + '<p class="mu">'+t("track.ev.p")+'</p>'
          + '<div class="ev-lista" id="track-entregas"></div></div>'
        : "");
}
function trackNoGuide(){
  var ng = document.getElementById("track-noguide-box");
  var box = document.getElementById("track-result");
  if (box) box.style.display = "none";
  if (ng){ ng.style.display = ""; ng.scrollIntoView({behavior:"smooth", block:"center"}); }
}
function trackNoGuideSend(){
  var email = (document.getElementById("track-ng-email").value||"").trim();
  var note = document.getElementById("track-ng-note");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
    note.style.display=""; note.style.color="var(--err,#c0392b)"; note.textContent = t("track.ng.invalid"); return;
  }
  var tel = (document.getElementById("track-ng-tel").value||"").trim();
  if (!telOk(tel)){
    note.style.display=""; note.style.color="var(--err,#c0392b)"; note.textContent = t("form.err.tel");
    document.getElementById("track-ng-tel").focus(); return;
  }
  // Puente humano: abre correo prellenado a contabilidad para que Sebas responda con la guía.
  var subject = encodeURIComponent(t("track.ng.mailsubj"));
  var body = encodeURIComponent(t("track.ng.mailbody").replace("{email}", email) + "\n\n" + t("form.tel") + ": " + tel);
  window.location.href = "mailto:contabilidad@thegiveandgrowproject.org?subject="+subject+"&body="+body;
  note.style.display=""; note.style.color="var(--ok)"; note.textContent = t("track.ng.sent");
}

/* ============ contadores en vivo (leen del inventario real) ============ */
function updateLiveStats(){
  loadInventory().then(function(inv){
    if (!inv) return;
    var don = (inv.donaciones||[]).length;
    var ent = (inv.donaciones||[]).filter(function(d){ return d.estado==="entregada"; }).length
            + (inv.entregas||[]).length;
    var elD = document.getElementById("ls-donaciones");
    var elE = document.getElementById("ls-entregas");
    if (elD){ elD.setAttribute("data-count", don); }
    if (elE){ elE.setAttribute("data-count", ent); }
    // Re-disparar la animación si la sección está visible
    try{ animateCounters(); }catch(e){}
  });
}

/* ============ ALMA contextual: chips según la página de origen ============ */
var almaFromRoute = "inicio";
var ALMA_CHIPS = {
  "default":     ["alma.chip1","alma.chip2","alma.chip3","alma.chip4"],
  "donar":       ["alma.c.donar1","alma.chip2","alma.c.track","alma.c.membresia"],
  "empresas":    ["alma.c.padrinazgo","alma.chip3","alma.c.rse","alma.chip2"],
  "membresias":  ["alma.c.membresia","alma.c.donar1","alma.chip2","alma.c.gratitud"],
  "hub":         ["alma.chip4","alma.c.hub1","alma.c.rutas","alma.chip1"],
  "fundaciones": ["alma.chip4","alma.c.hub1","alma.c.donar1","alma.chip1"],
  "gratitud":    ["alma.c.gratitud","alma.c.membresia","alma.chip3","alma.chip1"],
  "rastrea":     ["alma.c.track","alma.chip1","alma.c.donar1","alma.chip2"],
  "mi-aporte":   ["alma.c.track","alma.chip1","alma.c.donar1","alma.chip2"],
  "transparencia":["alma.c.evidencia","alma.chip1","alma.chip2","alma.chip4"]
};
function renderAlmaChips(){
  var box = document.getElementById("alma-chips");
  if (!box) return;
  var keys = ALMA_CHIPS[almaFromRoute] || ALMA_CHIPS["default"];
  box.innerHTML = keys.map(function(k){
    return '<button type="button" class="alma-chip" data-act="almaAsk(this.textContent)" data-i18n="'+k+'">'+t(k)+'</button>';
  }).join("");
}

/* ============ Formulario "Quiero ser aliado" ============ */
/* Postea a /api/inscripcion, como las otras tres puertas del sitio. Antes iba a
   un Apps Script que escribía una hoja de cálculo: la hoja no tenía columna para
   `sector`, `aporta` ni `instagram`, así que esos tres campos —los que arman la
   tarjeta de reciprocidad de #empresas— se enviaban y se perdían. */
/* EL CELULAR, OBLIGATORIO EN TODOS LOS FORMULARIOS DE ENTRADA (decision de
   Sebas, 28 sep 2026: «para poder comunicarme facilmente»). Ese dia las tres
   transferencias reportadas no tenian telefono —el formulario ni lo pedia— y
   el unico camino hacia esos donantes era el correo. Entre 7 y 15 digitos:
   cabe un celular de Colombia y uno con codigo de otro pais; los espacios, los
   guiones y el «+» se aceptan porque asi se escribe un numero. La misma regla
   vive en el servidor (telefonoContacto). */
function telOk(v){
  var d = String(v || "").replace(/[^0-9]/g, "");
  return d.length >= 7 && d.length <= 15;
}
function allyToggleGrat(){
  var on = document.getElementById("mod-gratitud").checked;
  document.getElementById("ally-gratbox").style.display = on ? "" : "none";
}
function allyToggleServ(){
  var on = document.getElementById("mod-servicios").checked;
  document.getElementById("ally-servbox").style.display = on ? "" : "none";
}
/* «Otro» abre «¿Cuál?». La lista nació pensando en comercios del Programa de
   Gratitud; la que entra por RSE puede ser de cualquier sector, y «Otro» a secas
   es lo que después sale en su ficha. */
function allySector(){
  var sel = document.getElementById("ally-sector");
  var box = document.getElementById("ally-sector-otro-box");
  if (sel && box) box.style.display = sel.value === "Otro" ? "" : "none";
}
// Mapeo intake -> modalidad pública de la tarjeta (partners.json type:company):
//   modDonacion|modRse -> "padrinazgo" ; modServicios|modDifusion -> "alianza" ;
//   modVoluntariado -> "journey" ; modGratitud -> "gratitud".
// El form guarda las 6 (uso interno); al aprobar, se traduce a modalidad[] curada.
function allySubmit(ev){
  ev.preventDefault();
  var note = document.getElementById("ally-note");
  var btn = document.getElementById("ally-btn");
  var val = function(id){ var e=document.getElementById(id); return e ? e.value.trim() : ""; };
  var chk = function(id){ var e=document.getElementById(id); return e ? e.checked : false; };

  // Honeypot: si el campo trampa viene lleno, es un bot. Fingimos éxito y no enviamos.
  if (val("ally-website2")){
    document.getElementById("ally-form").reset(); allyToggleGrat(); allyToggleServ(); allySector();
    return allyMsg(note, t("ally.ok"), true);
  }
  if (!val("ally-razon")) return allyMal(note, "ally-razon", "ally.err.razon");
  if (!val("ally-contacto")) return allyMal(note, "ally-contacto", "ally.err.contacto");
  if (!telOk(val("ally-tel"))) return allyMal(note, "ally-tel", "form.err.tel");
  // Al menos una forma de apoyar
  var anyMod = chk("mod-donacion")||chk("mod-rse")||chk("mod-gratitud")||chk("mod-servicios")||chk("mod-voluntariado")||chk("mod-difusion");
  if (!anyMod) return allyMal(note, "mod-donacion", "ally.err.mod");
  // Condicionales: la modalidad marcada exige su detalle
  if (chk("mod-gratitud") && !val("ally-ben")) return allyMal(note, "ally-ben", "ally.err.ben");
  if (chk("mod-servicios") && !val("ally-servdet")) return allyMal(note, "ally-servdet", "ally.err.serv");
  /* Autorizaciones obligatorias: Ley 1581 y licitud. LA DE MARCA ES OPCIONAL
     desde el 29 sep 2026: una empresa puede donar sin que la mostremos, y
     exigirla para enviar dejaba fuera justo a quien quiere aportar en silencio.
     Si no la marca, simplemente no se publica su nombre ni su logo. */
  if (!chk("aut-datos") || !chk("aut-licitud")){
    /* A la PRIMERA sin marcar: llevar siempre a la misma haria buscar cual falta. */
    var faltaAut = ["aut-datos", "aut-licitud"].filter(function(id){ return !chk(id); })[0];
    return allyMal(note, faltaAut, "ally.err.aut");
  }
  var payload = {
    /* Sin cédula ni dirección desde el 29 sep 2026: se piden al preparar el
       convenio, no en el primer contacto. El servidor sigue aceptándolas. */
    razon:val("ally-razon"), nit:val("ally-nit"), representante:val("ally-rep"),
    contacto:val("ally-contacto"), correo:val("ally-correo"), telefono:val("ally-tel"),
    ciudad:val("ally-ciudad"), sector:val("ally-sector"), sector_otro:val("ally-sector-otro"),
    web:val("ally-web"), instagram:val("ally-instagram"), descripcion:val("ally-desc"), aporta:val("ally-aporta"),
    porque:val("ally-porque"),
    modDonacion:chk("mod-donacion"), modRse:chk("mod-rse"), modGratitud:chk("mod-gratitud"),
    modServicios:chk("mod-servicios"), modVoluntariado:chk("mod-voluntariado"), modDifusion:chk("mod-difusion"),
    benBeneficio:val("ally-ben"), benNivel:val("ally-nivel"), benCondiciones:val("ally-cond"), benRedime:val("ally-redime"),
    servDetalle:val("ally-servdet"),
    autMarca:chk("aut-marca"), autDatos:chk("aut-datos"), autLicitud:chk("aut-licitud"),
    /* El honeypot viaja también al servidor, que descarta si `web2` llega
       lleno: el atajo de arriba solo cubre a quien ejecuta este script. */
    web2: val("ally-website2"),
    /* Si la pestaña pasó por la página de un evento (Social Fest). */
    origen: origenEvento(),
    tipo:"empresa", idioma: lang === "en" ? "en" : "es"
  };
  btn.disabled = true;
  allyMsg(note, t("ally.sending"), true);
  fetch("/api/inscripcion", {
    method:"POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  }).then(formRespuesta)
    .then(function(){
      document.getElementById("ally-form").reset();
      allyToggleGrat(); allyToggleServ(); allySector();
      btn.disabled = false;
      allyMsg(note, t("ally.ok"), true);
    })
    .catch(function(err){ btn.disabled = false; formFallo(note, err, ALLY_ERRS, "ally.err.send"); });
  return false;
}

/* ---------- aplicación de fundaciones al HUB ----------
   El botón «Quiero aplicar» sacaba del sitio a un Google Form de 20–30 minutos
   con cargas de archivo. Este formulario pide solo lo que es texto: es lo que
   hace falta para el paso 2 del proceso publicado, «Revisamos». El logo, las
   fotos y el costo con soporte se piden después de la visita de contexto, con
   el cuestionario largo — y así el sitio deja de contradecirse cuando promete
   «Toma 10–15 minutos». */
function fundSubmit(ev){
  ev.preventDefault();
  var note = document.getElementById("ff-note");
  var btn = document.getElementById("ff-btn");
  var val = function(id){ var e=document.getElementById(id); return e ? e.value.trim() : ""; };
  var chk = function(id){ var e=document.getElementById(id); return e ? e.checked : false; };

  if (val("ff-web2")){ document.getElementById("ff").reset(); return allyMsg(note, t("ff.ok"), true); }

  var pers = document.querySelector('input[name="ff-pers"]:checked');
  var pob = [].slice.call(document.querySelectorAll('input[name="ff-pob"]:checked'))
    .map(function(e){ return e.value; });

  if (!val("ff-nombre")) return allyMal(note, "ff-nombre", "ff.err.nombre");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("ff-email"))) return allyMal(note, "ff-email", "ff.err.email");
  if (!telOk(val("ff-tel"))) return allyMal(note, "ff-tel", "form.err.tel");
  if (!val("ff-lider")) return allyMal(note, "ff-lider", "ff.err.lider");
  if (!pers) return allyMal(note, document.querySelector('input[name="ff-pers"]'), "ff.err.pers");
  /* EL ROL EN LA RED (11 nov 2026): recibe, aporta o las dos. Decide qué
     portal y qué convenio le tocan. Lo que puede aportar solo viaja si dijo
     que aporta. */
  var rol = document.querySelector('input[name="ff-rol"]:checked');
  if (!rol) return allyMal(note, document.querySelector('input[name="ff-rol"]'), "ff.err.rol");
  var dan = rol.value === "recibe" ? [] : [].slice.call(document.querySelectorAll('input[name="ff-dan"]:checked'))
    .map(function(e){ return e.value; });
  /* El NIT solo cuenta si dijo «Sí»: si cambió de opinión después de escribirlo,
     la casilla se esconde y lo escrito no viaja. */
  var nit = pers.value === "nit" ? val("ff-nit") : "";
  if (nit && !nitValido(nit)) return allyMal(note, "ff-nit", "ff.err.nit");
  if (!val("ff-zona")) return allyMal(note, "ff-zona", "ff.err.zona");
  if (!val("ff-historia")) return allyMal(note, "ff-historia", "ff.err.historia");
  if (!val("ff-mision")) return allyMal(note, "ff-mision", "ff.err.mision");
  if (!pob.length) return allyMal(note, document.querySelector('input[name="ff-pob"]'), "ff.err.pob");
  if (!val("ff-atiende")) return allyMal(note, "ff-atiende", "ff.err.atiende");
  if (!chk("ff-datos")) return allyMal(note, "ff-datos", "ff.err.datos");
  if (!chk("ff-veraz")) return allyMal(note, "ff-veraz", "ff.err.veraz");

  btn.disabled = true;
  allyMsg(note, t("ff.sending"), true);

  fetch("/api/inscripcion", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      tipo: "fundacion",
      nombre: val("ff-nombre"), sigla: val("ff-sigla"),
      lider: val("ff-lider"), cargo: val("ff-cargo"), anio: val("ff-anio"),
      personeria: pers.value, nit: nit, zona: val("ff-zona"), ciudad: val("ff-ciudad"),
      rol: rol.value, aporta: dan,
      email: val("ff-email"), telefono: val("ff-tel"),
      historia: val("ff-historia"), mision: val("ff-mision"),
      poblacion: pob, poblacion_otra: val("ff-pob-otra"),
      atiende: val("ff-atiende"), conteo: val("ff-conteo"),
      programa: val("ff-prog"), programa_desc: val("ff-prog-desc"), evidencia: val("ff-evid"),
      web: val("ff-web"), instagram: val("ff-instagram"),
      /* Si la pestaña pasó por la página de un evento (Social Fest). */
      origen: origenEvento(),
      autoriza_datos: true, declara_veraz: true,
      idioma: lang === "en" ? "en" : "es"
    })
  }).then(formRespuesta)
    .then(function(){
      document.getElementById("ff").reset();
      btn.disabled = false;
      allyMsg(note, t("ff.ok"), true);
    })
    .catch(function(err){ btn.disabled = false; formFallo(note, err, FF_ERRS, "ff.err.send"); });
  return false;
}

/* ---------- el borrador de la solicitud ----------
   Son 10–15 minutos y se perdían al recargar, o cuando el teléfono cierra la
   pestaña mientras se busca el NIT. Se guarda en `sessionStorage`: solo en este
   aparato y solo mientras dure la pestaña. Entra lo que se escribe y las
   opciones con `name`; las dos autorizaciones no lo llevan, así que no se
   guardan y se marcan otra vez. Se borra al enviar bien y con su botón: los dos
   pasan por el `reset` del formulario. */
var FF_BORRADOR = "gg-ff-borrador";
function ffCampos(){
  var f = document.getElementById("ff");
  return f ? [].slice.call(f.querySelectorAll('input[name], textarea, input[type="text"], input[type="email"], input[type="tel"], input[type="url"]'))
    .filter(function(e){ return e.id !== "ff-web2"; }) : [];
}
function ffOpcion(e){ return e.type === "radio" || e.type === "checkbox"; }
function ffBorradorGuarda(e){
  if (!e.target || !e.target.closest || !e.target.closest("#ff")) return;
  var d = {}, op = [];
  ffCampos().forEach(function(c){
    if (ffOpcion(c)){ if (c.checked) op.push(c.name + "=" + c.value); }
    else if (c.value.trim()) d[c.id] = c.value;
  });
  try {
    if (op.length || Object.keys(d).length) sessionStorage.setItem(FF_BORRADOR, JSON.stringify({ campos:d, opciones:op }));
    else sessionStorage.removeItem(FF_BORRADOR);
  } catch (x) { /* sin almacenamiento, el formulario funciona igual */ }
}
document.addEventListener("input", ffBorradorGuarda);
document.addEventListener("change", ffBorradorGuarda);
function ffCondiciones(){ fundPobOtra(); fundPersVer(); fundRolVer(); }
function ffBorradorAbre(){
  var b = null, aviso = document.getElementById("ff-sigue");
  try { b = JSON.parse(sessionStorage.getItem(FF_BORRADOR)); } catch (x) {}
  if (!aviso || !b || !b.campos || !b.opciones) return;
  ffCampos().forEach(function(c){
    if (ffOpcion(c)) c.checked = b.opciones.indexOf(c.name + "=" + c.value) > -1;
    else if (typeof b.campos[c.id] === "string"){ c.value = b.campos[c.id]; contarCaracteres({ target:c }); }
  });
  /* Firefox recuerda las casillas al recargar: estas dos, no. */
  ["ff-datos", "ff-veraz"].forEach(function(id){ document.getElementById(id).checked = false; });
  ffCondiciones();
  aviso.hidden = false;
}
function ffBorradorFuera(){
  try { sessionStorage.removeItem(FF_BORRADOR); } catch (x) {}
  var aviso = document.getElementById("ff-sigue");
  if (aviso) aviso.hidden = true;
  setTimeout(ffCondiciones, 0);   // el `reset` avisa antes de vaciar
}
function ffBorrar(){
  if (!window.confirm(t("ff.sigue.seguro"))) return;
  allyMsg(document.getElementById("ff-note"), "", true);
  document.getElementById("ff").reset();
  document.getElementById("ff-nombre").focus();
}

/* «Quiero aplicar» vive en la última banda de #fundaciones y el formulario está
   justo debajo, pero `go()` termina con un scrollTo(0,0): sin esto el botón
   devolvería al aplicante al tope de una página de cinco secciones. Un ancla
   nativa tampoco sirve — el hash `#fund-form` no es una ruta y el enrutador lo
   resolvería como 404. Así que se navega y después se baja. */
function irAFormFund(){
  if (currentRoute !== "fundaciones") go("fundaciones");
  var s = document.getElementById("fund-form");
  if (!s) return;
  var suave = !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  s.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  var primero = document.getElementById("ff-nombre");
  if (primero) setTimeout(function(){ primero.focus({ preventScroll: true }); }, suave ? 500 : 0);
}

/* «Otra» población abre su campo. Mismo patrón que las condicionales del
   formulario de aliados: el detalle aparece cuando se necesita, no antes. */
function fundPobOtra(){
  var on = document.getElementById("ff-pob-otra-chk");
  var box = document.getElementById("ff-pob-otra-box");
  if (box) box.style.display = (on && on.checked) ? "" : "none";
}
function fundOtra(){ setTimeout(fundPobOtra, 0); }

/* El NIT aparece solo con «Sí». A una fundación en trámite o a un proyecto sin
   registro pedírselo sería pedirle algo que no tiene. */
function fundPersVer(){
  var p = document.querySelector('input[name="ff-pers"]:checked');
  var box = document.getElementById("ff-nit-box");
  if (box) box.style.display = (p && p.value === "nit") ? "" : "none";
}
function fundPers(){ setTimeout(fundPersVer, 0); }
/* Lo que puede aportar aparece solo si dijo que aporta. */
function fundRolVer(){
  var r = document.querySelector('input[name="ff-rol"]:checked');
  var box = document.getElementById("ff-dan-box");
  if (box) box.style.display = (r && r.value !== "recibe") ? "" : "none";
}
function fundRol(){ setTimeout(fundRolVer, 0); }

/* EL NIT SE COMPRUEBA CON SU DÍGITO DE VERIFICACIÓN, el mismo cálculo de la
   DIAN que hace `nitValido` en el servidor (quien de verdad decide). Un NIT con
   un dígito cambiado tiene la forma correcta y es de otra entidad: con el
   dígito se atrapa justo ese error, que es el que no se ve a ojo. */
function nitValido(v){
  var m = /^(\d{6,10})-(\d)$/.exec(String(v || "").replace(/[\s.]/g, ""));
  if (!m) return false;
  var pesos = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];
  var d = m[1].split("").reverse(), suma = 0;
  for (var i = 0; i < d.length; i++) suma += Number(d[i]) * pesos[i];
  var r = suma % 11;
  return Number(m[2]) === (r > 1 ? 11 - r : r);
}

/* ---------- lo que responde el servidor, dicho en palabras ----------
   Antes, CUALQUIER respuesta que no fuera 200 decía «no pudimos enviar, intenta
   de nuevo». Para el tope de envíos (429) eso es exactamente el consejo
   equivocado: reintentar vuelve a chocar con el tope. Y si el servidor rechaza
   un dato que el navegador dejó pasar, lo útil es llevar al campo, no pedir que
   se repita todo.
   Las tablas dicen, por cada código de error del servidor, a qué campo llevar y
   con qué mensaje. Son los mismos mensajes que ya usa la validación del
   navegador: el servidor y el cliente dicen lo mismo con las mismas palabras. */
var ALLY_ERRS = {
  razon_requerida: ["#ally-razon", "ally.err.razon"],
  telefono_requerido: ["#ally-tel", "form.err.tel"],
  email_invalido: ["#ally-correo", "ally.err.email"],
  modalidad_requerida: ["#mod-donacion", "ally.err.mod"],
  beneficio_requerido: ["#ally-ben", "ally.err.ben"],
  servicio_requerido: ["#ally-servdet", "ally.err.serv"],
  autorizacion_requerida: ["#aut-datos", "ally.err.aut"]
};
var FF_ERRS = {
  nombre_requerido: ["#ff-nombre", "ff.err.nombre"],
  telefono_requerido: ["#ff-tel", "form.err.tel"],
  email_invalido: ["#ff-email", "ff.err.email"],
  lider_requerido: ["#ff-lider", "ff.err.lider"],
  personeria_requerida: ['input[name="ff-pers"]', "ff.err.pers"],
  rol_invalido: ['input[name="ff-rol"]', "ff.err.rol"],
  nit_invalido: ["#ff-nit", "ff.err.nit"],
  zona_requerida: ["#ff-zona", "ff.err.zona"],
  historia_requerida: ["#ff-historia", "ff.err.historia"],
  mision_requerida: ["#ff-mision", "ff.err.mision"],
  poblacion_requerida: ['input[name="ff-pob"]', "ff.err.pob"],
  atiende_requerido: ["#ff-atiende", "ff.err.atiende"],
  autorizacion_requerida: ["#ff-datos", "ff.err.datos"],
  declaracion_requerida: ["#ff-veraz", "ff.err.veraz"]
};
/* LOS OTROS CUATRO FORMULARIOS (voluntariado, especie, apadrinamiento e
   ingenieros) convertían CUALQUIER fallo en «intenta de nuevo» —incluido el tope
   de 429, donde reintentar es justo lo que no sirve—. Desde el 28 sep 2026 usan
   las mismas `formRespuesta` + `formFallo` que aliados y fundaciones. Los códigos
   salen de cada manejador de worker.js (apiInscripcion para voluntario,
   apiOfrecimiento, apiApadrinamiento, apiIngeniero); `demasiadas_inscripciones`
   y `telefono_requerido` los comparten los seis porque se validan antes de
   despachar. */
var VF_ERRS = {
  nombre_requerido: ["#vf-nombre", "vf.err.nombre"],
  telefono_requerido: ["#vf-tel", "form.err.tel"],
  email_invalido: ["#vf-email", "vf.err.email"],
  nivel_requerido: ['input[name="vf-nivel"]', "vf.err.nivel"],
  oficio_requerido: ["#vf-oficio", "vf.err.oficio"],
  documento_requerido: ["#vf-doc-num", "vf.err.doc"],
  escolaridad_requerida: ["#vf-escol", "vf.err.escol"],
  acudiente_requerido: ["#vf-acu-nombre", "vf.err.acu"],
  autorizacion_requerida: ["#vf-datos", "vf.err.datos"]
};
var OF_ERRS = {
  nombre_requerido: ["#of-nombre", "of.err.nombre"],
  telefono_requerido: ["#of-tel", "form.err.tel"],
  email_invalido: ["#of-email", "of.err.email"],
  categoria_requerida: ["#of-cat", "of.err.cat"],
  detalle_requerido: ["#of-detalle", "of.err.detalle"],
  autorizacion_requerida: ["#of-datos", "of.err.datos"]
};
var AP_ERRS = {
  nombre_requerido: ["#apf-nombre", "ap.err.nombre"],
  telefono_requerido: ["#apf-tel", "form.err.tel"],
  email_invalido: ["#apf-email", "ap.err.email"],
  aporte_requerido: ["#apf-aporte", "ap.err.aporte"],
  detalle_requerido: ["#apf-detalle", "ap.err.detalle"],
  concepto_requerido: ["#apf-concepto", "ap.err.concepto"],
  autorizacion_requerida: ["#apf-datos", "ap.err.datos"]
};
var ING_ERRS = {
  nombre_requerido: ["#inf-nombre", "ing.err.nombre"],
  telefono_requerido: ["#inf-tel", "form.err.tel"],
  email_invalido: ["#inf-email", "ing.err.email"],
  matricula_requerida: ["#inf-mat", "ing.err.matricula"],
  especialidad_requerida: ["#inf-esp", "ing.err.esp"],
  ciudad_requerida: ["#inf-ciudad", "ing.err.ciudad"],
  alcance_requerido: ["#inf-alcance", "ing.err.alcance"],
  autorizacion_requerida: ["#inf-datos", "ing.err.datos"]
};
function formRespuesta(r){
  if (r.ok) return r.json();
  return r.json().catch(function(){ return {}; }).then(function(d){
    var e = new Error("http_" + r.status);
    e.status = r.status; e.codigo = d && d.error;
    throw e;
  });
}
function formFallo(note, err, tabla, claveEnvio){
  /* 429 sin código también: la regla por IP de Cloudflare responde sin JSON. */
  if (err && (err.codigo === "demasiadas_inscripciones" || err.status === 429)){
    return allyMsg(note, t("form.err.muchas"), false);
  }
  var c = err && err.codigo && tabla[err.codigo];
  if (c) return allyMal(note, document.querySelector(c[0]), c[1]);
  return allyMsg(note, t(claveEnvio), false);
}

/* ---------- contador de caracteres ----------
   EL SERVIDOR CORTA CADA CAMPO A UN LARGO, y hasta el 28 sep 2026 casi ningún
   campo lo decía: la persona escribía todo y el final se perdía sin aviso. Así
   llegó la primera respuesta a «¿cómo llevan esa cuenta?» —en 160 caracteres
   exactos, cortada—. Ahora cada campo lleva su `maxlength`, igual al tope del
   servidor, y este contador aparece cuando se ha usado el 60 %: antes estorba.
   `maxlength` impide escribir de más, pero un texto PEGADO se corta en silencio;
   por eso al llegar al tope el aviso lo dice, también al lector de pantalla. */
function contarCaracteres(e){
  var c = e.target;
  if (!c || !c.closest || !c.closest(".ally-form, #cf")) return;
  var max = parseInt(c.getAttribute("maxlength"), 10);
  if (!(max >= 40)) return;
  var n = c.value.length;
  var box = c.parentNode.querySelector('.contador[data-de="' + c.id + '"]');
  if (n < max * 0.6){ if (box) box.hidden = true; return; }
  if (!box){
    box = document.createElement("small");
    box.className = "contador";
    box.setAttribute("data-de", c.id);
    box.innerHTML = '<span aria-hidden="true"></span><span class="sr-only" aria-live="polite"></span>';
    c.insertAdjacentElement("afterend", box);
  }
  var lleno = n >= max;
  box.hidden = false;
  box.classList.toggle("lleno", lleno);
  box.firstChild.textContent = n + " / " + max + (lleno ? " · " + t("form.lim.lleno") : "");
  box.lastChild.textContent = lleno ? t("form.lim.lleno") : "";
}
document.addEventListener("input", contarCaracteres);
/* Al vaciar el formulario (envío correcto) los contadores se van con él. */
document.addEventListener("reset", function(e){
  var f = e.target;
  if (f && f.querySelectorAll) [].forEach.call(f.querySelectorAll(".contador"), function(b){ b.hidden = true; });
  if (f && f.id === "ff") ffBorradorFuera();
});
/* ---------- formulario de voluntariado ----------
   El aviso de terreno aparece según el nivel elegido, no al final: quien va a
   pisar territorio debe saber ANTES de enviar que hay dos verificaciones y una
   sesión de Marco. Enterarse después se sentiría como un filtro escondido, que
   es justo lo que el programa no es. */
function volNivel(){
  var n = document.querySelector('input[name="vf-nivel"]:checked');
  var aviso = document.getElementById("vf-terreno");
  if (!aviso) return;
  var pisa = n && (n.value === "hub" || n.value === "mixto");
  aviso.style.display = pisa ? "" : "none";
}

/* Ofrecimiento en especie. Mismo patrón que volSubmit: honeypot con éxito
   aparente, validación en el cliente para no hacer viajar lo obviamente
   incompleto, y la de verdad en el Worker. */
/* Reportar una transferencia. El donante se autorreporta y recibe guía al
   instante; el dinero lo confirma una persona después, contra el extracto. Por
   eso el mensaje de éxito dice «todavía no está confirmado» sin rodeos. */
var REP_TOKEN = null, REP_GUIA = null;

/* A DÓNDE VA UNA TRANSFERENCIA: los mismos destinos de Donar. La campaña que ya
   cerró no sale de `opcionesDestino`, y se conserva mientras siga en el marcado:
   quien transfirió para ella todavía puede reportarlo. */
function buildRepDestino(){
  var sel = document.getElementById("rep-dest");
  if (!sel) return;
  var previo = sel.value, campana = sel.querySelector("option[data-evento-hasta]");
  sel.innerHTML = opcionesDestino(false);
  if (campana) sel.insertBefore(campana, sel.options[0].nextSibling);
  sel.value = previo;
  if (sel.value !== previo) sel.value = "general";
}
/* Lo que viaja al servidor, con la misma forma que manda la calculadora: el id
   de quien ejecuta y el nombre del programa, no el id de la unidad. */
function repDestino(){
  var sel = document.getElementById("rep-dest"), v = sel ? sel.value : "general";
  if (v === MMC_DESTINO.id) return { destino: MMC_DESTINO.destino, proyecto: t("mmc.donar.opcion") };
  if (v === "sonrisas-al-mar-2") return { destino: v, proyecto: t("rep.dest.sonrisas") };
  var u = IMPACT_UNITS.filter(function(x){ return x.id === v; })[0];
  var opt = sel && sel.options[sel.selectedIndex], quien = opt ? opt.getAttribute("data-partner") : "";
  return (u && quien) ? { destino: quien, proyecto: progGuardado(u) } : null;
}
/* El monto se escribe como se escribe un monto: «100.000», «100 mil». Al salir
   del campo queda con sus separadores, para ver qué se entendió antes de enviar.
   `pegado`: «100000.00», copiado del extracto, son cien mil y no diez millones. */
function repMonto(enviando){
  var e = document.getElementById("rep-monto"), av = document.getElementById("rep-monto-err");
  if (!e) return 0;
  var r = cinfLeer(e.value, { pegado:true });
  /* Con el foco puesto (Enter, enviar) van las cifras solas: ver abajo. */
  if (!r.err && r.m) e.value = document.activeElement === e ? String(r.m) : cinfMiles(r.m);
  var mal = (r.aviso ? t(r.aviso) : "") || (!r.m ? (enviando || e.value.trim() ? t("rep.err.monto") : "")
          : r.m < CINF_MIN ? t("rep.err.min") : r.m > CINF_MAX ? t("rep.err.max") : "");
  if (av) av.textContent = mal;
  if (mal) e.setAttribute("aria-invalid", "true"); else e.removeAttribute("aria-invalid");
  return mal ? 0 : r.m;
}
/* Al volver al campo se quitan los separadores que puso el sitio: borrar un cero
   de «100.000» dejaba «100.00», que repMonto lee como cien pesos con centavos.
   Al salir se vuelve a pintar aunque nadie haya escrito nada. */
document.addEventListener("focusin", function(ev){
  var e = ev.target;
  if (e && e.id === "rep-monto" && /^\d{1,3}([.,]\d{3})+$/.test(e.value)) e.value = e.value.replace(/[.,]/g, "");
});
document.addEventListener("focusout", function(ev){
  var e = ev.target;
  if (e && e.id === "rep-monto" && e.value.trim()) repMonto();
});

function repSubmit(ev){
  ev.preventDefault();
  var note = document.getElementById("rep-note");
  var btn = document.getElementById("rep-btn");
  var val = function(id){ var e=document.getElementById(id); return e ? e.value.trim() : ""; };
  var chk = function(id){ var e=document.getElementById(id); return e ? e.checked : false; };

  if (val("rep-web2")){ document.getElementById("rep").reset(); return allyMsg(note, t("rep.ok.t"), true); }

  allyLimpia(note);
  var monto = repMonto(true);
  if (!monto){
    note.textContent = ""; document.getElementById("rep-monto").focus({ preventScroll:true });
    allyALaVista(document.getElementById("rep-monto-err")); return false;
  }
  if (!val("rep-fecha")) return allyMal(note, "rep-fecha", "rep.err.fecha");
  if (!val("rep-nombre")) return allyMal(note, "rep-nombre", "rep.err.nombre");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("rep-email"))) return allyMal(note, "rep-email", "rep.err.email");
  if (!telOk(val("rep-tel"))) return allyMal(note, "rep-tel", "form.err.tel");
  if (!chk("rep-datos")) return allyMal(note, "rep-datos", "rep.err.datos");

  var dest = repDestino();
  btn.disabled = true;
  allyMsg(note, t("rep.sending"), true);

  fetch("/api/transferencia", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({
      monto: monto,
      fecha: val("rep-fecha"),
      referencia: val("rep-ref"),
      modo: dest ? "dirigida" : "fondo",
      destino: dest ? dest.destino : null,
      proyecto: dest ? dest.proyecto : null,
      nombre: val("rep-nombre"),
      email: val("rep-email"),
      telefono: val("rep-tel"),
      certificado: chk("rep-cert"),
      autoriza_datos: true,
      idioma: lang
    })
  }).then(function(r){ return r.json().then(function(d){ return { ok: r.ok, d: d }; }); })
    .then(function(res){
      var d = res.d || {};
      /* NO SE COLAPSAN TODOS LOS ERRORES EN UNO, que es lo que hacía el
         `throw new Error(j.error)` de antes: cualquier respuesta del servidor
         acababa en «no se pudo enviar», y las claves para decirlo bien ya
         existían —se usan en la validación del cliente— y se tiraban a la basura.

         Es el mismo arreglo que ya se hizo en `cvEnviar`, con su motivo escrito:
         «429 hay que ESPERAR, no reintentar» y «el correo es OPCIONAL, así que
         nadie sospecha de él». Aquí el más probable es la FECHA: quien escribe
         una futura veía «algo salió mal» sin ninguna pista de dónde. */
      if (!res.ok || !d.guia){
        var texto = t("rep.err");
        if (d.error === "demasiados_reportes")     texto = t("rep.err.espera");
        else if (d.error === "email_invalido")     texto = t("rep.err.email");
        else if (d.error === "telefono_requerido") texto = t("form.err.tel");
        else if (d.error === "fecha_invalida" ||
                 d.error === "fecha_futura")       texto = t("rep.err.fecha");
        else if (d.error === "monto_invalido")     texto = t("rep.err.monto");
        else if (d.error === "nombre_requerido")   texto = t("rep.err.nombre");
        else if (d.error === "autorizacion_requerida" ||
                 d.error === "destino_requerido")  texto = t("rep.err.datos");
        /* El `ayuda` del servidor va en español; en inglés manda la clave. */
        else if (d.ayuda && lang !== "en")         texto = d.ayuda;
        btn.disabled = false;
        allyMsg(note, texto, false);
        return;
      }
      REP_GUIA = d.guia; REP_TOKEN = d.token;
      document.getElementById("rep").style.display = "none";
      setText("rep-guia", d.guia);
      document.getElementById("rep-ok").style.display = "";
      note.textContent = "";
    })
    .catch(function(){ btn.disabled = false; allyMsg(note, t("rep.err"), false); });
}

/* La subida va después de tener guía y token: sin eso sería una carga pública
   abierta contra el bucket. */
document.addEventListener("change", function(e){
  if (!e.target || e.target.id !== "rep-file") return;
  var f = e.target.files && e.target.files[0];
  var note = document.getElementById("rep-file-note");
  if (!f || !REP_GUIA || !REP_TOKEN) return;
  allyMsg(note, t("rep.sending"), true);
  fetch("/api/comprobante/" + encodeURIComponent(REP_GUIA) + "?t=" + encodeURIComponent(REP_TOKEN), {
    method: "POST", headers: { "content-type": f.type }, body: f
  }).then(function(r){ return r.json(); })
    .then(function(d){ allyMsg(note, d.error ? t("rep.sube.err") : t("rep.sube.ok"), !d.error); })
    .catch(function(){ allyMsg(note, t("rep.sube.err"), false); });
});

function ofSubmit(ev){
  ev.preventDefault();
  var note = document.getElementById("of-note");
  var btn = document.getElementById("of-btn");
  var val = function(id){ var e=document.getElementById(id); return e ? e.value.trim() : ""; };

  if (val("of-web2")){ document.getElementById("of").reset(); return allyMsg(note, t("of.ok"), true); }

  if (!val("of-cat")) return allyMal(note, "of-cat", "of.err.cat");
  if (!val("of-detalle")) return allyMal(note, "of-detalle", "of.err.detalle");
  if (!val("of-nombre")) return allyMal(note, "of-nombre", "of.err.nombre");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("of-email"))) return allyMal(note, "of-email", "of.err.email");
  if (!telOk(val("of-tel"))) return allyMal(note, "of-tel", "form.err.tel");
  var ok = document.getElementById("of-datos");
  if (!ok || !ok.checked) return allyMal(note, ok || "of-datos", "of.err.datos");

  var quienEl = document.querySelector('input[name="of-quien"]:checked');
  btn.disabled = true;
  allyMsg(note, t("of.sending"), true);

  fetch("/api/inscripcion", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      tipo: "especie",
      campana: BRIGADA.destino,
      categoria: val("of-cat"),
      detalle: val("of-detalle"),
      cantidad: val("of-cantidad"),
      disponible: val("of-disp"),
      quien: quienEl ? quienEl.value : "persona",
      nombre: val("of-nombre"),
      email: val("of-email"),
      telefono: val("of-tel"),
      ciudad: val("of-ciudad"),
      autoriza_datos: true,
      idioma: lang
    })
  }).then(formRespuesta)
    .then(function(){ document.getElementById("of").reset(); btn.disabled = false; allyMsg(note, t("of.ok"), true); })
    .catch(function(err){ btn.disabled = false; formFallo(note, err, OF_ERRS, "of.err"); });
}

/* De la brigada al formulario de voluntariado, sin perder de dónde viene.
   Antes el botón «Ofrecer mi tiempo» llevaba a #voluntariado y ahí se perdía el
   contexto: la inscripción llegaba igual que cualquier otra y nadie podía saber
   si era para el acopio de la brigada o para el programa de todo el año.
   Preselecciona «estructura» porque es lo único que se puede ofrecer a tiempo
   —terreno exige doble verificación y sesión de Marco—, y deja el aviso visible
   para que el cambio no sea invisible ni irreversible. */
var VOL_ORIGEN = null;
function irAVoluntariadoBrigada(){
  VOL_ORIGEN = BRIGADA_DESTINO;
  if (currentRoute !== "voluntariado") go("voluntariado");
  var est = document.querySelector('input[name="vf-nivel"][value="estructura"]');
  if (est){ est.checked = true; volNivel(); }
  var aviso = document.getElementById("vf-origen");
  if (aviso) aviso.style.display = "";
  var s = document.getElementById("vol-form");
  if (!s) return;
  var suave = !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  s.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  var primero = document.getElementById("vf-nombre");
  if (primero) setTimeout(function(){ primero.focus({ preventScroll: true }); }, suave ? 500 : 0);
}

/* La edad abre los datos del acudiente. Mismo patrón que el nivel: el detalle
   aparece cuando hace falta, no antes. */
function volEdad(){
  setTimeout(function(){
    var e = document.querySelector('input[name="vf-edad"]:checked');
    var box = document.getElementById("vf-menor");
    var menor = e && e.value === "no";
    if (box) box.style.display = menor ? "" : "none";
    /* De un menor no se guarda el celular hasta que su acudiente autorice
       (29 sep 2026): no se le puede exigir un campo que no vamos a guardar. */
    var tel = document.getElementById("vf-tel");
    if (tel) tel.required = !menor;
    /* El documento y la escolaridad del registro (Decreto 4290): solo a un
       mayor de edad. Los de un menor se completan con su acudiente. */
    var reg = document.getElementById("vf-registro");
    if (reg) reg.style.display = e && e.value === "si" ? "" : "none";
  }, 0);
}

/* Las puertas de «En terreno» y «Administrativo» llevan al formulario con su
   opción ya marcada. Sin nivel (''), solo baja. Mismo porqué que
   irAFormFund: `go()` termina con un scrollTo(0,0) y un ancla nativa se
   resolvería como ruta. */
function volIrForm(nivel){
  if (currentRoute !== "voluntariado") go("voluntariado");
  if (nivel){
    var r = document.querySelector('input[name="vf-nivel"][value="' + nivel + '"]');
    if (r){ r.checked = true; volNivel(); }
  }
  var s = document.getElementById("vol-form");
  if (!s) return;
  var suave = !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  s.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  var primero = document.getElementById("vf-nombre");
  if (primero) setTimeout(function(){ primero.focus({ preventScroll: true }); }, suave ? 500 : 0);
}

/* ---------- SOCIAL FEST 2026 (#socialfest) ----------
   EL ORIGEN VIAJA EN LA PESTAÑA. Quien escanea el QR aterriza aquí, y de aquí
   puede seguir a #fundaciones o a #voluntariado, que son formularios de todo el
   año. Para que esas inscripciones lleguen al panel marcadas como del evento,
   pasar por esta página deja el origen en `sessionStorage`: dura lo que dura la
   pestaña —el rato del evento— y no se queda en el teléfono para siempre como
   lo haría `localStorage`. Si el navegador no deja guardar (modo privado
   estricto), se recuerda en memoria mientras la página siga abierta.
   La PUERTA no se guarda: la decide el servidor según el formulario que llega,
   que es lo que de verdad dice por dónde entró la persona. */
var ORIGEN_EVENTO = "";
function marcarOrigenEvento(o){
  ORIGEN_EVENTO = o;
  try { sessionStorage.setItem("gg-origen", o); } catch (e) { /* queda en memoria */ }
}
function origenEvento(){
  try { return sessionStorage.getItem("gg-origen") || ORIGEN_EVENTO || ""; }
  catch (e) { return ORIGEN_EVENTO || ""; }
}
/* «Proponer el piloto», en /empresas, llega con `?desde=empresas`: el formulario
   corto vive aquí, pero esa empresa no viene de la feria y no se marca así. */
function desdeEmpresas(){
  return new URLSearchParams(location.search).get("desde") === "empresas";
}
/* Las dos puertas bajan a su bloque. No son anclas `#sf-empresa`: el hash se
   resolvería como ruta y daría 404 (la misma razón de irAFormFund). */
/* `salto`: al llegar desde un enlace (el QR, un correo) se salta directo, sin
   animar. Una animación de casi tres mil píxeles al abrir la página no ayuda a
   nadie, y en una pestaña que carga en segundo plano el navegador ni la corre. */
function sfIr(cual, salto){
  var s = document.getElementById(cual === "empresa" ? "sf-empresa" : cual === "inversion" ? "sf-inversion" : "sf-red");
  if (!s) return;
  var suave = !salto && (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  s.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  if (cual === "empresa"){
    var p = document.getElementById("sf-razon");
    if (p) setTimeout(function(){ p.focus({ preventScroll: true }); }, suave ? 500 : 0);
  }
}
/* El aviso del día (ver el comentario en index.html): cada uno lleva su
   ventana en UTC y se muestra solo dentro de ella, con la hora del teléfono. */
function sfHoy(){
  var ahora = Date.now();
  [].slice.call(document.querySelectorAll("[data-sf-hasta]")).forEach(function(el){
    var d = Date.parse(el.getAttribute("data-sf-desde") || "") || 0;
    el.hidden = !(ahora >= d && ahora < Date.parse(el.getAttribute("data-sf-hasta")));
  });
}
/* La asistencia digital al taller (ver index.html, #asis). El contacto es
   opcional; si no marca para qué lo deja, el servidor no lo guarda, y aquí se le
   avisa antes para que no crea que quedó. */
var ASIS_ERRS = {
  nombre_requerido: ["#as-nombre", "sf.asis.err.nombre"],
  email_invalido: ["#as-correo", "sf.err.email"],
  telefono_invalido: ["#as-tel", "form.err.tel"],
  autorizacion_requerida: ["#as-aut", "sf.asis.err.aut"]
};
function asisSubmit(ev){
  ev.preventDefault();
  var note = document.getElementById("as-note"), btn = document.getElementById("as-btn");
  var val = function(id){ var e = document.getElementById(id); return e ? e.value.trim() : ""; };
  var chk = function(id){ var e = document.getElementById(id); return e ? e.checked : false; };
  var f = document.getElementById("asis");
  if (val("as-web2")){ f.reset(); return allyMsg(note, t("sf.asis.ok"), true); }
  if (!val("as-nombre")) return allyMal(note, "as-nombre", "sf.asis.err.nombre");
  var hojas = chk("as-hojas"), red = chk("as-red");
  var correo = val("as-correo"), tel = val("as-tel");
  if ((correo || tel) && !hojas && !red) return allyMal(note, "as-hojas", "sf.asis.err.para");
  if (correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) return allyMal(note, "as-correo", "sf.err.email");
  if (tel && !telOk(tel)) return allyMal(note, "as-tel", "form.err.tel");
  if (!chk("as-aut")) return allyMal(note, "as-aut", "sf.asis.err.aut");
  var p = document.querySelector('input[name="as-puerta"]:checked');
  btn.disabled = true;
  allyMsg(note, t("sf.f.sending"), true);
  fetch("/api/inscripcion", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      tipo: "asistente", nombre: val("as-nombre"), organizacion: val("as-org"),
      puerta: p ? p.value : "O", email: correo, telefono: tel, hojas: hojas, red: red,
      autAsistencia: true, mayorEdad: true, web2: val("as-web2"),
      idioma: lang === "en" ? "en" : "es"
    })
  }).then(formRespuesta)
    .then(function(){ f.reset(); btn.disabled = false; allyMsg(note, t("sf.asis.ok"), true); })
    .catch(function(err){ btn.disabled = false; formFallo(note, err, ASIS_ERRS, "sf.err.send"); });
  return false;
}
function sfFund(){ irAFormFund(); }
/* Las horas profesionales son la puerta «Administrativo» de #voluntariado. */
function sfPro(){ volIrForm("estructura"); }

var SF_ERRS = {
  razon_requerida: ["#sf-razon", "sf.err.razon"],
  contacto_requerido: ["#sf-nombre", "sf.err.nombre"],
  telefono_requerido: ["#sf-tel", "form.err.tel"],
  email_invalido: ["#sf-correo", "sf.err.email"],
  autorizacion_requerida: ["#sf-datos", "sf.err.datos"]
};
/* El formulario CORTO de empresa: cinco datos y el interés. Entra por
   /api/inscripcion como `empresa` con `formato: "evento"` — ver apiLeadEmpresa
   en worker.js. El origen va siempre, salvo que venga de /empresas: ver
   `desdeEmpresas`. */
function sfSubmit(ev){
  ev.preventDefault();
  var note = document.getElementById("sf-note");
  var btn = document.getElementById("sf-btn");
  var val = function(id){ var e=document.getElementById(id); return e ? e.value.trim() : ""; };
  var chk = function(id){ var e=document.getElementById(id); return e ? e.checked : false; };

  if (val("sf-web2")){ document.getElementById("sf").reset(); return allyMsg(note, t("sf.f.ok"), true); }
  if (!val("sf-razon")) return allyMal(note, "sf-razon", "sf.err.razon");
  if (!val("sf-nombre")) return allyMal(note, "sf-nombre", "sf.err.nombre");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("sf-correo"))) return allyMal(note, "sf-correo", "sf.err.email");
  if (!telOk(val("sf-tel"))) return allyMal(note, "sf-tel", "form.err.tel");
  if (!chk("sf-datos")) return allyMal(note, "sf-datos", "sf.err.datos");

  var interes = [].slice.call(document.querySelectorAll('input[name="sf-int"]:checked'))
    .map(function(e){ return e.value; });
  btn.disabled = true;
  allyMsg(note, t("sf.f.sending"), true);
  fetch("/api/inscripcion", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      tipo: "empresa", formato: "evento",
      origen: origenEvento() || (desdeEmpresas() ? "" : "socialfest-2026"),
      razon: val("sf-razon"), contacto: val("sf-nombre"), cargo: val("sf-cargo"),
      correo: val("sf-correo"), telefono: val("sf-tel"),
      interes: interes, autDatos: true,
      web2: val("sf-web2"),
      idioma: lang === "en" ? "en" : "es"
    })
  }).then(formRespuesta)
    .then(function(r){ document.getElementById("sf").reset(); btn.disabled = false;
      allyMsg(note, t(r && r.acuse === false ? "sf.f.ok.sincorreo" : "sf.f.ok"), true); })
    .catch(function(err){ btn.disabled = false; formFallo(note, err, SF_ERRS, "sf.err.send"); });
  return false;
}

/* Impact Journey es voluntariado de EMPRESA: su puerta es el formulario de
   alianza, con «Voluntariado corporativo» ya marcado. */
function irAAliadosVoluntariado(){
  if (currentRoute !== "aliados") go("aliados");
  var c = document.getElementById("mod-voluntariado");
  if (c) c.checked = true;
  var f = document.getElementById("ally-form");
  if (f) f.scrollIntoView({ block: "start" });
}

/* El mismo atajo para el comercio que llega desde #gratitud: entra al
   formulario con «Programa de Gratitud» ya marcado y su ficha de beneficio
   abierta, que es lo único que ese comercio viene a llenar. */
function irAAliadosGratitud(){
  if (currentRoute !== "aliados") go("aliados");
  var c = document.getElementById("mod-gratitud");
  if (c && !c.checked){ c.checked = true; allyToggleGrat(); }
  var f = document.getElementById("ally-form");
  if (f) f.scrollIntoView({ block: "start" });
}

function volSubmit(ev){
  ev.preventDefault();
  var note = document.getElementById("vf-note");
  var btn = document.getElementById("vf-btn");
  var val = function(id){ var e=document.getElementById(id); return e ? e.value.trim() : ""; };
  var chk = function(id){ var e=document.getElementById(id); return e ? e.checked : false; };

  /* Honeypot: éxito aparente, cero envío. No se le enseña al bot qué lo delató. */
  if (val("vf-web2")){ document.getElementById("vf").reset(); volNivel(); return allyMsg(note, t("vf.ok"), true); }

  var nivelEl = document.querySelector('input[name="vf-nivel"]:checked');
  if (!val("vf-nombre")) return allyMal(note, "vf-nombre", "vf.err.nombre");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("vf-email"))) return allyMal(note, "vf-email", "vf.err.email");
  var edadEl = document.querySelector('input[name="vf-edad"]:checked');
  var menor = !!edadEl && edadEl.value === "no";
  if (!menor && !telOk(val("vf-tel"))) return allyMal(note, "vf-tel", "form.err.tel");
  if (!nivelEl) return allyMal(note, document.querySelector('input[name="vf-nivel"]'), "vf.err.nivel");
  if (!edadEl) return allyMal(note, document.querySelector('input[name="vf-edad"]'), "vf.err.edad");
  var acuModo = document.querySelector('input[name="vf-acu-modo"]:checked');
  if (menor){
    if (!val("vf-acu-nombre")) return allyMal(note, "vf-acu-nombre", "vf.err.acu");
    if (!val("vf-acu-contacto")) return allyMal(note, "vf-acu-contacto", "vf.err.acu");
    /* Por ese contacto le llega el enlace para autorizar: tiene que ser un
       correo o un celular, y no el del propio menor. Misma regla que el
       servidor (contactoAcudiente en worker.js). */
    var acuC = val("vf-acu-contacto");
    var acuMail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(acuC);
    if (!acuMail && !telOk(acuC)) return allyMal(note, "vf-acu-contacto", "vf.err.acu.contacto", correoOTel);
    var dig = function(v){ return String(v || "").replace(/[^0-9]/g, "").slice(-10); };
    if ((acuMail && acuC.toLowerCase() === val("vf-email").toLowerCase()) ||
        (!acuMail && dig(val("vf-tel")) && dig(acuC) === dig(val("vf-tel"))))
      return allyMal(note, "vf-acu-contacto", "vf.err.acu.propio");
    if (!acuModo) return allyMal(note, document.querySelector('input[name="vf-acu-modo"]'), "vf.err.acu.modo");
    if (!chk("vf-acu-sabe")) return allyMal(note, "vf-acu-sabe", "vf.err.acu.sabe");
  }
  if (!val("vf-oficio")) return allyMal(note, "vf-oficio", "vf.err.oficio");
  if (!menor){
    var docNum = val("vf-doc-num").replace(/[.\s-]/g, "");
    var docVale = function(v){ v = v.replace(/[.\s-]/g, ""); return val("vf-doc-tipo") === "CC" ? /^[0-9]{5,10}$/.test(v) : /^[A-Za-z0-9]{4,20}$/.test(v); };
    if (!docVale(docNum)) return allyMal(note, "vf-doc-num", "vf.err.doc", docVale);
    if (!val("vf-escol")) return allyMal(note, "vf-escol", "vf.err.escol");
  }
  if (!chk("vf-datos")) return allyMal(note, "vf-datos", "vf.err.datos");

  btn.disabled = true;
  allyMsg(note, t("vf.sending"), true);

  fetch("/api/inscripcion", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      tipo: "voluntario",
      nombre: val("vf-nombre"),
      email: val("vf-email"),
      /* De un menor, hasta que su acudiente autorice, no sale del navegador
         nada que no haga falta para pedirle esa autorizacion (29 sep 2026). */
      telefono: menor ? "" : val("vf-tel"),
      ciudad: menor ? "" : val("vf-ciudad"),
      nivel: nivelEl.value,
      oficio: val("vf-oficio"),
      /* El registro del Decreto 4290: de un menor no sale (29 oct 2026). */
      doc_tipo: menor ? "" : val("vf-doc-tipo"),
      doc_numero: menor ? "" : val("vf-doc-num"),
      escolaridad: menor ? "" : val("vf-escol"),
      disponibilidad: menor ? "" : val("vf-disp"),
      mensaje: menor ? "" : val("vf-msg"),
      captura: chk("vf-captura"),
      mayor_edad: !menor,
      acudiente_nombre: menor ? val("vf-acu-nombre") : "",
      acudiente_contacto: menor ? val("vf-acu-contacto") : "",
      acudiente_modo: menor && acuModo ? acuModo.value : "",
      acudiente_sabe: menor ? chk("vf-acu-sabe") : false,
      /* La brigada manda sobre el evento: es la urgencia de la que viene. */
      origen: VOL_ORIGEN || origenEvento(),
      autoriza_datos: true,
      web2: val("vf-web2"),
      idioma: (typeof lang !== "undefined" && lang === "en") ? "en" : "es"
    })
  }).then(formRespuesta)
    .then(function(){
      document.getElementById("vf").reset(); volNivel(); volEdad();
      /* Se limpia el origen: si la misma persona vuelve a inscribir a alguien
         más desde otra ruta, esa inscripción no debe heredar la brigada. */
      VOL_ORIGEN = null;
      var av = document.getElementById("vf-origen"); if (av) av.style.display = "none";
      btn.disabled = false;
      allyMsg(note, t(menor ? "vf.ok.menor" : "vf.ok"), true);
    })
    .catch(function(err){ btn.disabled = false; formFallo(note, err, VF_ERRS, "vf.err.send"); });
  return false;
}

/* ===== CANAL DE QUEJAS (#quejas, 0046) =====
   Dos formularios con el mismo envío: «qj» (queja, sugerencia, felicitación)
   y «qjc» (la ruta confidencial; la categoría «conducta» la fija el servidor
   por la ruta, no este archivo). Anónimo por defecto: el contacto solo viaja
   si la persona marcó que quiere respuesta y autorizó usarlo. Todo lo que
   vuelve del servidor entra al DOM con textContent, nunca como HTML. */
function qjContacto(p){
  var q = document.getElementById(p + "-quiere"), caja = document.getElementById(p + "-datos");
  if (!q || !caja) return;
  caja.hidden = !q.checked;
  q.setAttribute("aria-expanded", q.checked ? "true" : "false");
  if (q.checked){ var c = document.getElementById(p + "-contacto"); if (c) c.focus(); }
}
function qjEnviar(ev, p){
  ev.preventDefault();
  var conf = p === "qjc";
  var note = document.getElementById(p + "-note"), btn = document.getElementById(p + "-btn");
  var val = function(id){ var e = document.getElementById(id); return e ? e.value.trim() : ""; };
  if (val(p + "-web2")){ document.getElementById(p).reset(); return false; }
  var cat = conf ? "conducta" : "";
  if (!conf){
    var r = document.querySelector('input[name="qj-cat"]:checked');
    if (!r) return allyMal(note, document.querySelector('input[name="qj-cat"]'), "qj.err.cat");
    cat = r.value;
  }
  var msg = val(p + "-msg");
  if (msg.length < 10) return allyMal(note, p + "-msg", "qj.err.msg", function(v){ return v.length >= 10; });
  var quiere = document.getElementById(p + "-quiere").checked;
  var contacto = quiere ? val(p + "-contacto") : "";
  if (quiere){
    if (!correoOTel(contacto)) return allyMal(note, p + "-contacto", "qj.err.contacto", correoOTel);
    if (!document.getElementById(p + "-datos-ok").checked) return allyMal(note, p + "-datos-ok", "qj.err.datos");
  }
  btn.disabled = true;
  allyMsg(note, t("qj.sending"), true);
  fetch("/api/quejas", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ categoria: cat, relacionado: val(p + "-rel"), mensaje: msg, anonima: !quiere,
      nombre: quiere ? val(p + "-nombre") : "", contacto: contacto, autoriza_datos: quiere, idioma: lang })
  }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ return { ok: r.ok, d: d || {} }; }); })
    .then(function(res){
      btn.disabled = false;
      var d = res.d;
      if (!res.ok || !d.ok){
        var k = d.error === "demasiados_envios_hoy" ? "qj.err.espera" : d.error === "mensaje_requerido" ? "qj.err.msg"
          : d.error === "contacto_invalido" ? "qj.err.contacto" : d.error === "autorizacion_requerida" ? "qj.err.datos" : "qj.err";
        return allyMsg(note, t(k), false);
      }
      document.getElementById(p).reset();
      document.getElementById(p + "-datos").hidden = true;
      allyMsg(note, "", true);
      note.style.display = "none";
      document.getElementById(p).hidden = true;
      document.getElementById(p + "-codigo").textContent = d.codigo || "";
      var ok = document.getElementById(p + "-ok");
      ok.hidden = false;
      ok.setAttribute("tabindex", "-1");
      ok.focus();
    })
    .catch(function(){ btn.disabled = false; allyMsg(note, t("qj.err"), false); });
  return false;
}
function qjFecha(f){
  var d = new Date(f + "T12:00:00Z");
  return isNaN(d) ? f : d.toLocaleDateString(lang === "en" ? "en-US" : "es-CO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
function qjConsultar(ev){
  ev.preventDefault();
  var note = document.getElementById("qjq-note"), btn = document.getElementById("qjq-btn");
  var res = document.getElementById("qjq-res");
  var cod = document.getElementById("qjq-codigo").value.toUpperCase().replace(/[\s-]+/g, "");
  if (!/^[2-9A-HJKMNP-Z]{8}$/.test(cod)) return allyMal(note, "qjq-codigo", "qjq.err.codigo");
  btn.disabled = true; res.hidden = true;
  allyMsg(note, t("qjq.buscando"), true);
  fetch("/api/quejas/estado", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ codigo: cod }) })
    .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ return { ok: r.ok, d: d || {} }; }); })
    .then(function(x){
      btn.disabled = false;
      var d = x.d;
      if (!x.ok || !d.ok){
        var k = d.error === "no_encontrado" ? "qjq.err.no" : d.error === "codigo_invalido" ? "qjq.err.codigo"
          : d.error === "demasiadas_consultas" ? "qjq.err.espera" : "qj.err";
        return allyMal(note, "qjq-codigo", k);
      }
      allyMsg(note, "", true); note.style.display = "none";
      document.getElementById("qjq-estado").textContent = t("qjq.est." + (d.estado === "descartada" ? "descartada" : d.estado));
      var fechas = document.getElementById("qjq-fechas");
      fechas.textContent = "";
      [["recibida", d.recibida], ["en_revision", d.en_revision], ["respondida", d.respondida], ["cerrada", d.cerrada]].forEach(function(f){
        if (!f[1]) return;
        var li = document.createElement("li");
        li.textContent = t("qjq.f." + f[0]) + " " + qjFecha(f[1]);
        fechas.appendChild(li);
      });
      var rt = document.getElementById("qjq-resp-t"), rp = document.getElementById("qjq-resp");
      var hay = d.estado === "respondida";
      rt.hidden = !hay; rp.hidden = !hay;
      rp.textContent = hay ? (d.respuesta || t("qjq.sin.resp")) : "";
      res.hidden = false;
    })
    .catch(function(){ btn.disabled = false; allyMsg(note, t("qj.err"), false); });
  return false;
}

function allyMsg(el, msg, ok){
  /* Lo del intento anterior se BORRA siempre: el `aria-invalid` y el mensaje
     junto al campo. Sin esto un campo ya corregido se quedaba marcado, y un
     lector de pantalla seguiría anunciándolo como inválido para siempre. */
  allyLimpia(el);
  el.classList.remove("sr-only");
  el.style.display = ""; el.textContent = msg;
  /* --ok y no --g (auditoría 28 sep 2026): --g no se aclara de noche y el «te
     escribimos pronto» quedaba verde oscuro sobre verde oscuro. --ok vale lo
     mismo de día y se aclara de noche, igual que --err en la otra rama. */
  el.style.color = ok ? "var(--ok)" : "var(--err,#c0392b)";
  return false;
}

/* Los campos de contacto que aceptan las dos cosas. */
function correoOTel(v){ return v.indexOf("@") > -1 ? /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) : telOk(v); }

/* De donde cuelga este mensaje. Los `*-note` viven DENTRO de su <form>, asi que
   el formulario se deduce y no hay que pasarle el id a mano en cada manejador.
   En Regalos el monto de la bolsa va fuera del <form>, y el regalo rápido no es
   un <form>: ahí manda la caja que los contiene. */
function allyForm(el){
  return el && el.closest ? el.closest("#rg-pagar") || el.closest("form, .rg-rapido") : null;
}

function allyLimpia(el){
  var f = allyForm(el);
  if (!f) return;
  f.querySelectorAll(".campo-err").forEach(function(p){ if (p.campo) allyQuita(p); });
  f.querySelectorAll('[aria-invalid="true"]').forEach(function(e){
    e.removeAttribute("aria-invalid");
  });
}

/* EL MENSAJE VA JUNTO AL CAMPO, no al final del formulario (26 dic 2026).
   Medido: en /fundaciones el foco saltaba arriba, a la pregunta que faltaba, y
   el porqué quedaba 2.700 px más abajo, fuera de la pantalla.
   En un campo escrito va debajo de él; en una casilla suelta, debajo de su
   tarjeta y FUERA del <label>, para no cambiarle el nombre; en un grupo de
   opciones, encima de la primera, que es la que recibe el foco. */
function allyPon(c, note, clave){
  var p = document.createElement("p");
  var caja = c.closest(".ally-check"), mods = c.closest(".ally-mods"), campo = c.closest(".field");
  var grupo = mods || (c.type === "radio" ? caja || c : null);
  p.className = "campo-err";
  p.id = "err-" + (c.id || c.name);
  p.setAttribute("data-i18n", clave);   // cambia con el idioma, como el resto
  p.textContent = t(clave);
  p.campo = c; p.nota = note;
  p.cajas = !grupo ? (caja ? [caja] : [])
    : [].slice.call((mods || allyForm(note)).querySelectorAll(mods ? ".ally-check" : 'input[name="' + c.name + '"]'))
        .map(function(e){ return e.closest(".ally-check") || e; });
  if (grupo){ p.classList.add("campo-err-g"); grupo.parentNode.insertBefore(p, grupo); }
  else {
    var tras = caja || c;
    if (!caja && campo) while (tras.parentNode !== campo) tras = tras.parentNode;
    tras.insertAdjacentElement("afterend", p);
  }
  p.cajas.forEach(function(e){ e.classList.add("mal"); });
  c.setAttribute("aria-invalid", "true");
  c.setAttribute("aria-describedby", (p.id + " " + (c.getAttribute("aria-describedby") || "")).trim());
  return p;
}
function allyQuita(p){
  var c = p.campo, d = (c.getAttribute("aria-describedby") || "").split(/\s+/).filter(function(x){ return x && x !== p.id; }).join(" ");
  if (d) c.setAttribute("aria-describedby", d); else c.removeAttribute("aria-describedby");
  c.removeAttribute("aria-invalid");
  p.cajas.forEach(function(e){ e.classList.remove("mal"); });
  if (p.enNota) p.nota.textContent = "";
  p.remove();
}
/* Se quita al corregirlo, no al tocarlo: mientras el correo siga incompleto, la
   explicación se queda. El NIT es opcional: vaciarlo también lo arregla.
   `p.vale` es la regla del campo cuando pide más que estar lleno. Sin ella, si
   ya tenía algo escrito al fallar, aquí no se sabe qué lo arregla: el mensaje
   espera al siguiente envío. */
function allyYaVale(p, c){
  if (c.type === "checkbox" || c.type === "radio") return c.checked;
  var v = c.value.trim();
  if (p.vale) return !!p.vale(v);
  if (c.id === "ff-nit") return !v || nitValido(v);
  if (c.type === "email") return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
  return c.type === "tel" ? telOk(v) : !!v && !p.lleno;
}
["input", "change"].forEach(function(ev){
  document.addEventListener(ev, function(e){
    var c = e.target, f = allyForm(c);
    if (f) f.querySelectorAll(".campo-err").forEach(function(p){
      var suyo = p.campo && (p.campo === c || p.cajas.some(function(x){ return x.contains(c); }));
      if (suyo && allyYaVale(p, c)) allyQuita(p);
    });
  });
});
/* La pregunta, el mensaje y el campo a la vista a la vez: por debajo de la barra
   fija y, en un teléfono, en la mitad que el teclado deja libre. */
function allyALaVista(p){
  var arriba = p.closest(".field") || p.cajas[0] || p, abajo = p;
  if (p.classList.contains("campo-err-g")){
    arriba = p; abajo = p.cajas[0];
    while (arriba.previousElementSibling && arriba.previousElementSibling.matches("legend, .vf-help, .ally-sec")) arriba = arriba.previousElementSibling;
  }
  var nav = document.getElementById("nav");
  var techo = Math.max(0, nav ? nav.getBoundingClientRect().bottom : 0) + 16, alto = window.innerHeight - 16;
  var fondo = window.matchMedia && window.matchMedia("(pointer: coarse)").matches ? alto / 2 : alto;
  var a = arriba.getBoundingClientRect().top, b = abajo.getBoundingClientRect().bottom;
  if (a >= techo && b <= fondo) return;
  window.scrollBy({ top: Math.max(a - techo, b - alto), behavior: "instant" });
}

/* LLEVA AL CAMPO, no solo lo dice.
   Los siete formularios ya decian QUE falta, con mensaje propio por campo, y el
   mensaje se anuncia —los `*-note` llevan aria-live—. Lo que faltaba es lo otro:
   nadie marcaba el campo ni movia el foco. Quien usa teclado o lector oia
   «Cuentanos que puedes aportar» y se quedaba en el boton, al final de un
   formulario largo, teniendo que buscar a mano cual de los diez campos era.
   Es el mismo arreglo que ya se le hizo al formulario de la familia.

   Se limpia el formulario ENTERO antes de marcar: la validacion se detiene en el
   primer fallo, asi que el campo marcado en el intento anterior puede ser otro. */
function allyMal(note, campo, clave, vale){
  /* `campo` es un id o ya un elemento: los grupos de radios y de casillas no
     tienen un id unico al que apuntar, asi que el que llama pasa el primero. */
  var c = typeof campo === "string" ? document.getElementById(campo) : campo;
  /* Sin un campo a la vista, el mensaje se queda en la nota del final. */
  if (!c || !c.getClientRects().length) return allyMsg(note, t(clave), false);
  /* SE ANUNCIA UNA SOLA VEZ: el lector lee el mensaje al llegar al campo, por
     aria-describedby, y la nota en vivo queda vacía. Solo si el foco ya estaba
     ahí —se envió con Enter— no hay llegada que anunciar, y lo dice la nota. */
  var ya = document.activeElement === c;
  allyMsg(note, ya ? t(clave) : "", false);
  var p = allyPon(c, note, clave);
  p.enNota = ya; p.vale = vale; p.lleno = !!String(c.value || "").trim();
  /* Junto al campo ya se lee: la nota es solo para el lector de pantalla. */
  if (ya) note.classList.add("sr-only");
  /* El foco DESPUES del mensaje: al revés, algunos lectores anuncian el campo y
     se pierden el texto que explica por qué. Dentro de un marco (la página de
     regalos en el sitio de la aliada) quien mueve la página es el navegador. */
  c.focus({ preventScroll: window.top === window });
  allyALaVista(p);
  return false;
}

/* ============ Programa de Gratitud: comercios aliados ============ */
var GRATITUD_DATA = null;
function loadGratitud(){
  if (GRATITUD_DATA) return Promise.resolve(GRATITUD_DATA);
  return fetch("/data/gratitud.json")
    .then(function(r){ if(!r.ok) throw 0; return r.json(); })
    .then(function(j){ GRATITUD_DATA = j; return j; })
    .catch(function(){ return null; });
}
function renderGratitudComercios(){
  var grid = document.getElementById("grat-grid");
  var empty = document.getElementById("grat-empty");
  if (!grid) return;
  loadGratitud().then(function(data){
    /* FALLO Y VACIO NO SON LO MISMO, y decirlos con el mismo mensaje es afirmar
       algo falso. `loadGratitud` devuelve null cuando la descarga falla; eso
       caia en la misma rama que «cargo bien y no hay ninguno» y la pagina
       anunciaba «Estamos sumando los primeros comercios aliados» — con Kore
       Makeup Academy ya publicada, con convenio firmado. A un comercio que
       acaba de aliarse, o a quien va a buscarlo, se le estaba diciendo que el
       programa todavia no tiene a nadie.

       Es EXACTAMENTE el fallo que ya se corrigio en el banco publico de casas
       («si la red falla, el catch pintaba "Todavia no hay casos publicos"»).
       Se arreglo alli y esta se quedo suelta: misma familia, mismo remedio. */
    if (!data){
      if (empty) empty.style.display = "none";
      grid.innerHTML = '<p class="mu">' + escapeHtml(t("grat.falla")) + "</p>";
      return;
    }
    // Solo comercios con convenio firmado (status "activa")
    var activos = (data.comercios || []).filter(function(c){ return c.status === "activa"; });
    if (!activos.length){
      grid.innerHTML = "";
      if (empty) empty.style.display = "";
      return;
    }
    if (empty) empty.style.display = "none";
    var cats = (data && data.categorias) || {};
    grid.innerHTML = activos.map(function(c){
      var catLabel = cats[c.categoria] ? (cats[c.categoria][lang] || cats[c.categoria].es) : "";
      var ben = c.beneficio ? (c.beneficio[lang] || c.beneficio.es || "") : "";
      var cond = c.condiciones ? (c.condiciones[lang] || c.condiciones.es || "") : "";
      var redime = c.redime ? (c.redime[lang] || c.redime.es || "") : "";
      var showLogo = c.logo && c.consent && c.consent.logo;
      var head = showLogo
        ? '<img class="grat-logo" src="'+escapeHtml(c.logo)+'" alt="'+escapeHtml(c.name)+'" loading="lazy">'
        : '<div class="grat-logo grat-logo-ph" aria-hidden="true">'+escapeHtml((c.name||"?").charAt(0))+'</div>';
      var link = c.instagram || c.web || "";
      var nameHtml = link
        ? '<a href="'+escapeHtml(link)+'" target="_blank" rel="noopener">'+escapeHtml(c.name)+'</a>'
        : escapeHtml(c.name);
      return '<a class="grat-card grat-card-link" href="#comercio/'+escapeHtml(c.id)+'">'
        + '<div class="grat-card-head">'+head
        + '<div><h3>'+escapeHtml(c.name)+'</h3>'
        + '<span class="grat-cat">'+escapeHtml(catLabel)+(c.ciudad?' · '+escapeHtml(c.ciudad):'')+'</span></div></div>'
        + (ben ? '<p class="grat-benefit">'+escapeHtml(ben)+'</p>' : '')
        + '<dl class="grat-meta">'
        + (c.nivelDesde ? '<div><dt>'+t("grat.card.nivel")+'</dt><dd>'+escapeHtml((lang === "en" && c.nivelDesdeEn) || c.nivelDesde)+'</dd></div>' : '')
        + (redime ? '<div><dt>'+t("grat.card.redime")+'</dt><dd>'+escapeHtml(redime)+'</dd></div>' : '')
        + '</dl>'
        + '<span class="grat-card-more">'+t("grat.card.more")+' &rarr;</span>'
        + '</a>';
    }).join("");
  });
}

/* ============ Ficha de comercio aliado (informativa) ============ */
function renderComercio(cid){
  var el = document.getElementById("comercio-body"); if (!el) return;
  loadGratitud().then(function(data){
    var c = null;
    var comercios = (data && data.comercios) || [];
    for (var i=0;i<comercios.length;i++){ if (comercios[i].id === cid && comercios[i].status === "activa"){ c = comercios[i]; break; } }
    if (!c){ go("gratitud"); return; }
    /* Igual que `renderFicha`: al llegar por enlace directo, applyRouteMeta se
       ejecuta ANTES de que existan los datos y se sale sin tocar nada. */
    applyComercioMeta(c);
    var esc = escapeHtml;
    var cats = (data && data.categorias) || {};
    var pick = function(o){ return o ? (o[lang]||o.es||"") : ""; };
    var catLabel = cats[c.categoria] ? pick(cats[c.categoria]) : "";
    var about = pick(c.about), ben = pick(c.beneficio), cond = pick(c.condiciones), redime = pick(c.redime);
    var showLogo = c.logo && c.consent && c.consent.logo;

    var html = fichaCabecera({
      backHref: "#gratitud", backLabel: t("com.back"),
      logo: showLogo ? esc(c.logo) : "", logoAlt: esc(c.name),
      ceja: esc(t("com.aliado") + (catLabel ? " · " + catLabel : "")),
      nombre: esc(c.name), entradilla: ""
    });
    /* La categoría ya va en la ceja («Comercio aliado · Belleza»): repetirla
       aquí era decir lo mismo dos veces en diez centímetros. */
    html += fichaDatos([
      [t("com.k.ciudad"), esc(c.ciudad || "")],
      [t("com.k.dir"), c.direccion ? esc(c.direccion)
        + ' <a class="ficha-mapa" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.direccion+", Colombia")+'" target="_blank" rel="noopener">'+t("com.maps")+' &#8599;</a>' : ""]
    ]);

    var main = "";
    if (about) main += '<p class="ficha-about">'+esc(about)+'</p>';
    /* Galería (solo con consentimiento explícito de fotos) */
    var gal = (c.consent && c.consent.photos && c.gallery && c.gallery.length) ? c.gallery : null;
    if (gal){
      main += '<h2 class="ficha-sec">'+t("com.gal.t")+'</h2><div class="gal-strip" role="list">';
      for (var gi=0; gi<gal.length; gi++){
        var ph = gal[gi], alt = pick(ph.alt);
        main += '<button type="button" class="gal-item" role="listitem" aria-label="'+t("ficha.gal.open")+'" data-act="openComercioLb(\''+esc(c.id)+'\','+gi+')">'
              + '<img src="'+esc(ph.src)+'" alt="'+esc(alt)+'" loading="lazy"></button>';
      }
      main += '</div>';
    }
    var enlaces = fichaEnlaces([
      c.web ? '<a href="'+esc(c.web)+'" target="_blank" rel="noopener">'+t("ficha.web")+' &#8599;</a>' : '',
      c.instagram ? '<a href="'+esc(c.instagram)+'" target="_blank" rel="noopener">Instagram &#8599;</a>' : ''
    ]);
    /* Los enlaces solos no justifican una columna: sin texto ni galería, van
       debajo del cupón y el cuerpo queda en una sola columna. */
    if (main) main += enlaces;

    /* LA PIEZA FIRMA: el cupón. Un vale con su troquel —dos muescas y una
       línea punteada—, no una tarjeta con barra de acento. */
    var lat = '<div class="benefit-coupon"><div class="bc-main">'
      + '<span class="bc-eyebrow">'+t("com.benefit.t")+'</span>'
      + (ben ? '<p class="bc-benefit">'+esc(ben)+'</p>' : '')
      + (c.nivelDesde ? '<span class="bc-level">'+t("grat.card.nivel")+' · '+esc((lang === "en" && c.nivelDesdeEn) || c.nivelDesde)+'</span>' : '')
      + '</div>';
    if (redime || cond){
      lat += '<div class="bc-perf" aria-hidden="true"></div><dl class="bc-terms">'
        + (redime ? '<div><dt>'+t("grat.card.redime")+'</dt><dd>'+esc(redime)+'</dd></div>' : '')
        + (cond ? '<div><dt>'+t("grat.card.cond")+'</dt><dd>'+esc(cond)+'</dd></div>' : '')
        + '</dl>';
    }
    lat += '</div>'
      + '<div class="ficha-apoyo ficha-apoyo-plano">'
      + '<p class="ficha-apoyo-nota">'+t("com.cta.p")+'</p>'
      + '<a class="ficha-cta-btn" href="/membresias">'+t("com.cta.btn")+'</a></div>'
      + (main ? '' : enlaces);

    /* CTA: hacerse miembro (NO donar; la empresa ofrece, el miembro disfruta) */
    html += fichaCuerpo(main, lat, "es-comercio");
    el.innerHTML = html;
  });
}
/* LA FICHA DE UNA EMPRESA ALIADA (type:company en partners.json).
   ==========================================================================
   Hasta el 26 sep 2026 la tarjeta de una empresa llevaba directo a su sitio
   web, y si no tenía web no llevaba a ninguna parte. Usa la misma estructura de
   registro que las fichas de fundación y de comercio (ver `fichaDatos`).

   Lo propio de una empresa es la RECIPROCIDAD: qué aporta y qué recibe. Va en
   el cuerpo como dos columnas. La lateral invita a otras empresas a sumarse.

   Campos: los de siempre (name, logo+consent.logo, sector, modalidad[], aporta,
   recibe, url) y, opcionales, ciudad, instagram, profile.tagline,
   profile.about y gallery[] con consent.photos. Todo es opcional salvo el
   nombre: una empresa con solo nombre y modalidad se ve completa. */
function renderEmpresa(eid){
  var el = document.getElementById("empresa-body"); if (!el) return;
  loadPartners().then(function(list){
    var p = null;
    for (var i=0;i<list.length;i++){ if (list[i].id === eid && list[i].type === "company"){ p = list[i]; break; } }
    if (!p){ go("empresas"); return; }
    applyEmpresaMeta(p);
    var esc = escapeHtml;
    var pick = function(o){ return o ? esc(o[lang]||o.es||"") : ""; };
    var pr = p.profile || {};
    var sector = pick(p.sector), aporta = pick(p.aporta), recibe = pick(p.recibe),
        about = pick(pr.about), tagline = pick(pr.tagline);
    var mods = (Array.isArray(p.modalidad) ? p.modalidad : []).map(function(m){ return esc(t("emp.mod."+m)); });

    var html = fichaCabecera({
      backHref: "#empresas", backLabel: t("emp.back"),
      logo: (p.logo && canShowLogo(p)) ? esc(p.logo) : "", logoAlt: esc(p.name),
      ceja: esc(t("emp.tipo")), nombre: esc(p.name), entradilla: tagline
    });
    html += fichaDatos([
      [t("emp.k.sector"), sector],
      [t("emp.k.mod"), mods.join(" · ")],
      [t("com.k.ciudad"), esc(p.ciudad || "")]
    ]);

    var main = "";
    if (about) main += '<p class="ficha-about">'+about+'</p>';
    main += fichaBloques(t("emp.alianza.t"), [
      aporta ? '<div class="fprog"><h3>'+esc(t("emp.card.aporta"))+'</h3><p>'+aporta+'</p></div>' : '',
      recibe ? '<div class="fprog"><h3>'+esc(t("emp.card.recibe"))+'</h3><p>'+recibe+'</p></div>' : ''
    ].filter(Boolean));
    var gal = (p.consent && p.consent.photos === true && p.gallery && p.gallery.length) ? p.gallery : null;
    if (gal){
      main += '<h2 class="ficha-sec">'+t("ficha.gal.t")+'</h2><div class="gal-strip" role="list">';
      for (var gi=0; gi<gal.length; gi++){
        var ph = gal[gi], alt = (ph.alt && (ph.alt[lang]||ph.alt.es)) || "";
        main += '<button type="button" class="gal-item" role="listitem" aria-label="'+t("ficha.gal.open")+'" data-act="openLightbox(\''+esc(p.id)+'\','+gi+')">'
              + '<img src="'+esc(ph.src)+'"'
              + (function(){ var ss = fotoSrcset(ph.src); return ss ? ' srcset="'+esc(ss)+'" sizes="(max-width:416px) 72vw, 300px"' : ''; })()
              + ' alt="'+esc(alt)+'" loading="lazy"></button>';
      }
      main += '</div>';
    }
    var enlaces = fichaEnlaces([
      p.url ? '<a href="'+esc(p.url)+'" target="_blank" rel="noopener">'+t("ficha.web")+' &#8599;</a>' : '',
      p.instagram ? '<a href="'+esc(p.instagram)+'" target="_blank" rel="noopener">Instagram &#8599;</a>' : '',
      '<button type="button" id="ficha-share" class="ficha-share" data-act="shareFicha(\''+esc(p.id)+'\',\'empresa\')">'+t("ficha.share")+'</button>'
    ]);
    if (main) main += enlaces;

    var lat = '<div class="ficha-apoyo">'
      + '<span class="ey">'+t("empf.cta.ey")+'</span>'
      + '<h2>'+t("empf.cta.t")+'</h2>'
      + '<p class="ficha-apoyo-nota">'+t("empf.cta.p")+'</p>'
      + '<a class="ficha-cta-btn" href="/empresas">'+t("empf.cta.btn")+'</a></div>'
      + (main ? '' : enlaces);

    html += fichaCuerpo(main, lat, "");
    el.innerHTML = html;
  });
}
/* Lightbox de galería de comercio (reutiliza el LB nativo de fundaciones) */
function openComercioLb(cid, ix){
  loadGratitud().then(function(data){
    var comercios = (data && data.comercios) || [];
    var c = null;
    for (var i=0;i<comercios.length;i++){ if (comercios[i].id === cid){ c = comercios[i]; break; } }
    if (!c || !c.gallery || !c.gallery.length) return;
    LB.list = c.gallery; LB.ix = ix || 0;
    var d = ensureLightbox();
    paintLightbox();
    if (!d.open) d.showModal();
  });
}

/* Ir a Gratitud y desplazarse a la sección de comercios aliados */
function goComercios(){
  go("gratitud");
  setTimeout(function(){
    var sec = document.getElementById("grat-comercios-sec");
    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 120);
  return false;
}

/* ═══ EL ARRANQUE, Y POR QUÉ VA AL FINAL ═══════════════════════════════════
   Estaba en la línea 4861, con 1.209 líneas de declaraciones POR DEBAJO. Eso
   solo funcionaba por accidente: el `<script>` iba al final del body, así que
   `readyState` valía "loading", se registraba el listener y `init()` corría en
   `DOMContentLoaded` — cuando el archivo entero ya se había evaluado.

   En cuanto el script se carga de cualquier otra forma —`defer`, `async`, un
   bundler, un navegador que sirve el archivo de caché— `readyState` ya no es
   "loading", la rama `else` corre `init()` EN EL ACTO, y ahí abajo `var JOURNEY`
   está izada pero todavía sin asignar. Medido el 16 sep 2026 al mover el script
   a `<head>` con `defer`:

     TypeError: Cannot read properties of undefined (reading 'indexOf')
       at renderJourney  (JOURNEY.indexOf(id))
       at go
       at init

   La página se quedaba con el idioma sin aplicar y el tema sin repintar, sin que
   nada más fallara a la vista. Puesto aquí abajo, las dos formas de carga se
   comportan igual, que es lo que se esperaba desde el principio. */
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
