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
var PRY = { datos: null, pidiendo: null, cifras: {}, fuentesPedidas: false, cargados: {}, ver: "" };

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

/* `?ver=<id>`: el enlace de otra página baja hasta la tarjeta que promete. Las
   cifras en vivo llegan después y mueven las tarjetas: se vuelve a bajar con
   cada una, hasta que la persona toca algo o pasan cuatro segundos. */
function pryVer(){
  if (PRY.ver) bajaA([].filter.call(document.querySelectorAll("#page-proyectos [data-pry-id]"), function(a){ return a.getAttribute("data-pry-id") === PRY.ver; })[0]);
}
(function(){
  PRY.ver = verPedido();
  if (!PRY.ver) return;
  var ya = function(){ PRY.ver = ""; };
  ["pointerdown", "wheel", "touchstart", "keydown"].forEach(function(ev){ window.addEventListener(ev, ya, { once: true, passive: true }); });
  setTimeout(ya, 4000);
})();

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
  /* La META de una campaña (80 niños al mar) no es evidencia: su texto lo dice. */
  if (!a && p.meta && p.meta.cifra) return [p.meta.cifra, pryTxt(p.meta.texto)];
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

/* LA FOTO DE LA TARJETA. Solo fotos del registro de consentimientos (el gate
   lo exige), arriba de la tarjeta y NUNCA con texto encima: varias son de
   niñas y niños. La versión de celular pesa la tercera parte. */
