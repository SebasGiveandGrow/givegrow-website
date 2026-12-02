/* ---------- #proyectos: Nuestros proyectos (1 dic 2026) ----------
   Llega bajo demanda al entrar a la ruta (MODULOS_RUTA). Todo sale de
   data/proyectos.json: los proyectos PROPIOS de Give&Grow. Los de las
   fundaciones aliadas no van aquí: viven en partners.json y su crédito es suyo.

   EVIDENCIA, NO PROMESAS. La cifra de cada tarjeta sale EN VIVO de la API
   pública que ya alimenta la página de ese proyecto (regalos, casas,
   apadrinamiento, la red), o es un dato fijo ya publicado y verificado en el
   sitio (el inventario de carga de la brigada). Si la fuente no responde, la
   tarjeta va sin número: nunca uno a ojo ni un cero que nadie contó.

   UNA CAMPAÑA SE CIERRA SOLA: si su `hasta` ya pasó (día colombiano), se pinta
   en «Lo que ya cerramos» aunque el JSON todavía diga `activa`. Así nadie
   tiene que desplegar el día del cierre. */
var PRY = { datos: null, pidiendo: null, cifras: {}, fuentesPedidas: false };

function pryEl(id){ return document.getElementById(id); }
function pryTxt(o){ return o ? (o[lang] || o.es || "") : ""; }
function pryNum(n){ return Math.round(Number(n) || 0).toLocaleString(lang === "en" ? "en-US" : "es-CO"); }

/* Hoy en Colombia (UTC−5, sin horario de verano), AAAA-MM-DD. */
function pryHoy(){ return new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10); }
function pryFecha(f, conAnio){
  var d = new Date(f + "T12:00:00Z");
  if (isNaN(d)) return f;
  var o = { day: "numeric", month: "long", timeZone: "UTC" };
  if (conAnio) o.year = "numeric";
  return d.toLocaleDateString(lang === "en" ? "en-US" : "es-CO", o);
}

/* El estado que se PINTA: una campaña activa con la fecha vencida ya cerró. */
function pryEstado(p){
  if (p.estado === "activa" && p.hasta && pryHoy() > p.hasta) return "cerrada";
  return p.estado;
}
function pryVisible(p){ return p.publicado !== false && p.estado !== "borrador"; }

function pryEntrar(){
  if (PRY.datos) { pryPinta(); return; }
  if (PRY.pidiendo) return;
  PRY.pidiendo = fetch("/data/proyectos.json").then(function(r){ if (!r.ok) throw 0; return r.json(); })
    .then(function(d){
      PRY.datos = ((d && d.proyectos) || []).filter(pryVisible);
      PRY.pidiendo = null;
      pryPinta();
      pryFuentes();
    })
    .catch(function(){
      PRY.pidiendo = null;
      var l = pryEl("pry-curso");
      if (l) l.innerHTML = '<p class="mu">' + escapeHtml(t("pry.error")) + "</p>";
    });
}

/* Las cifras en vivo: una petición por fuente, solo las que algún proyecto
   visible usa, y cada una repinta su tarjeta al llegar. */
function pryFuentes(){
  if (PRY.fuentesPedidas) return;
  PRY.fuentesPedidas = true;
  var usadas = {};
  PRY.datos.forEach(function(p){ if (p.avance && p.avance.fuente) usadas[p.avance.fuente] = true; });
  var listo = function(f, v){ if (v) { PRY.cifras[f] = v; pryPinta(); } };
  var json = function(u){ return fetch(u).then(function(r){ if (!r.ok) throw 0; return r.json(); }); };

  if (usadas.regalos) json("/api/regalos?resumen=1").then(function(d){
    var Z = (d && d.zonas) || [];
    if (!Z.length) return;
    var meta = 0, fin = 0;
    Z.forEach(function(z){ meta += Number(z.meta) || 0; fin += Number(z.financiados) || 0; });
    listo("regalos", meta ? { n: fin, meta: meta, quedan: d.campana ? d.campana.quedan_dias : null } : null);
  }).catch(function(){});

  if (usadas.casas) json("/api/casos/publicos?desde=0").then(function(d){
    /* La forma de la respuesta es la prueba de que se consultó de verdad. */
    if (d && !d.error && d.totales && typeof d.totales.revisados === "number") listo("casas", { n: d.totales.revisados });
  }).catch(function(){});

  if (usadas.apadrinamiento) json("/api/apadrinamiento").then(function(d){
    if (d && Array.isArray(d.unidades)) listo("apadrinamiento", { n: d.unidades.length });
  }).catch(function(){});

  if (usadas.red) loadPartners().then(function(P){
    /* Con el respaldo embebido (partners.json no cargó) no se cuenta nada:
       ese respaldo puede estar viejo. */
    if (!P || P === PARTNERS_FALLBACK) return;
    listo("red", { n: P.filter(function(p){ return p.type === "foundation"; }).length });
  }).catch(function(){});
}