function pryFoto(p){
  var f = p.imagen;
  if (!f || !/^\/img\//.test(f.src || "")) return "";
  var movil = /^\/img\//.test(f.movil || "") ? '<source media="(max-width:640px)" type="image/webp" srcset="' + escapeHtml(f.movil) + '">' : "";
  return '<figure class="pry-foto"><picture>' + movil +
    '<img src="' + escapeHtml(f.src) + '" alt="' + escapeHtml(pryTxt(f.alt)) + '" loading="lazy" decoding="async"></picture></figure>';
}

/* VIDEO Y COLECTA DE LA CAMPAÑA (Sonrisas al Mar 2, pedido de Sebas el 1 dic).
   «Clic para cargar»: hasta que la persona toca, no se descarga nada de
   Instagram ni de Vaki —ni sus scripts ni sus cookies—. La URL la arma este
   código desde un id validado; el JSON nunca trae una URL que se incruste tal
   cual. La CSP solo deja enmarcar esos dos orígenes (frame-src en _headers). */
var PRY_MEDIOS = {
  instagram: { re: /^[A-Za-z0-9_-]{5,20}$/, url: function(id){ return "https://www.instagram.com/reel/" + id + "/embed/"; },
               sandbox: "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox", clase: "pry-if-ig" },
  vaki:      { re: /^[A-Za-z0-9]{10,40}$/, url: function(id){ return "https://vaki.co/iframe/" + id; },
               sandbox: "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms", clase: "pry-if-vaki" }
};
function pryMarco(m, p){
  var M = PRY_MEDIOS[m.tipo];
  return '<iframe class="pry-if ' + M.clase + '" src="' + escapeHtml(M.url(m.id)) + '" title="' +
    escapeHtml(t("pry.m." + m.tipo + ".titulo").replace("{p}", pryTxt(p.nombre))) + '" loading="lazy" sandbox="' + M.sandbox +
    '" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen"></iframe>';
}
function pryMedios(p){
  var L = (p.medios || []).filter(function(m){ return m && PRY_MEDIOS[m.tipo] && PRY_MEDIOS[m.tipo].re.test(m.id || ""); });
  if (!L.length) return "";
  return '<div class="pry-medios">' + L.map(function(m){
    var clave = m.tipo + ":" + m.id;
    var dentro = PRY.cargados[clave] ? pryMarco(m, p) :
      '<button type="button" class="pry-medio-b" data-pry-cargar="' + escapeHtml(clave) + '" data-pry-de="' + escapeHtml(p.id) + '">' +
        '<span class="pry-medio-ic" aria-hidden="true">' + (m.tipo === "instagram"
          ? '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>'
          : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.4-9.3-9A5.4 5.4 0 0 1 12 6.6 5.4 5.4 0 0 1 21.3 12c-2.3 4.6-9.3 9-9.3 9z"/></svg>') +
        '</span><span class="pry-medio-t">' + escapeHtml(t("pry.m." + m.tipo + ".t")) + '</span>' +
        '<span class="pry-medio-n">' + escapeHtml(t("pry.m." + m.tipo + ".n")) + "</span></button>";
    return '<div class="pry-medio pry-medio-' + m.tipo + '" data-pry-medio="' + escapeHtml(clave) + '">' + dentro + "</div>";
  }).join("") + "</div>";
}

/* La aliada se enlaza la primera vez que se nombra, como en el resto del sitio. */
var PRY_PP = '<a class="cinf-enlace enl-44" href="https://www.positivepotential.org/" target="_blank" rel="noopener">Positive Potential</a>';

function pryTarjeta(p){
  var est = pryEstado(p);
  var cifra = pryCifra(p);
  var cuando = pryCuando(p, est);
  var medios = est === "cerrada" ? "" : pryMedios(p);
  var dest = p.calculadora && p.calculadora.destino && est === "activa" ? String(p.calculadora.destino) : "";
  var accion = est === "cerrada" ? "" :
    dest ? '<button type="button" class="btn btn-g" data-pry-donar="' + escapeHtml(dest) + '">' + escapeHtml(pryTxt(p.ayudar) || t("pry.aportar")) + "</button>" :
    (p.ayudar && p.ayudar_href ? pryEnlace(p.ayudar_href, pryTxt(p.ayudar), "btn btn-g") : "");
  return '<article class="pry-p pry-' + est + (medios ? " pry-destacada" : "") + '" data-pry-id="' + escapeHtml(p.id) + '">' +
    pryFoto(p) +
    '<div class="pry-cuerpo">' +
    '<p class="pry-cab"><span class="pry-est">' + escapeHtml(t("pry.est." + est)) + "</span>" +
      (cuando ? '<span class="pry-cuando">' + escapeHtml(cuando) + "</span>" : "") + "</p>" +
    '<h3 class="pry-t">' + escapeHtml(pryTxt(p.nombre)) + "</h3>" +
    (cifra ? '<p class="pry-cifra"><strong>' + escapeHtml(cifra[0]) + "</strong><span>" + escapeHtml(cifra[1]) + "</span></p>" : "") +
    '<p class="pry-r">' + escapeHtml(pryTxt(p.resumen)).replace("Positive Potential", PRY_PP) + "</p>" +
    '<p class="pry-acc">' + accion + (p.pagina ? pryEnlace(p.pagina, t("pry.ver") + " →", "card-link") : "") + "</p>" +
    "</div>" + medios + "</article>";
}

/* Un solo oyente para toda la página: cargar un video o la colecta, o abrir la
   calculadora con el destino de la campaña ya elegido. */
function pryClic(ev){
  var b = ev.target.closest && ev.target.closest("[data-pry-cargar],[data-pry-donar]");
  if (!b) return;
  if (b.hasAttribute("data-pry-donar")) {
    /* `donarA` sabe si la calculadora está en este documento o si hay que ir. */
    donarA(b.getAttribute("data-pry-donar"));
    return;
  }
  var clave = b.getAttribute("data-pry-cargar"), de = b.getAttribute("data-pry-de");
  var p = (PRY.datos || []).filter(function(x){ return x.id === de; })[0];
  var m = p && (p.medios || []).filter(function(x){ return x.tipo + ":" + x.id === clave; })[0];
  if (!m || !PRY_MEDIOS[m.tipo] || !PRY_MEDIOS[m.tipo].re.test(m.id)) return;
  PRY.cargados[clave] = true;
  var caja = b.parentNode;
  caja.innerHTML = pryMarco(m, p);
  var f = caja.querySelector("iframe"); if (f) f.focus();
}
(function(){ var pg = document.getElementById("page-proyectos"); if (pg) pg.addEventListener("click", pryClic); })();

function pryPinta(){
  if (!PRY.datos) return;
  var grupos = { activa: [], permanente: [], cerrada: [] };
  PRY.datos.forEach(function(p){ var e = pryEstado(p); if (grupos[e]) grupos[e].push(p); });
  /* En curso, la campaña destacada (con video o colecta) va primero: ocupa la
     fila entera y, detrás, las demás llenan la grilla sin dejar un hueco. */
  grupos.activa.sort(function(a, b){ return (b.medios && b.medios.length ? 1 : 0) - (a.medios && a.medios.length ? 1 : 0); });
  /* Lo cerrado, de lo más reciente a lo más viejo. */
  grupos.cerrada.sort(function(a, b){ return String(b.hasta || "").localeCompare(String(a.hasta || "")); });
  /* Cada cifra que llega repinta. Dos cuidados (revisión del 3 dic 2026):
     - si el HTML no cambió, no se toca el DOM: estas listas son aria-live y el
       lector de pantalla repetía la página entera con cada llegada;
     - si ya hay un video o una colecta abiertos y las tarjetas son las mismas,
       solo se rehace el texto de cada una: rehacer el <iframe> lo recargaba. */
  var pinta = function(id, lista, vacio){
    var el = pryEl(id);
    if (!el) return;
    var html = lista.length ? lista.map(pryTarjeta).join("") : (vacio || "");
    if (el._pryHtml === html) return;
    var viejas = [].slice.call(el.children).filter(function(a){ return a.hasAttribute("data-pry-id"); });
    var mismas = viejas.length && viejas.map(function(a){ return a.getAttribute("data-pry-id"); }).join("|") === lista.map(function(p){ return p.id; }).join("|");
    if (mismas && el.querySelector("iframe")) {
      var tmp = document.createElement("div"); tmp.innerHTML = html;
      viejas.forEach(function(a, i){
        var n = tmp.children[i], cv = a.querySelector(".pry-cuerpo"), cn = n && n.querySelector(".pry-cuerpo");
        if (cv && cn) cv.innerHTML = cn.innerHTML;
      });
    } else el.innerHTML = html;
    el._pryHtml = html;
  };
  /* Sin campaña abierta, «En curso» dice qué se puede apoyar hoy. */
  pinta("pry-curso", grupos.activa, '<div class="pry-vacio"><p>' + escapeHtml(t("pry.vacio.curso")) + '</p><p class="pry-acc">' +
    pryEnlace("/donar", t("pry.vacio.a1"), "btn btn-g") + "</p></div>");
  pinta("pry-perm", grupos.permanente);
  pinta("pry-cerr", grupos.cerrada);
  /* Una sección sin tarjetas no se muestra (salvo «En curso»). */
  var sp = pryEl("pry-sec-perm"); if (sp) sp.hidden = !grupos.permanente.length;
  var sc = pryEl("pry-sec-cerr"); if (sc) sc.hidden = !grupos.cerrada.length;
  /* Sin campaña abierta, lo que ya se hizo va primero: es lo más reciente. */
  if (sp && sc) sp.parentNode.insertBefore(sc, grupos.activa.length ? sp.nextSibling : sp);
  pryVer();
}