/* La cifra de una tarjeta: [número grande, lo que significa] o null. */
function pryCifra(p){
  var a = p.avance;
  if (!a) return null;
  if (a.cifra) return [lang === "en" && a.cifra_en ? a.cifra_en : a.cifra, pryTxt(a.texto)];
  var c = PRY.cifras[a.fuente];
  /* Un cero no encabeza una tarjeta: un programa que apenas abre no se anuncia
     con «0». La campaña de regalos sí lo muestra: ahí el cero es el punto de partida. */
  if (!c || (!c.n && a.fuente !== "regalos")) return null;
  if (a.fuente === "regalos") return [pryNum(c.n), t("pry.av.regalos").replace("{m}", pryNum(c.meta))];
  if (a.fuente === "casas") return [pryNum(c.n), t("pry.av.casas")];
  if (a.fuente === "apadrinamiento") return [pryNum(c.n), t(c.n === 1 ? "pry.av.apu1" : "pry.av.apun")];
  if (a.fuente === "red") return [pryNum(c.n), t(c.n === 1 ? "pry.av.red1" : "pry.av.redn")];
  return null;
}

/* La línea de tiempo de la tarjeta, según su estado. */
function pryCuando(p, est){
  if (est === "cerrada") {
    if (p.desde && p.hasta) {
      /* Mismo mes: «del 24 al 27 de agosto de 2026» / «August 24 to 27, 2026». */
      if (p.desde.slice(0, 7) === p.hasta.slice(0, 7)) {
        var d1 = String(Number(p.desde.slice(8, 10)));
        if (lang === "en") return pryFecha(p.desde) + " " + t("pry.a") + " " + Number(p.hasta.slice(8, 10)) + ", " + p.hasta.slice(0, 4);
        return t("pry.cerro").replace("{a}", d1).replace("{b}", pryFecha(p.hasta, true));
      }
      return t("pry.cerro").replace("{a}", pryFecha(p.desde)).replace("{b}", pryFecha(p.hasta, true));
    }
    return p.hasta ? pryFecha(p.hasta, true) : "";
  }
  if (est === "activa" && p.hasta) {
    var q = Math.round((Date.parse(p.hasta + "T00:00:00Z") - Date.parse(pryHoy() + "T00:00:00Z")) / 864e5);
    var falta = q === 0 ? t("pry.hoy") : q === 1 ? t("pry.queda1") : t("pry.quedan").replace("{n}", q);
    return t("pry.hasta").replace("{f}", pryFecha(p.hasta)) + " · " + falta;
  }
  return "";
}

/* Los enlaces del sitio van tal cual; los externos (miramicasa.org) abren aparte. */
function pryEnlace(href, texto, clase){
  var h = String(href || "");
  if (!/^(\/[^/]|https:\/\/)/.test(h)) return "";
  var fuera = /^https:\/\//.test(h);
  return '<a class="' + clase + '" href="' + escapeHtml(h) + '"' + (fuera ? ' target="_blank" rel="noopener"' : "") + ">" + escapeHtml(texto) + "</a>";
}

function pryTarjeta(p){
  var est = pryEstado(p);
  var cifra = pryCifra(p);
  var cuando = pryCuando(p, est);
  return '<article class="pry-p pry-' + est + '">' +
    '<p class="pry-cab"><span class="pry-est">' + escapeHtml(t("pry.est." + est)) + "</span>" +
      (cuando ? '<span class="pry-cuando">' + escapeHtml(cuando) + "</span>" : "") + "</p>" +
    '<h3 class="pry-t">' + escapeHtml(pryTxt(p.nombre)) + "</h3>" +
    (cifra ? '<p class="pry-cifra"><strong>' + escapeHtml(cifra[0]) + "</strong><span>" + escapeHtml(cifra[1]) + "</span></p>" : "") +
    '<p class="pry-r">' + escapeHtml(pryTxt(p.resumen)) + "</p>" +
    '<p class="pry-acc">' +
      (est === "cerrada" ? "" : (p.ayudar && p.ayudar_href ? pryEnlace(p.ayudar_href, pryTxt(p.ayudar), "btn btn-g pry-btn") : "")) +
      pryEnlace(p.pagina, t("pry.ver") + " →", "card-link") +
    "</p></article>";
}

function pryPinta(){
  if (!PRY.datos) return;
  var grupos = { activa: [], permanente: [], cerrada: [] };
  PRY.datos.forEach(function(p){ var e = pryEstado(p); if (grupos[e]) grupos[e].push(p); });
  /* Lo cerrado, de lo más reciente a lo más viejo. */
  grupos.cerrada.sort(function(a, b){ return String(b.hasta || "").localeCompare(String(a.hasta || "")); });
  var pinta = function(id, lista, vacio){
    var el = pryEl(id);
    if (!el) return;
    el.innerHTML = lista.length ? lista.map(pryTarjeta).join("") : (vacio ? '<p class="mu">' + escapeHtml(t(vacio)) + "</p>" : "");
  };
  pinta("pry-curso", grupos.activa, "pry.vacio.curso");
  pinta("pry-perm", grupos.permanente);
  pinta("pry-cerr", grupos.cerrada);
  /* Una sección sin tarjetas no se muestra (salvo «En curso», que dice que no hay). */
  var sp = pryEl("pry-sec-perm"); if (sp) sp.hidden = !grupos.permanente.length;
  var sc = pryEl("pry-sec-cerr"); if (sc) sc.hidden = !grupos.cerrada.length;
}

