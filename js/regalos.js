/* ---------- #regalos: la lista de deseos de diciembre (migración 0048) ----------
   Llega bajo demanda al entrar a la ruta (MODULOS_RUTA). Todo lo que pinta sale
   de /api/regalos, que elige columna por columna lo que es público: nombre de
   pila, edad, zona, el regalo y su valor. Aun así, cada dato pasa por
   escapeHtml antes de tocar el DOM.

   La lista de quien escoge vive en sessionStorage: sobrevive a recargar la
   página, no a cerrar la pestaña, y no sale del navegador hasta que se paga.
   Que un regalo siga libre lo decide el servidor al apartarlo, no esta lista. */
var RG = {
  datos: null, pidiendo: null, paginas: 1, via: "cop", enviando: false,
  f: { zona: "", tipo: "", edad: "", genero: "", disp: "1" },
  lista: []
};
/* TRES FILAS Y «VER MÁS» (27 nov 2026, pedido de Sebas). Antes se mostraban 24
   tarjetas de una vez; ahora caben exactamente tres filas, sean cuantas sean
   las columnas en esa pantalla, y cada «Ver más» suma tres filas. Las columnas
   se leen de la grilla ya pintada (auto-fill), no se adivinan. */
var RG_FILAS = 3;
function rgColumnas(){
  var g = rgEl("rg-grid");
  var v = g ? getComputedStyle(g).gridTemplateColumns : "none";
  var n = v && v !== "none" ? v.split(" ").filter(Boolean).length : 0;
  return n > 0 ? n : 4;
}
function rgVer(){ return rgColumnas() * RG_FILAS * RG.paginas; }
/* El moño del regalo envuelto (las tarjetas sin foto). */
var RG_MONO = '<span class="rg-mono" aria-hidden="true"><svg viewBox="0 0 48 30">' +
  '<path class="rg-cola" d="M20 15l-7 12M28 15l7 12"/>' +
  '<path class="rg-lazo" d="M24 14C18 2 5 1 5 8.5c0 6.5 11 7.5 19 5.5zM24 14c6-12 19-13 19-5.5 0 6.5-11 7.5-19 5.5z"/>' +
  '<circle class="rg-lazo" cx="24" cy="14" r="3.6"/></svg></span>';
/* Ícono de regalo, line-art como todos los del sitio (DESIGN_SYSTEM.md, regla 2). */
var RG_ICONO = '<svg class="rg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5v8h14v-8M12 8.5v12M12 8.5c-1.6-3.6-5.5-4-5.5-1.6 0 1.6 3.2 1.6 5.5 1.6zM12 8.5c1.6-3.6 5.5-4 5.5-1.6 0 1.6-3.2 1.6-5.5 1.6z"/></svg>';
var RG_EDADES = { "0-5": [0, 5], "6-9": [6, 9], "10-13": [10, 13], "14-17": [14, 17] };
try { RG.lista = JSON.parse(sessionStorage.getItem("gg_rg_lista") || "[]") || []; } catch (e) { RG.lista = []; }

/* INCRUSTADA EN EL SITIO DE LA ALIADA (12 nov 2026). Con ?incrustado=1 y dentro
   de un marco, la página se queda solo con la campaña (sin menú, pie ni
   botones flotantes), le cuenta su altura al sitio que la muestra para que el
   marco crezca con ella, y el pago en pesos se abre en una pestaña nueva: la
   pasarela no funciona dentro de un marco. La lista de sitios es la misma
   REGALOS_MARCOS de worker.js, que es la que de verdad decide quién la muestra. */
var RG_MARCOS = ["https://www.positivepotential.org", "https://positivepotential.org"];
RG.incrustado = (function(){
  try { return window.top !== window.self && new URLSearchParams(location.search).get("incrustado") === "1"; }
  catch (e) { return true; }
})();
if (RG.incrustado) {
  document.documentElement.classList.add("rg-incrustado");
  (function(){
    var padre = "";
    try { padre = new URL(document.referrer).origin; } catch (e) {}
    if (RG_MARCOS.indexOf(padre) >= 0) RG.padre = padre;
    if (RG_MARCOS.indexOf(padre) < 0 || !window.ResizeObserver) return;
    var ultimo = 0;
    new ResizeObserver(function(){
      var alto = document.getElementById("page-regalos").getBoundingClientRect().height + 40;
      if (Math.abs(alto - ultimo) < 4) return;
      ultimo = alto;
      window.parent.postMessage({ gg: "regalos-alto", alto: Math.ceil(alto) }, padre);
    }).observe(document.getElementById("page-regalos"));
  })();
}

function rgGuardaLista(){
  try { sessionStorage.setItem("gg_rg_lista", JSON.stringify(RG.lista)); } catch (e) {}
}
function rgEsc(s){ return escapeHtml(s == null ? "" : String(s)); }
function rgCOP(n){ return fmtCOP(Number(n || 0)); }
function rgUSD(n){ return "US$" + Number(n || 0).toLocaleString("en-US"); }
/* La moneda que ve el donante: dólares con la aliada o con PayPal (0070). */
/* EUROS (27 nov 2026): la página en francés cobra en euros con PayPal. La
   aliada sigue en dólares; el banco y Wompi, en pesos. */
function rgEUR(n){ return Number(n || 0).toLocaleString("fr-FR") + " €"; }
function rgMoneda(){ return RG.via === "usd" ? "USD" : RG.via === "paypal" ? (lang === "fr" ? "EUR" : "USD") : "COP"; }
function rgFmt(m, n){ return m === "EUR" ? rgEUR(n) : m === "USD" ? rgUSD(n) : rgCOP(n); }
function rgValorDe(r, m){ return m === "EUR" ? r.valor_eur : m === "USD" ? r.valor_usd : r.valor_cop; }
function rgValor(r){ var m = rgMoneda(); return rgFmt(m, rgValorDe(r, m)); }
function rgEdad(n){ return t(n === 1 ? "rg.anio" : "rg.anios").replace("{n}", n); }
function rgZona(id){
  var z = (RG.datos && RG.datos.zonas || []).filter(function(x){ return x.id === id; })[0];
  return z ? (rgIngles() ? z.nombre_en : z.nombre_es) + " · " + z.departamento : id;
}
function rgTipo(id){
  var k = (RG.datos && RG.datos.categorias || []).filter(function(x){ return x.id === id; })[0];
  return k ? rgNombreTipo(k) : id;
}
function rgDeseo(r){ return rgIngles() && r.deseo_en ? r.deseo_en : r.deseo_es; }
function rgFecha(iso){
  if (!iso) return "";
  var d = new Date(iso.length === 10 ? iso + "T12:00:00Z" : iso.replace(" ", "T") + "Z");
  return d.toLocaleDateString(rgLoc(), { day: "numeric", month: "long", timeZone: "UTC" });
}
function rgEl(id){ return document.getElementById(id); }
/* EN SUECO (3 nov 2026) los datos de la base salen en inglés: zonas, deseos y
   seguimiento se cargan en español e inglés, nada más. Solo los tipos de regalo
   van traducidos aquí, porque son siete y fijos (los de la 0048). */
var RG_TIPO_SV = { juguete: "Leksak", ropa: "Kläder", calzado: "Skor", escolar: "Skolmaterial",
  deporte: "Sport", libro: "Böcker", otro: "Annat" };
function rgIngles(){ return lang !== "es"; }
var RG_TIPO_FR = { juguete: "Jouet", ropa: "Vêtements", calzado: "Chaussures", escolar: "Fournitures scolaires",
  deporte: "Sport", libro: "Livres", otro: "Autre" };
function rgLoc(){ return lang === "sv" ? "sv-SE" : lang === "fr" ? "fr-FR" : lang === "en" ? "en-US" : "es-CO"; }
function rgNombreTipo(k){
  if (lang === "sv" && RG_TIPO_SV[k.id]) return RG_TIPO_SV[k.id];
  if (lang === "fr" && RG_TIPO_FR[k.id]) return RG_TIPO_FR[k.id];
  return rgIngles() ? k.nombre_en : k.nombre_es;
}

/* Al entrar a la ruta: los datos de nuevo (cambian mientras la gente paga) y,
   si el enlace trae ?rg= y ?rt=, el seguimiento de ese pedido. */
function rgEntrar(){
  var q = new URLSearchParams(location.search);
  var ref = q.get("rg"), tk = q.get("rt");
  /* De vuelta de PayPal (0070): primero capturar, después el seguimiento. */
  if (ref && tk && q.get("pp") === "1" && !RG.ppVisto) { RG.ppVisto = true; rgPaypalVuelta(ref, tk, q.get("cancelado") === "1"); }
  else if (ref && tk) rgSeguimiento(ref, tk);
  /* El enlace de un embajador (?emb=, migración 0051): se recuerda en esta
     pestaña hasta pagar, aunque la persona navegue por el sitio antes. El
     servidor decide si el código vale; aquí solo se limpia la forma. */
  var emb = String(q.get("emb") || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
  if (emb) { try { sessionStorage.setItem("rg-emb", emb); } catch (e) {} }
  /* El enlace de una ficha compartida (?n=URI-0001): esa tarjeta va primero. */
  /* Desde la calculadora (1 dic 2026): ?bolsa=<pesos> abre la bolsa común con
     ese monto escrito. Una sola vez por visita, y se quita de la dirección para
     que recargar no vuelva a abrirla. */
  var bq = q.get("bolsa");
  if (bq !== null && !RG.bolsaVisto) {
    RG.bolsaVisto = true;
    RG.bolsaIr = { monto: /^\d{1,9}$/.test(bq) ? Number(bq) : 0 };
    try { q.delete("bolsa"); history.replaceState(history.state, "", location.pathname + (q.toString() ? "?" + q.toString() : "") + location.hash); } catch (e) {}
  }
  var foco = String(q.get("n") || "").toUpperCase();
  if (/^[A-Z]{3}-\d{4}$/.test(foco) && !RG.focoVisto) RG.foco = foco;
  if (RG.datos) { rgPinta(); rgAbreBolsaIr(); }
  if (RG.pidiendo) return;
  RG.pidiendo = fetch("/api/regalos").then(function(r){ if (!r.ok) throw 0; return r.json(); })
    .then(function(d){ RG.datos = d; RG.pidiendo = null; rgLimpiaLista(); rgPreparaFoco(); rgPinta(); rgMuestraFoco(); rgAbreBolsaIr(); rgIrASeg(); rgVerEntrega(); })
    .catch(function(){
      RG.pidiendo = null;
      /* Con datos de una visita anterior la página sigue pintada y basta la línea
         del catálogo. Sin ellos no hay ni árboles: se dice qué pasó y a quién
         escribir (24 dic 2026; antes el aviso iba dentro del catálogo oculto). */
      if (RG.datos) rgEl("rg-cuenta").textContent = t("rg.e.red");
      else rgEl("rg-fallo").hidden = false;
      rgIrASeg();
    });
}

/* Lo que estaba en la lista y ya no está libre (lo pagó otra persona mientras
   tanto) sale de la lista al volver a cargar. */
function rgLimpiaLista(){
  var libres = {};
  (RG.datos.regalos || []).forEach(function(r){ if (r.estado === "disponible") libres[r.codigo] = true; });
  var antes = RG.lista.length;
  RG.lista = RG.lista.filter(function(k){ return libres[k]; });
  if (RG.lista.length !== antes) rgGuardaLista();
}

/* ¿Queda algún niño por escoger? Las fichas de una zona ya entregada llegan
   como «entregado» (worker.js, REGALO_LIBRE), así que no cuentan. */
function rgHayLibres(){
  return (RG.datos && RG.datos.regalos || []).some(function(r){ return r.estado === "disponible"; });
}
/* El fondo general de La Guajira (REGALOS_FONDO en worker.js): solo existe
   mientras la campaña recibe. */
function rgFondo(){ var c = RG.datos && RG.datos.campana; return c && c.fondo || null; }
function rgFondoValor(f, m){ return m === "EUR" ? (f.valor_eur || f.valor_usd) : m === "USD" ? f.valor_usd : f.valor_cop; }
var RG_FONDO_N = [1, 2, 5];
function rgPintaGuajira(){
  var sec = rgEl("rg-guajira"), f = rgFondo();
  if (!sec) return;
  sec.hidden = !f;
  if (!f) return;
  var loc = rgLoc(), m = rgMoneda(), v = rgFondoValor(f, m);
  var z = (RG.datos.zonas || []).filter(function(x){ return x.id === f.zona; })[0];
  var falta = z ? Math.max(0, (Number(z.meta) || 0) - (Number(z.financiados) || 0)) : 0;
  rgEl("rg-gua-falta").textContent = !z ? "" : falta
    ? t(falta === 1 ? "rg.gua.falta1" : "rg.gua.faltan").replace("{n}", falta.toLocaleString(loc))
    : t("rg.gua.llena");
  rgEl("rg-gua-montos").innerHTML = RG_FONDO_N.map(function(n, i){
    return '<button type="button" class="btn ' + (i ? 'btn-o' : 'btn-g') + ' rg-gua-m" data-act="rgGuajira(' + n + ')">' +
      '<span class="rg-gua-mv">' + rgEsc(rgFmt(m, v * n)) + '</span>' +
      '<span class="rg-gua-mn">' + rgEsc(t(n === 1 ? "rg.gua.n1" : "rg.gua.nn").replace("{n}", n)) + '</span></button>';
  }).join("") + '<button type="button" class="btn btn-w rg-gua-m" data-act="rgGuajira(0)"><span class="rg-gua-mv">' +
    rgEsc(t("rg.gua.otro")) + '</span><span class="rg-gua-mn">' + rgEsc(t("rg.gua.otro.p")) + '</span></button>';
  var mins = RG.datos.campana.bolsa_min || { COP: 20000, USD: 5, EUR: 5 };
  rgEl("rg-gua-nota").textContent = t("rg.gua.nota").replace("{v}", rgFmt(m, v)).replace("{min}", rgFmt(m, mins[m]));
}
/* Un botón de monto: abre la caja de la bolsa con ese monto ya escrito, en la
   moneda que la persona está viendo. «Otro monto» la abre vacía. */
function rgGuajira(n){
  var f = rgFondo();
  if (!f) return;
  var m = rgMoneda();
  rgBolsa(true);
  var campo = rgEl("rg-monto");
  /* rgPintaLista pudo cambiar la vía (la aliada no recibe la bolsa): el monto
     se calcula con la moneda que quedó. */
  m = rgMoneda();
  if (campo) campo.value = n > 0 ? String(rgFondoValor(f, m) * n) : "";
}
/* La galería de la entrega: visible cuando una zona ya se entregó. Los videos
   arrancan en silencio solo cuando se ven, y nunca si la persona pidió menos
   movimiento. */
function rgPintaEntrega(){
  var sec = rgEl("rg-entrega");
  if (!sec) return;
  sec.hidden = !(RG.datos.zonas || []).some(function(z){ return z.entregada; });
  if (sec.hidden || RG.oyeVideos) return;
  RG.oyeVideos = true;
  var quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (quieto || !window.IntersectionObserver) return;
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      var v = e.target;
      if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function(){}); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: 0.6 });
  /* Se quedan en preload="none", como nacen (31 dic 2026): pasarlos a "metadata"
     bajaba más de 1 MB de vídeo a quien nunca llegaba a la galería. */
  Array.prototype.forEach.call(sec.querySelectorAll("video"), function(v){ io.observe(v); });
}

/* LA PORTADA, TAMBIÉN CERRADA (23 dic 2026). Desde el día siguiente al cierre
   el servidor ya no ofrece nada que pagar, pero el título y el texto seguían
   pidiendo «Aporta lo que puedas» sin un solo botón para hacerlo. Se cambia la
   clave de i18n y no solo el texto: así el cambio de idioma pinta la que toca.
   Desde el 24 dic 2026 el HTML ya nace con los textos del cierre, y esto es lo
   que lo abre cuando /api/regalos dice que la campaña está abierta. */
function rgPortada(cerrada){
  [["rg-tit", "rg.h1", "rg.cerro.t"], ["rg-ent", "rg.lead", "rg.cerrada"]].forEach(function(x){
    var el = rgEl(x[0]), k = cerrada ? x[2] : x[1];
    if (!el || el.getAttribute("data-i18n") === k) return;
    el.setAttribute("data-i18n", k);
    el.textContent = t(k);
  });
  rgEl("rg-sigue").hidden = !cerrada;
}

function rgPinta(){
  var d = RG.datos;
  if (!d) return;
  rgEl("rg-fallo").hidden = true;
  rgEl("rg-arboles").hidden = false;
  rgPintaZonas();
  var c = d.campana;
  /* Solo abierta muestra el catálogo. Cerrada, quedan la portada con la nota
     de cierre, los árboles y el seguimiento: las fichas de los niños salen de
     la página, como promete la autorización del acudiente. */
  var estado = c ? c.estado : "borrador", abierta = estado === "abierta", cerrada = estado === "cerrada";
  rgPortada(cerrada);
  rgEl("rg-pronto").hidden = estado !== "borrador";
  rgEl("rg-catalogo").hidden = !abierta;
  var libres = rgHayLibres();
  rgEl("rg-rapido-cta").hidden = !(abierta && c.recibe && libres) || !!RG.rapido;
  rgEl("rg-comp-camp").hidden = !(abierta && c.recibe);
  rgEl("rg-espera").hidden = !(abierta && c.recibe && libres);
  rgPintaGuajira();
  rgPintaEntrega();
  /* LA VITRINA (18 dic 2026): sin un solo niño por escoger, el catálogo se
     queda con las fichas de la zona ya entregada, sin filtros ni contador, y
     «Cómo funciona» (escoge, paga, síguelo) sobra. */
  var vitrina = abierta && !libres;
  RG.vitrina = vitrina;
  ["rg-lista-h", "rg-filtros"].forEach(function(id){ var e = rgEl(id); if (e) e.hidden = vitrina; });
  ["rg-vitrina-h", "rg-vitrina-p"].forEach(function(id){ var e = rgEl(id); if (e) e.hidden = !vitrina; });
  var como = rgEl("rg-como"); if (como) como.hidden = cerrada || (vitrina && !!rgFondo());
  if (vitrina && !(d.regalos || []).length) rgEl("rg-catalogo").hidden = true;
  if (!abierta) { rgEl("rg-pagar").hidden = true; rgEl("rg-barra").hidden = true; return; }
  /* En inglés (y en sueco), si hay aliada, el dólar va primero. */
  /* En francés, PayPal en euros va primero; en inglés y sueco, la aliada. */
  if (!RG.viaElegida) RG.via = lang === "fr" && c.paypal ? "paypal" : rgIngles() && c.usd ? "usd" : "cop";
  rgPintaFiltros();
  rgPintaGrid();
  rgPintaLista();
  /* Otra vez, ya con la moneda decidida: los montos del fondo van en ella. */
  rgPintaGuajira();
}

/* LOS ÁRBOLES (pedido de Sebas, 24 oct 2026: «mejor un árbol de Navidad por
   cada zona que un cuadrado lleno de luces»). Cada árbol tiene EXACTAMENTE
   tantas luces como la meta de su zona —400, 200, 400—, así que el de Medellín
   es más pequeño: el tamaño también es un dato. Las filas crecen de dos en dos
   (1, 3, 5…) y lo que sobra o falta para llegar a la meta se reparte en las de
   abajo. Las luces se encienden repartidas por el árbol, siempre en el mismo
   orden para cada zona (no cambian de sitio al recargar): primero las
   entregadas, después las financiadas. La estrella se enciende cuando la zona
   llega a su meta. */
var RG_PASO = 10;
/* Tres pisos, como un pino: cada piso arranca más angosto que donde terminó
   el de arriba. Se busca el ancho cuya suma de luces se acerque más a la meta
   y la diferencia se reparte en las filas más anchas, así que el árbol tiene
   EXACTAMENTE meta luces. */
function rgFormaArbol(W){
  var R = Math.max(3, Math.round(W * 0.9)), r1 = Math.round(R * 0.3), r2 = Math.round(R * 0.33), r3 = R - r1 - r2;
  var tramos = [[1, W * 0.42, r1], [W * 0.24, W * 0.7, r2], [W * 0.44, W, r3]], filas = [];
  tramos.forEach(function(t){
    for (var i = 0; i < t[2]; i++) filas.push(Math.max(1, Math.round(t[0] + (t[1] - t[0]) * (t[2] > 1 ? i / (t[2] - 1) : 1))));
  });
  return filas;
}
function rgFilasArbol(meta){
  if (meta < 1) return [1];
  /* Una meta muy pequeña no alcanza para tres pisos: un triángulo simple. */
  if (meta < 12){ var t = [], n = 0; for (var q = 1; n < meta; q++){ t.push(Math.min(q, meta - n)); n += t[t.length - 1]; } return t; }
  var mejor = null, W, f, s;
  for (W = 3; W < 200; W++){
    f = rgFormaArbol(W); s = f.reduce(function(a, b){ return a + b; }, 0);
    if (!mejor || Math.abs(s - meta) < Math.abs(mejor.s - meta)) mejor = { f: f, s: s };
    if (s > meta * 1.3) break;
  }
  var filas = mejor.f.slice(), suma = mejor.s, orden = filas.map(function(w, i){ return i; })
    .sort(function(x, y){ return filas[y] - filas[x]; }), k = 0;
  while (suma !== meta && k < 100000){
    var i = orden[k % orden.length];
    if (suma < meta){ filas[i]++; suma++; } else if (filas[i] > 1){ filas[i]--; suma--; }
    k++;
  }
  return filas;
}
function rgOrden(total, semilla){
  var h = 2166136261, k, orden = [];
  for (k = 0; k < semilla.length; k++) h = Math.imul(h ^ semilla.charCodeAt(k), 16777619);
  for (k = 0; k < total; k++) orden.push(k);
  for (k = total - 1; k > 0; k--){
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ k; h = (h ^ (h >>> 13)) >>> 0;
    var x = h % (k + 1), t = orden[k]; orden[k] = orden[x]; orden[x] = t;
  }
  return orden;
}
function rgArbol(z, ent, fin){
  var filas = rgFilasArbol(Number(z.meta) || 0), ancho = Math.max.apply(null, filas), alto = filas.length;
  var dy = RG_PASO * 1.3, top = 30, cx = (ancho - 1) * RG_PASO / 2 + 12;
  var w = (ancho - 1) * RG_PASO + 24, h = top + (alto - 1) * dy + 34;
  var pos = [], f, c;
  for (f = 0; f < alto; f++) for (c = 0; c < filas[f]; c++) pos.push([cx + (c - (filas[f] - 1) / 2) * RG_PASO, top + f * dy]);
  var orden = rgOrden(pos.length, z.id), estado = new Array(pos.length);
  for (c = 0; c < orden.length; c++) estado[orden[c]] = c < ent ? "e" : c < fin ? "f" : "";
  /* EL BRILLO (pedido de Sebas, 12 nov 2026: «que sea más visual»). Cada luz
     encendida lleva detrás un halo dorado que se desvanece, y la financiada un
     centro claro, como un foco. Los degradados van por zona porque sus id
     tienen que ser únicos en la página. */
  var gid = "rg-" + String(z.id).replace(/[^a-z0-9]/gi, "");
  var defs = '<defs><radialGradient id="' + gid + '-h"><stop offset="0" class="rg-hs0"/><stop offset=".45" class="rg-hs1"/>' +
    '<stop offset="1" class="rg-hs2"/></radialGradient><radialGradient id="' + gid + '-c" cx=".38" cy=".35" r=".75">' +
    '<stop offset="0" class="rg-cs0"/><stop offset=".18" class="rg-cs1"/><stop offset="1" class="rg-cs1"/></radialGradient>' +
    /* La entregada (18 dic 2026, pedido de Sebas: el rojo no le gustaba): un
       foco casi blanco que se vuelve dorado en el borde, más grande y con más
       halo. Brilla más que la financiada, como dice la leyenda. */
    '<radialGradient id="' + gid + '-e" cx=".42" cy=".4" r=".7"><stop offset="0" class="rg-es0"/><stop offset=".45" class="rg-es0"/>' +
    '<stop offset="1" class="rg-es1"/></radialGradient></defs>';
  /* Cada luz encendida titila con su propio ritmo (tw0…tw7 en styles.css); el
     foco, el halo y el destello de una misma luz con ritmos distintos, y solo
     una de cada tres suelta destello: como estrellas, nunca todas a la vez. */
  var halos = '', luces = '', destellos = '', ritmo = rgOrden(pos.length, z.id + "*");
  var tw = ["tw0", "tw1", "tw2", "tw3", "tw4", "tw5", "tw6", "tw7"];
  pos.forEach(function(p, k){
    var s = estado[k], x = p[0], y = p[1], q = ritmo[k];
    if (s) {
      halos += '<circle class="rg-halo ' + tw[q % 8] + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (s === "e" ? 10 : 7) + '" fill="url(#' + gid + '-h)"/>';
      if (q % (s === "e" ? 2 : 3) === 0) destellos += '<path class="rg-destello ' + tw[(q >> 3) % 8] + '" d="M' + x.toFixed(1) + ' ' + (y - 7).toFixed(1) +
        'L' + (x + 1.2).toFixed(1) + ' ' + (y - 1.2).toFixed(1) + 'L' + (x + 7).toFixed(1) + ' ' + y.toFixed(1) + 'L' + (x + 1.2).toFixed(1) + ' ' + (y + 1.2).toFixed(1) +
        'L' + x.toFixed(1) + ' ' + (y + 7).toFixed(1) + 'L' + (x - 1.2).toFixed(1) + ' ' + (y + 1.2).toFixed(1) + 'L' + (x - 7).toFixed(1) + ' ' + y.toFixed(1) +
        'L' + (x - 1.2).toFixed(1) + ' ' + (y - 1.2).toFixed(1) + 'Z"/>';
    }
    luces += '<circle class="rg-l' + (s ? ' is-' + s + ' ' + tw[(q >> 5) % 8] : '') + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (s === "e" ? 3.6 : s === "f" ? 3 : 1.7) + '"' +
      (s === "f" ? ' fill="url(#' + gid + '-c)"' : s === "e" ? ' fill="url(#' + gid + '-e)"' : '') + '/>';
  });
  luces = '<g>' + halos + '</g><g>' + luces + '</g><g>' + destellos + '</g>';
  /* La silueta: un verde muy suave detrás de cada piso. Un piso nuevo empieza
     donde una fila es más angosta que la anterior. */
  var pisos = [], ini = 0;
  for (f = 1; f <= alto; f++) if (f === alto || filas[f] < filas[f - 1]) { pisos.push([ini, f - 1]); ini = f; }
  var follaje = pisos.map(function(p){
    var y0 = top + p[0] * dy - dy * 0.8, y1 = top + p[1] * dy + dy * 0.55;
    var a0 = (filas[p[0]] - 1) / 2 * RG_PASO + 5, a1 = (filas[p[1]] - 1) / 2 * RG_PASO + 9;
    return '<path class="rg-follaje" d="M' + (cx - a0).toFixed(1) + ' ' + y0.toFixed(1) + 'L' + (cx + a0).toFixed(1) + ' ' + y0.toFixed(1) +
      'L' + (cx + a1).toFixed(1) + ' ' + y1.toFixed(1) + 'L' + (cx - a1).toFixed(1) + ' ' + y1.toFixed(1) + 'Z"/>';
  }).join("");
  var lleno = fin >= z.meta && z.meta > 0;
  var estrella = '<path class="rg-astro' + (lleno ? ' is-llena' : '') + '" transform="translate(' + cx.toFixed(1) +
    ' 14) scale(1.6)" d="M0-7l2 4.6 5 .5-3.8 3.3 1.1 4.9L0 2.8-4.3 5.3l1.1-4.9L-7-2.9l5-.5z"/>';
  var tronco = '<rect class="rg-tronco" x="' + (cx - 7).toFixed(1) + '" y="' + (top + (alto - 1) * dy + 10).toFixed(1) + '" width="14" height="14" rx="2"/>';
  return { svg: '<svg class="rg-arbol" viewBox="0 0 ' + w.toFixed(0) + ' ' + h.toFixed(0) + '" preserveAspectRatio="xMidYMax meet">' +
    defs + tronco + follaje + luces + estrella + '</svg>', w: w };
}
function rgPintaZonas(){
  var d = RG.datos, caja = rgEl("rg-zonas");
  if (!caja) return;
  var borrador = !d.campana || d.campana.estado === "borrador";
  var abierta = !!d.campana && d.campana.estado === "abierta";
  var loc = rgLoc();
  rgPintaPlazo();
  var arboles = (d.zonas || []).map(function(z){
    var meta = Number(z.meta) || 0;
    return rgArbol(z, Math.min(z.entregados, meta), Math.min(z.financiados, meta));
  });
  var mayor = Math.max.apply(null, arboles.map(function(a){ return a.w; }).concat([1]));
  caja.innerHTML = (d.zonas || []).map(function(z, k){
    /* Una zona ya entregada no escribe estas cifras: son las del registro de
       pedidos (en especie + financiados), y lo entregado lo dice su acta, más
       arriba en la misma página (513 en Leticia). */
    var meta = Number(z.meta) || 0, ent = Math.min(z.entregados, meta), fin = Math.min(z.financiados, meta);
    var nombre = rgIngles() ? z.nombre_en : z.nombre_es;
    return '<div class="rg-zona">' +
      '<div class="rg-luces" role="img" style="--rg-ancho:' + (arboles[k].w / mayor * 100).toFixed(1) + '%" aria-label="' +
        rgEsc(nombre + ": " + (z.entregada && z.fecha_entrega ? t("rg.zona.entregada").replace("{f}", rgFecha(z.fecha_entrega))
          : t("rg.zona.aria").replace("{f}", fin).replace("{m}", meta))) + '">' + arboles[k].svg + '</div>' +
      '<p class="rg-zona-n">' + rgEsc(meta.toLocaleString(loc)) + '</p>' +
      '<p class="rg-zona-t">' + rgEsc(nombre) + ' <span>' + rgEsc(z.departamento) + '</span></p>' +
      /* Los que llegaron en especie (0064) ya están dentro de los financiados: van
         justo debajo de esa cifra, para que nadie los sume (26 dic 2026). */
      (z.entregada ? '' : '<p class="rg-zona-d">' + (borrador ? rgEsc(t("rg.zona.prep"))
        : rgEsc(t("rg.zona.fin").replace("{n}", fin.toLocaleString(loc))) +
          (z.en_especie ? '<br>' + rgEsc(t("rg.zona.especie").replace("{n}", Number(z.en_especie).toLocaleString(loc))) + '<br>' : ' · ') +
          rgEsc(t("rg.zona.ent").replace("{n}", ent.toLocaleString(loc)))) + '</p>') +
      /* CUÁNTO FALTA (investigación de mejoras, 24 oct 2026: los aportes se
         aceleran cuando la meta se ve cerca). Solo con la campaña abierta. */
      /* Zona ya entregada: no falta nada, se agradece (18 dic 2026). */
      (abierta && meta ? '<p class="rg-zona-falta' + (fin >= meta || z.entregada ? ' is-llena' : '') + '">' +
        rgEsc(z.entregada ? t("rg.zona.gracias") : fin >= meta ? t("rg.zona.llena") : t(meta - fin === 1 ? "rg.zona.falta1" : "rg.zona.faltan").replace("{n}", (meta - fin).toLocaleString(loc))) + '</p>' : '') +
      (z.fecha_entrega ? '<p class="rg-zona-d">' + rgEsc(t(z.entregada ? "rg.zona.entregada" : "rg.zona.fecha").replace("{f}", rgFecha(z.fecha_entrega))) + '</p>' : '') +
      '</div>';
  }).join("");
}

/* Los días que quedan para regalar, con la fecha de cierre del panel. El
   servidor los cuenta en hora de Colombia (quedan_dias: 0 = hoy es el último). */
function rgPintaPlazo(){
  var el = rgEl("rg-plazo"), c = RG.datos && RG.datos.campana, n = c ? c.quedan_dias : null;
  if (!el) return;
  el.hidden = n == null || n < 0;
  if (el.hidden) return;
  el.textContent = (n === 0 ? t("rg.plazo.0") : t(n === 1 ? "rg.plazo.1" : "rg.plazo.n").replace("{n}", n))
    .replace("{f}", rgFecha(c.cierre));
}

function rgChip(campo, valor, texto){
  var on = RG.f[campo] === valor;
  return '<button type="button" class="map-fchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-act="rgFiltro(\'' +
    campo + '\',\'' + rgEsc(valor) + '\')">' + rgEsc(texto) + '</button>';
}
function rgPintaFiltros(){
  var d = RG.datos;
  var g = function(etq, chips){ return '<div class="rg-fgrupo" role="group" aria-label="' + rgEsc(etq) + '"><span class="rg-fetq">' + rgEsc(etq) + '</span>' + chips + '</div>'; };
  /* SOLO LAS ZONAS QUE YA TIENEN NIÑOS (27 nov 2026, pedido de Sebas): un filtro
     de Medellín o Uribia sin una sola tarjeta llevaba a una lista vacía. Cuando
     se carguen sus niños, el filtro aparece solo. Con una sola zona, el grupo
     entero sobra. */
  var conNinos = (d.zonas || []).filter(function(z){ return (d.regalos || []).some(function(r){ return r.zona === z.id; }); });
  if (RG.f.zona && !conNinos.some(function(z){ return z.id === RG.f.zona; })) RG.f.zona = "";
  var zonas = conNinos.length > 1
    ? rgChip("zona", "", t("rg.todas")) + conNinos.map(function(z){ return rgChip("zona", z.id, rgIngles() ? z.nombre_en : z.nombre_es); }).join("")
    : "";
  var tipos = rgChip("tipo", "", t("rg.todos")) + (d.categorias || []).map(function(k){ return rgChip("tipo", k.id, rgNombreTipo(k)); }).join("");
  var edades = rgChip("edad", "", t("rg.todas")) + Object.keys(RG_EDADES).map(function(k){ return rgChip("edad", k, t("rg.edad.r").replace("{r}", k.replace("-", lang === "sv" ? " till " : lang === "fr" ? " à " : lang === "en" ? " to " : " a "))); }).join("");
  var generos = rgChip("genero", "", t("rg.todos")) + rgChip("genero", "nina", t("rg.genero.nina")) + rgChip("genero", "nino", t("rg.genero.nino"));
  var disp = rgChip("disp", "1", t("rg.f.disp")) + rgChip("disp", "", t("rg.f.todos"));
  rgEl("rg-filtros").innerHTML = (zonas ? g(t("rg.f.zona"), zonas) : "") + g(t("rg.f.tipo"), tipos) + g(t("rg.f.edad"), edades) +
    g(t("rg.f.genero"), generos) + g(t("rg.f.estado"), disp);
}

function rgFiltrados(){
  var f = RG.f, e = RG_EDADES[f.edad];
  return (RG.datos.regalos || []).filter(function(r){
    if (f.zona && r.zona !== f.zona) return false;
    if (f.tipo && r.categoria !== f.tipo) return false;
    if (f.genero && r.genero !== f.genero) return false;
    if (e && (r.edad < e[0] || r.edad > e[1])) return false;
    if (f.disp && r.estado !== "disponible") return false;
    return true;
  });
}

/* EL ORDEN SE BARAJA EN CADA VISITA (19 nov 2026, pedido de Sebas). Antes la
   lista salía por código y todo el mundo veía primero a los mismos niños
   —LET-0004, 0007, 0008…—, mientras los de la fundación que llegó después
   (LET-0106 en adelante) quedaban siempre al final. Ahora cada carga de la
   página reparte un número al azar por niño, y ese orden se mantiene mientras
   la persona escoge: barajar en cada filtro haría saltar las tarjetas, y «Ver
   más» repetiría o se saltaría niños. */
var RG_AZAR = {};
function rgAzar(codigo){
  if (!(codigo in RG_AZAR)) RG_AZAR[codigo] = Math.random();
  return RG_AZAR[codigo];
}

var RG_VITRINA_N = 12;
function rgPintaGrid(){
  if (RG.vitrina) {
    var v = (RG.datos.regalos || []).slice().sort(function(a, b){ return rgAzar(a.codigo) - rgAzar(b.codigo); }).slice(0, RG_VITRINA_N);
    rgEl("rg-grid").innerHTML = v.map(function(r){ return rgTarjeta(r, false); }).join("");
    rgEl("rg-mas").hidden = true;
    rgEl("rg-cuenta").textContent = "";
    return;
  }
  var lista = rgFiltrados().sort(function(a, b){ return rgAzar(a.codigo) - rgAzar(b.codigo); });
  var total = (RG.datos.regalos || []).length;
  if (RG.foco) lista = lista.filter(function(r){ return r.codigo === RG.foco; })
    .concat(lista.filter(function(r){ return r.codigo !== RG.foco; }));
  var recibe = RG.datos.campana && RG.datos.campana.recibe;
  rgEl("rg-cuenta").textContent = total
    ? t("rg.cuenta").replace("{n}", lista.length).replace("{t}", total)
    : t("rg.cargando");
  var grid = rgEl("rg-grid");
  if (total && !lista.length) {
    grid.innerHTML = '<p class="rg-vacio mu">' + rgEsc(t("rg.ninguno")) + '</p>';
  } else {
    grid.innerHTML = lista.slice(0, rgVer()).map(function(r){ return rgTarjeta(r, recibe); }).join("");
  }
  rgEl("rg-mas").hidden = lista.length <= rgVer();
  /* Si al girar el celular o cambiar el ancho cambian las columnas, se vuelve a
     cortar en filas completas. */
  if (!RG.oyeAncho) {
    RG.oyeAncho = true;
    var cols = rgColumnas(), t0 = 0;
    window.addEventListener("resize", function(){
      clearTimeout(t0);
      t0 = setTimeout(function(){ var c = rgColumnas(); if (c !== cols && currentRoute === "regalos") { cols = c; rgPintaGrid(); } }, 200);
    });
  }
}

/* LA FOTO EN GRANDE (22 dic 2026, pedido de Sebas). La tarjeta recorta la foto
   a 4:3; el clic la abre completa en el mismo visor de las galerías de las
   fundaciones (app.js, <dialog>: Esc, flechas y clic afuera). Se recorren los
   niños que están a la vista, en el orden de la página. */
function rgFoto(codigo){
  var porCodigo = {};
  (RG.datos && RG.datos.regalos || []).forEach(function(r){ porCodigo[r.codigo] = r; });
  var lista = [], ix = 0;
  Array.prototype.forEach.call(document.querySelectorAll("#rg-grid [data-foto]"), function(b){
    var r = porCodigo[b.getAttribute("data-foto")];
    if (!r || !r.foto) return;
    if (r.codigo === codigo) ix = lista.length;
    var pie = r.nombre + ", " + rgEdad(r.edad) + " · " + rgZona(r.zona) + " · " + t("rg.deseo").replace("{d}", rgDeseo(r)) +
      (r.estado === "entregado" ? " · " + t("rg.est.entregado") : "");
    lista.push({ src: "/api/regalos/foto/" + encodeURIComponent(r.codigo), alt: { es: pie, en: pie } });
  });
  if (!lista.length) return;
  LB.list = lista; LB.ix = ix;
  var d = ensureLightbox();
  /* El visor nace con los textos del idioma en que se abrió por primera vez. */
  [[".gal-lb-x", "rg.foto.cerrar"], [".gal-lb-prev", "rg.foto.ant"], [".gal-lb-next", "rg.foto.sig"]].forEach(function(p){
    d.querySelector(p[0]).setAttribute("aria-label", t(p[1]));
  });
  paintLightbox();
  if (!d.open) d.showModal();
}
var RG_LUPA = '<span class="rg-lupa" aria-hidden="true"><svg class="rg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"/></svg></span>';
function rgTarjeta(r, recibe){
  var enLista = RG.lista.indexOf(r.codigo) >= 0;
  var libre = r.estado === "disponible";
  var foto = r.foto
    ? '<img src="/api/regalos/foto/' + encodeURIComponent(r.codigo) + '" alt="' + rgEsc(t("rg.foto.alt").replace("{n}", r.nombre)) + '" loading="lazy" decoding="async" width="320" height="240">'
    : RG_MONO + '<span class="rg-ini" aria-hidden="true">' + rgEsc(String(r.nombre || "?").charAt(0)) + '</span>';
  var accion;
  if (libre && recibe) {
    accion = '<button type="button" class="btn ' + (enLista ? 'btn-g' : 'btn-o') + ' rg-add" aria-pressed="' + enLista +
      '" data-act="rgToggle(\'' + rgEsc(r.codigo) + '\')">' + RG_ICONO + rgEsc(t(enLista ? "rg.btn.en" : "rg.btn.add")) + '</button>';
  } else {
    accion = '<span class="tag' + (libre ? ' soon' : '') + '">' + rgEsc(t("rg.est." + (libre ? "cerrada" : r.estado))) + '</span>';
  }
  var comp = libre && recibe ? '<button type="button" class="rg-comp" data-act="rgCompartir(\'' + rgEsc(r.codigo) + '\')" aria-label="' +
    rgEsc(t("rg.comp.aria").replace("{n}", r.nombre)) + '">' + RG_COMPARTIR + rgEsc(t("rg.comp.btn")) + '</button>' : '';
  return '<article class="rg-card' + (libre ? '' : r.estado === "entregado" ? ' is-entregado' : ' is-tomado') + (enLista ? ' is-en' : '') + (RG.foco === r.codigo ? ' is-foco' : '') +
    '" id="rg-' + rgEsc(r.codigo) + '">' +
    (r.foto
      ? '<button type="button" class="rg-foto rg-foto-abre" data-foto="' + rgEsc(r.codigo) + '" data-act="rgFoto(\'' + rgEsc(r.codigo) + '\')" aria-label="' +
        rgEsc(t("rg.foto.ver").replace("{n}", r.nombre)) + '">' + foto + RG_LUPA + '</button>'
      : '<div class="rg-foto">' + foto + '</div>') +
    '<div class="rg-cuerpo">' +
      '<p class="rg-para">' + rgEsc(t("rg.para")) + '</p>' +
      '<p class="rg-quien"><strong>' + rgEsc(r.nombre) + '</strong>, ' + rgEsc(rgEdad(r.edad)) + '</p>' +
      '<p class="rg-donde">' + rgEsc(rgZona(r.zona)) + '</p>' +
      '<p class="rg-deseo">' + rgEsc(t("rg.deseo").replace("{d}", rgDeseo(r))) + '</p>' +
      '<p class="rg-tipo">' + rgEsc(rgTipo(r.categoria)) + (r.talla ? ' · ' + rgEsc(t("rg.talla").replace("{t}", r.talla)) : '') + '</p>' +
      comp +
      '<div class="rg-pie">' + (r.estado === "entregado" ? '' : '<span class="rg-valor">' + rgEsc(rgValor(r)) + '</span>') + accion + '</div>' +
    '</div></article>';
}

/* COMPARTIR (investigación de mejoras: el 99 % de quienes usan internet en
   Colombia usa WhatsApp). En el celular abre el menú del sistema; en el
   computador, WhatsApp Web. El texto NO lleva el nombre del niño: dice edad,
   zona y deseo, y el enlace abre su tarjeta. La vista previa es la de la
   campaña (OG_IMG_RUTA en worker.js), sin fotos: viaja sin control. */
var RG_COMPARTIR = '<svg class="rg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/></svg>';
function rgPorCodigo(codigo){
  return (RG.datos && RG.datos.regalos || []).filter(function(r){ return r.codigo === codigo; })[0] || null;
}
function rgCompartir(codigo){
  var r = codigo ? rgPorCodigo(codigo) : null;
  var url = location.origin + "/regalos" + (r ? "?n=" + encodeURIComponent(r.codigo) : "") +
    (lang !== "es" ? (r ? "&" : "?") + "lang=" + lang : "");
  var txt = t("rg.comp.camp");
  if (r) {
    var quien = t(r.genero === "nina" ? "rg.comp.nina" : r.genero === "nino" ? "rg.comp.nino" : "rg.comp.otro").replace("{e}", rgEdad(r.edad));
    txt = t("rg.comp.txt").replace("{q}", quien).replace("{z}", rgZona(r.zona)).replace("{d}", rgDeseo(r));
  }
  if (navigator.share) { navigator.share({ text: txt, url: url }).catch(function(){}); return; }
  window.open("https://wa.me/?text=" + encodeURIComponent(txt + " " + url), "_blank", "noopener");
}

/* La ficha que llegó por un enlace: si ya la tomó otra persona, se dice y se
   muestran los que siguen esperando en su zona. */
function rgPreparaFoco(){
  if (!RG.foco) return;
  var r = rgPorCodigo(RG.foco);
  if (r && r.estado === "disponible") return;
  RG.foco = null; RG.focoVisto = true;
  /* Una ficha de una zona ya entregada: se dice, sin mandar a buscar otra. */
  if (r && r.estado === "entregado") { RG.focoAviso = t("rg.foco.entregado").replace("{n}", r.nombre); return; }
  if (r) { RG.f.zona = r.zona; RG.focoAviso = t("rg.foco.tomado").replace("{z}", rgZona(r.zona)); }
}
function rgMuestraFoco(){
  if (RG.focoAviso) { rgAvisoBarra(RG.focoAviso); RG.focoAviso = null; }
  var cat = rgEl("rg-catalogo");
  if (RG.focoVisto || (!RG.foco && !RG.f.zona) || !cat || cat.hidden) return;
  RG.focoVisto = true;
  var el = RG.foco ? rgEl("rg-" + RG.foco) : cat;
  if (el) setTimeout(function(){ el.scrollIntoView({ behavior: "smooth", block: RG.foco ? "center" : "start" }); }, 350);
}

/* «REGALA A QUIEN MÁS LLEVA ESPERANDO» (investigación de mejoras: los mayores
   y los preadolescentes son los que se quedan sin regalo). Entre los libres que
   cumplen los filtros puestos y no están ya en la lista: el que se publicó
   primero; si se publicaron el mismo día, el de más edad. */
function rgEspera(){
  var cand = rgFiltrados().filter(function(r){ return r.estado === "disponible" && RG.lista.indexOf(r.codigo) < 0; });
  if (!cand.length) { rgAvisoBarra(t("rg.espera.nadie")); return; }
  cand.sort(function(a, b){
    var da = a.desde || "9999", db = b.desde || "9999";
    if (da !== db) return da < db ? -1 : 1;
    /* AL AZAR ENTRE EMPATADOS (27 nov 2026, decisión de Sebas). Casi todos los
       niños se publican el mismo día, y desempatar por edad hacía que siempre
       salieran primero los de 17 años. El azar es el de la visita (`rgAzar`):
       estable mientras la persona está en la página. */
    return rgAzar(a.codigo) - rgAzar(b.codigo);
  });
  var r = cand[0];
  RG.foco = r.codigo;
  rgToggle(r.codigo);
  if (RG.lista.indexOf(r.codigo) < 0) return;   // la lista estaba llena: rgToggle ya lo dijo
  rgAvisoBarra(t("rg.espera.ok").replace("{n}", r.nombre).replace("{e}", rgEdad(r.edad)).replace("{z}", rgZona(r.zona)));
  var el = rgEl("rg-" + r.codigo);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
}

function rgFiltro(campo, valor){
  if (!RG.f.hasOwnProperty(campo)) return;
  RG.f[campo] = valor == null ? "" : String(valor);
  RG.paginas = 1;
  rgPintaFiltros();
  rgPintaGrid();
}
function rgMas(){ RG.paginas += 1; rgPintaGrid(); }

function rgToggle(codigo){
  var i = RG.lista.indexOf(codigo);
  if (i >= 0) RG.lista.splice(i, 1);
  else {
    if (RG.lista.length >= 20) { rgAvisoBarra(t("rg.e.muchos")); return; }
    RG.lista.push(codigo);
  }
  rgGuardaLista();
  rgPintaGrid();
  rgPintaLista();
}
function rgQuitar(codigo){ rgToggle(codigo); }

function rgElegidos(){
  var por = {};
  (RG.datos && RG.datos.regalos || []).forEach(function(r){ por[r.codigo] = r; });
  return RG.lista.map(function(k){ return por[k]; }).filter(Boolean);
}
function rgTotal(sel){
  var s = 0;
  var m = rgMoneda();
  sel.forEach(function(r){ s += Number(rgValorDe(r, m)) || 0; });
  return rgFmt(m, s);
}

function rgPintaLista(){
  var sel = rgElegidos(), c = RG.datos.campana || {};
  var recibe = !!c.recibe;
  /* LA BOLSA COMÚN (0072): el mismo formulario, sin lista y con un monto. */
  var enBolsa = !!RG.bolsa && recibe;
  rgEl("rg-pagar").hidden = !recibe || (!sel.length && !enBolsa);
  var barra = rgEl("rg-barra");
  barra.hidden = !recibe || !sel.length || enBolsa;
  /* Con el fondo de La Guajira y sin niños por escoger, la sección de La
     Guajira ya es la invitación: esta caja repetiría lo mismo más abajo. */
  var cta = rgEl("rg-bolsa-cta"); if (cta) cta.hidden = !recibe || (!!rgFondo() && !rgHayLibres());
  rgEl("rg-bolsa-caja").hidden = !enBolsa;
  rgEl("rg-lista-caja").hidden = enBolsa;
  var carta = document.querySelector("#rg-form .rg-carta"); if (carta) carta.hidden = enBolsa;
  var fondo = !!rgFondo();
  var tit = document.querySelector("#rg-pagar .h-sec"); if (tit) tit.textContent = t(enBolsa ? (fondo ? "rg.fondo.h" : "rg.bolsa.h") : "rg.pagar.h");
  var ay = rgEl("rg-bolsa-ayuda"); if (ay) ay.textContent = t(fondo ? "rg.fondo.ayuda" : "rg.bolsa.ayuda");
  var vol = rgEl("rg-bolsa-volver"); if (vol) vol.hidden = !rgHayLibres();
  rgEl("rg-barra-t").textContent = t(sel.length === 1 ? "rg.barra.1" : "rg.barra.n").replace("{n}", sel.length).replace("{total}", rgTotal(sel));
  rgEl("rg-lista").innerHTML = sel.map(function(r){
    return '<li><span><strong>' + rgEsc(r.nombre) + '</strong>, ' + rgEsc(rgEdad(r.edad)) + ' · ' + rgEsc(rgDeseo(r)) +
      '<br><span class="mu">' + rgEsc(rgZona(r.zona)) + ' · ' + rgEsc(r.codigo) + '</span></span>' +
      '<span class="rg-li-v">' + rgEsc(rgValor(r)) +
      ' <button type="button" class="rg-quitar" data-act="rgQuitar(\'' + rgEsc(r.codigo) + '\')" aria-label="' +
      rgEsc(t("rg.btn.quitar") + " " + r.nombre) + '">' + rgEsc(t("rg.btn.quitar")) + '</button></span></li>';
  }).join("");
  rgEl("rg-total").textContent = rgTotal(sel);
  /* La vía en dólares existe solo si /admin/regalos tiene la aliada configurada. */
  /* La bolsa no va por la aliada: su confirmación es a mano y por pedido. */
  var hay = { cop: true, usd: !!c.usd && !enBolsa, banco: !!c.banco, paypal: !!c.paypal };
  ["usd", "banco", "paypal"].forEach(function(v){ var l = rgEl("rg-via-" + v); if (l) l.hidden = !hay[v]; });
  if (!hay[RG.via]) RG.via = hay.paypal && rgIngles() ? "paypal" : "cop";
  if (enBolsa) {
    var mon = rgMoneda(), mins = c.bolsa_min || { COP: 20000, USD: 5, EUR: 5 };
    rgEl("rg-bolsa-mon").textContent = mon === "EUR" ? "€" : mon === "USD" ? "US$" : "$";
    rgEl("rg-monto").min = mins[mon];
    rgEl("rg-bolsa-min").textContent = t("rg.bolsa.min").replace("{min}", rgFmt(mon, mins[mon]));
  }
  Array.prototype.forEach.call(document.querySelectorAll('input[name="rg-via"]'), function(x){ x.checked = x.value === RG.via; });
  var vn = rgEl("rg-via-nota");
  if (vn) { vn.hidden = RG.via !== "banco" && RG.via !== "paypal"; vn.textContent = vn.hidden ? "" : t("rg.via.n." + RG.via); }
  /* El certificado colombiano es para lo que entra en pesos: Wompi o el banco. */
  rgEl("rg-cert-caja").hidden = RG.via !== "cop" && RG.via !== "banco";
  var nota = rgEl("rg-cert-usd");
  nota.hidden = RG.via !== "usd";
  nota.textContent = c.aliada_nombre ? t("rg.cert.usd").replace("{a}", c.aliada_nombre) : "";
  if (RG.rapido) rgRapidoPinta();
}

function rgVia(v){
  /* Un monto escrito en pesos (a mano o el que trae la calculadora) no puede
     quedarse en el campo cuando la moneda pasa a dólares o euros. */
  var antes = rgMoneda();
  RG.via = ["usd", "banco", "paypal"].indexOf(v) >= 0 ? v : "cop";
  if (rgMoneda() !== antes) { var mm = rgEl("rg-monto"); if (mm) mm.value = ""; }
  RG.viaElegida = true;
  rgPintaGrid();
  rgPintaLista();
  rgPintaGuajira();
}
function rgCert(){ rgEl("rg-cert-datos").hidden = !rgEl("rg-cert").checked; }
/* La bolsa pedida desde la calculadora, cuando ya se sabe si la campaña recibe.
   Con la campaña cerrada no se abre nada: la página dice por sí sola que cerró. */
function rgAbreBolsaIr(){
  var ir = RG.bolsaIr;
  if (!ir || !RG.datos) return;
  RG.bolsaIr = null;
  var c = RG.datos.campana;
  if (!c || !c.recibe) return;
  rgBolsa(true);
  var m = rgEl("rg-monto");
  if (m && ir.monto > 0 && rgMoneda() === "COP") m.value = String(ir.monto);
}
function rgBolsa(on){
  RG.bolsa = !!on;
  rgPintaLista();
  var s = rgEl(RG.bolsa ? "rg-pagar" : "rg-catalogo");
  if (s && !s.hidden) s.scrollIntoView({ behavior: "smooth", block: "start" });
  if (RG.bolsa) { var m = rgEl("rg-monto"); if (m) m.focus({ preventScroll: true }); }
}
function rgIrAPagar(){
  var s = rgEl("rg-pagar");
  if (s && !s.hidden) { s.scrollIntoView({ behavior: "smooth", block: "start" }); var n = rgEl("rg-nombre"); if (n) n.focus({ preventScroll: true }); }
}
function rgAvisoBarra(txt){
  var m = rgEl("rg-cuenta");
  if (m) m.textContent = txt;
}

function rgPagar(ev){
  if (ev && ev.preventDefault) ev.preventDefault();
  if (RG.enviando) return false;
  var note = rgEl("rg-msg");
  if (rgEl("rg-web2").value) return false;
  var sel = rgElegidos(), c0 = (RG.datos && RG.datos.campana) || {};
  var monto = 0, mon = rgMoneda();
  if (RG.bolsa) {
    var mins = c0.bolsa_min || { COP: 20000, USD: 5, EUR: 5 };
    var montoDe = function(v){ return parseInt(String(v).replace(/[^0-9]/g, ""), 10) || 0; };
    monto = montoDe(rgEl("rg-monto").value);
    if (monto < mins[mon]) { allyMal(note, "rg-monto", "rg.e.bolsa", function(v){ return montoDe(v) >= mins[rgMoneda()]; }); return false; }
  } else if (!sel.length) { allyMsg(note, t("rg.e.vacio"), false); return false; }
  var nombre = rgEl("rg-nombre").value.trim(), email = rgEl("rg-email").value.trim();
  if (nombre.length < 2) { allyMal(note, "rg-nombre", "rg.e.nombre"); return false; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { allyMal(note, "rg-email", "rg.e.email"); return false; }
  var cert = (RG.via === "cop" || RG.via === "banco") && rgEl("rg-cert").checked;
  if (cert && (rgEl("rg-docnum").value.trim().length < 3 || rgEl("rg-ciudad").value.trim().length < 2)) {
    var falta = rgEl("rg-docnum").value.trim().length < 3 ? "rg-docnum" : "rg-ciudad";
    allyMal(note, falta, "rg.e.cert", function(v){ return v.length >= (falta === "rg-docnum" ? 3 : 2); }); return false;
  }
  if (!rgEl("rg-priv").checked) { allyMal(note, "rg-priv", "rg.e.priv"); return false; }

  var cuerpo = {
    items: RG.bolsa ? [] : RG.lista.slice(), via: RG.via, nombre: nombre, email: email,
    bolsa: !!RG.bolsa, monto: RG.bolsa ? monto : undefined, moneda: mon === "EUR" ? "EUR" : undefined,
    pagina: lang, /* para volver de PayPal a la página en el mismo idioma */
    telefono: rgEl("rg-tel").value.trim(), idioma: rgIngles() ? "en" : "es", /* en sueco, los correos salen en inglés */
    certificado: cert, cert_doc_tipo: rgEl("rg-doctipo").value,
    cert_doc_numero: rgEl("rg-docnum").value.trim(), cert_ciudad: rgEl("rg-ciudad").value.trim(), muro: "no",
    carta: rgEl("rg-carta").value, firma: rgEl("rg-firma").value.trim(), noticias: rgEl("rg-noticias").checked,
    embajador: (function(){ try { return sessionStorage.getItem("rg-emb") || ""; } catch (e) { return ""; } })()
  };
  var btn = rgEl("rg-enviar");
  btn.disabled = true; RG.enviando = true;
  allyMsg(note, t("rg.enviando"), true);
  fetch("/api/regalos/pedido", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) })
    .then(function(r){ return r.json().then(function(j){ if (!r.ok) { var e = new Error(j.error || "http_" + r.status); e.datos = j; throw e; } return j; }); })
    .then(function(d){
      if (!RG.bolsa) { RG.lista = []; rgGuardaLista(); }
      var sigue = function(){
        if (d.canal === "banco") { RG.enviando = false; btn.disabled = false; rgPintaBanco(d); return; }
        if (d.canal === "paypal") {
          /* PayPal no abre dentro de un marco: se va en la pestaña de arriba. */
          if (RG.incrustado) { try { window.top.location.href = d.url; return; } catch (e) {} RG.enviando = false; btn.disabled = false; rgPintaPagoNuevaPestana(d); return; }
          window.location.href = d.url;
          return;
        }
        if (d.via === "cop") {
          try { sessionStorage.setItem("gg_guia", d.guia); } catch (e) {}
          /* Dentro de un marco la pasarela no abre: un clic más, en otra pestaña. */
          if (RG.incrustado) { RG.enviando = false; btn.disabled = false; rgPintaPagoNuevaPestana(d); return; }
          window.location.href = d.url;
          return;
        }
        RG.enviando = false; btn.disabled = false;
        /* DENTRO DEL SITIO DE LA ALIADA (pedido de su directora, 13 nov 2026):
           el pago es en su propio sitio, así que se va directo, en la misma
           pestaña, sin la pantalla de «Donar a través de…». Su formulario ya
           recibe el monto y el número de pedido. Si el navegador no deja
           mover la pestaña desde el marco, queda la pantalla con el botón. */
        if (rgPagoEnCasa(d.url)) { try { window.top.location.href = d.url; } catch (e) {} }
        rgPintaUsd(d);
      };
      /* El video sube ANTES de ir a pagar: después, el donante ya se fue a la
         pasarela. Si falla, el pago sigue igual y lo puede subir desde su
         enlace de seguimiento. */
      if (!RG.video) { sigue(); return; }
      rgSubirVideo(d.ref, d.token, RG.video, function(p){ allyMsg(note, t("rg.video.subiendo").replace("{p}", p), true); })
        .then(function(){ RG.video = null; sigue(); },
              function(){ allyMsg(note, t("rg.video.fallo"), false); setTimeout(sigue, 4000); });
    })
    .catch(function(e){
      RG.enviando = false; btn.disabled = false;
      var c = e && e.message, j = e && e.datos;
      if (c === "no_disponibles" && j && j.codigos) {
        RG.lista = RG.lista.filter(function(k){ return j.codigos.indexOf(k) < 0; });
        rgGuardaLista();
        (RG.datos.regalos || []).forEach(function(r){ if (j.codigos.indexOf(r.codigo) >= 0) r.estado = "apartado"; });
        rgPintaGrid(); rgPintaLista();
        allyMsg(note, t("rg.e.nodisp").replace("{n}", j.codigos.length), false);
        return;
      }
      var clave = { campana_cerrada: "rg.e.cerrada", demasiados_regalos: "rg.e.muchos",
        demasiados_intentos: "rg.e.intentos", certificado_datos_invalidos: "rg.e.cert", correo_invalido: "rg.e.email",
        usd_no_disponible: "rg.e.usd", pasarela_no_configurada: "rg.e.pasarela",
        monto_invalido: RG.bolsa ? "rg.e.bolsa" : "rg.e.monto",
        paypal_fallo: "rg.e.paypal", paypal_no_configurado: "rg.e.paypal" }[c] || "rg.e.red";
      allyMsg(note, t(clave), false);
    });
  return false;
}

/* En dólares no hay pasarela nuestra: el dinero lo recibe la aliada. Se le
   deja al donante su número de pedido a la vista, porque es lo que tiene que
   escribir en la nota de la donación para que la emparejemos. */
/* ¿El pago en dólares es en el mismo sitio que muestra la página? */
function rgPagoEnCasa(url){
  if (!RG.incrustado || !RG.padre) return false;
  var sinWww = function(h){ return String(h).replace(/^www\./, ""); };
  try { return sinWww(new URL(url).hostname) === sinWww(new URL(RG.padre).hostname); } catch (e) { return false; }
}
function rgPintaUsd(d){
  var enCasa = rgPagoEnCasa(d.url);
  rgEl("rg-pagar").hidden = true;
  rgEl("rg-barra").hidden = true;
  var s = rgEl("rg-usd");
  s.hidden = false;
  rgEl("rg-usd-ok").innerHTML =
    '<p class="rg-usd-t">' + rgEsc(t("rg.usd.ok.t")) + '</p>' +
    '<p>' + rgEsc(t(enCasa ? "rg.usd.ok.casa" : "rg.usd.ok.p").replace("{usd}", rgUSD(d.total_usd)).replace("{a}", d.aliada).replace("{ref}", d.ref)) + '</p>' +
    '<p class="rg-ref">' + rgEsc(d.ref) + '</p>' +
    '<p class="rg-usd-acc"><a class="btn btn-g" href="' + rgEsc(d.url) + '" target="' + (enCasa ? '_top' : '_blank') + '" rel="noopener">' +
      rgEsc(enCasa ? t("rg.usd.pagar").replace("{usd}", rgUSD(d.total_usd)) : t("rg.usd.ir").replace("{a}", d.aliada)) + '</a> ' +
    '<a class="btn btn-o" href="' + rgEsc(d.seguimiento) + '"' + (RG.incrustado ? ' target="_blank" rel="noopener"' : '') + '>' + rgEsc(t("rg.seg.ir")) + '</a></p>';
  s.scrollIntoView({ behavior: "smooth", block: "start" });
}
/* LA TRANSFERENCIA DIRECTA (0070): los datos de la cuenta aparecen solo aquí,
   con el número del pedido, que es lo que va en el concepto. */
/* `usd` va vacío en un aporte al fondo en pesos: no tiene valor en dólares, y
   la página decía «como referencia, el pedido vale US$0» (23 dic 2026). */
function rgBancoHtml(b, ref, cop, usd){
  var fila = function(k, v, copiar){ return '<div class="rec-item"><dt>' + rgEsc(k) + '</dt><dd>' + rgEsc(v) +
    (copiar ? ' <button type="button" class="copy" data-act="rgCopiar(this)" data-v="' + rgEsc(v) + '">' + rgEsc(t("rg.banco.copiar")) + '</button>' : '') + '</dd></div>'; };
  return '<dl class="rec-list rg-banco">' +
    fila(t("rg.banco.concepto"), ref, true) + fila(t("rg.banco.valor"), cop + (lang === "es" ? " COP" : ""), false) +
    fila(t("rg.banco.banco"), b.banco, false) + fila(t("rg.banco.cuenta"), b.numero, true) +
    fila(t("rg.banco.titular"), b.titular, false) + fila("NIT", b.nit, false) +
    fila("SWIFT", b.swift, true) + fila(t("rg.banco.dirb"), b.banco_dir, false) + fila(t("rg.banco.dirt"), b.titular_dir, false) +
    '</dl><p class="rg-ayuda">' + rgEsc(t("rg.banco.ext") + (usd ? " " + t("rg.banco.ref").replace("{usd}", usd) : "")) + '</p>';
}
function rgCompHtml(url){
  return '<div class="field rg-comp"><label for="rg-comp-f">' + rgEsc(t("rg.banco.comp")) + '</label>' +
    '<input type="file" id="rg-comp-f" accept="image/jpeg,image/png,image/webp,application/pdf" data-url="' + rgEsc(url) + '" data-change="rgComprobante(this)">' +
    '<p class="rg-ayuda" id="rg-comp-m" aria-live="polite">' + rgEsc(t("rg.banco.comp.ayuda")) + '</p></div>';
}
function rgCopiar(btn){
  var v = btn.getAttribute("data-v");
  try { navigator.clipboard.writeText(v).then(function(){ btn.textContent = t("rg.banco.copiado"); }); } catch (e) {}
}
function rgComprobante(input){
  var f = input.files && input.files[0], m = rgEl("rg-comp-m");
  if (!f) return;
  if (f.size > 5 * 1048576) { m.textContent = t("rg.banco.comp.mal"); return; }
  input.disabled = true;
  fetch(input.getAttribute("data-url"), { method: "POST", headers: { "content-type": f.type }, body: f })
    .then(function(r){ if (!r.ok) throw new Error("http_" + r.status); m.textContent = t("rg.banco.comp.ok"); })
    .catch(function(){ input.disabled = false; m.textContent = t("rg.banco.comp.mal"); });
}
function rgPintaBanco(d){
  rgEl("rg-pagar").hidden = true;
  rgEl("rg-barra").hidden = true;
  var s = rgEl("rg-usd");
  s.hidden = false;
  rgEl("rg-usd-ok").innerHTML =
    '<p class="rg-usd-t">' + rgEsc(t(d.bolsa ? (rgFondo() ? "rg.fondo.banco.t" : "rg.bolsa.banco.t") : "rg.banco.t")) + '</p>' +
    '<p>' + rgEsc(t(d.bolsa ? (rgFondo() ? "rg.fondo.banco.p" : "rg.bolsa.banco.p") : "rg.banco.p").replace("{cop}", rgCOP(d.total_cop)).replace("{ref}", d.ref)) + '</p>' +
    '<p class="rg-ref">' + rgEsc(d.ref) + '</p>' +
    rgBancoHtml(d.banco, d.ref, rgCOP(d.total_cop), d.total_usd ? rgUSD(d.total_usd) : "") +
    rgCompHtml("/api/comprobante/" + encodeURIComponent(d.guia) + "?t=" + encodeURIComponent(d.aporte_token)) +
    '<p class="rg-usd-acc"><a class="btn btn-o" href="' + rgEsc(d.seguimiento) + '"' + (RG.incrustado ? ' target="_blank" rel="noopener"' : '') + '>' + rgEsc(t("rg.seg.ir")) + '</a></p>';
  s.scrollIntoView({ behavior: "smooth", block: "start" });
}
/* De vuelta de PayPal. Capturar es lo que cobra: hasta aquí, PayPal solo
   tenía la aprobación. Si se canceló, no se toca nada. */
function rgPaypalVuelta(ref, tk, cancelado){
  var sec = rgEl("rg-seguimiento"), cuerpo = rgEl("rg-seg-cuerpo");
  if (sec) { sec.hidden = false; sec.scrollIntoView({ block: "start" }); }
  if (cancelado) { RG.ppAviso = "cancelado"; rgSeguimiento(ref, tk); return; }
  if (cuerpo) cuerpo.textContent = t("rg.pp.capturando");
  fetch("/api/regalos/pedido/" + encodeURIComponent(ref) + "/paypal?t=" + encodeURIComponent(tk), { method: "POST" })
    .then(function(r){ return r.json().catch(function(){ return {}; }); })
    .then(function(j){ RG.ppAviso = j && j.ok ? "ok" : "mal"; rgSeguimiento(ref, tk); })
    .catch(function(){ RG.ppAviso = "mal"; rgSeguimiento(ref, tk); });
}
function rgPintaPagoNuevaPestana(d){
  rgEl("rg-pagar").hidden = true;
  rgEl("rg-barra").hidden = true;
  var s = rgEl("rg-usd");
  s.hidden = false;
  rgEl("rg-usd-ok").innerHTML =
    '<p class="rg-usd-t">' + rgEsc(t("rg.inc.cop.t")) + '</p>' +
    '<p>' + rgEsc(t("rg.inc.cop.p")) + '</p>' +
    '<p class="rg-usd-acc"><a class="btn btn-g" href="' + rgEsc(d.url) + '" target="_blank" rel="noopener">' + rgEsc(t("rg.inc.pagar")) + '</a></p>';
  s.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- la carta y el video ---------- */
function rgCartaCuenta(el){
  var n = el && el.parentNode && el.parentNode.querySelector(".rg-cuenta-c");
  if (n) n.textContent = el.value.length + " / 1200";
}
function rgTipoVideo(f){
  if (f.type) return f.type;
  var e = String(f.name || "").split(".").pop().toLowerCase();
  return { mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm" }[e] || "";
}
/* La duración la mide el navegador con los metadatos del archivo, sin
   reproducirlo. De 30 s a 1 min, con dos segundos de holgura en cada punta. */
function rgVideo(input){
  var f = input.files && input.files[0], caja = input.closest(".rg-video");
  var info = caja.querySelector(".rg-video-info"), quitar = caja.querySelector(".rg-quitar");
  input.value = "";
  if (!f) return;
  RG.video = null; quitar.hidden = true;
  var tipo = rgTipoVideo(f);
  if (["video/mp4", "video/quicktime", "video/webm"].indexOf(tipo) < 0) { info.textContent = t("rg.video.tipo"); return; }
  if (f.size > 90 * 1048576) { info.textContent = t("rg.video.pesado"); return; }
  info.textContent = t("rg.cargando");
  var v = document.createElement("video"), u = URL.createObjectURL(f);
  v.preload = "metadata"; v.muted = true;
  var medido = function(s){
    URL.revokeObjectURL(u);
    if (!isFinite(s) || !s) { info.textContent = t("rg.video.ilegible"); return; }
    if (s < 28 || s > 62) { info.textContent = t("rg.video.dur").replace("{s}", Math.round(s)); return; }
    RG.video = { file: f, tipo: tipo, seg: Math.round(s) };
    info.textContent = t("rg.video.listo").replace("{s}", Math.round(s)).replace("{mb}", (f.size / 1048576).toFixed(1));
    quitar.hidden = false;
  };
  v.onloadedmetadata = function(){
    if (isFinite(v.duration)) { medido(v.duration); return; }
    /* Los WebM que graba Chrome no traen la duración en la cabecera y el
       navegador dice Infinity. Pedirle un instante imposible lo obliga a
       recorrer el archivo y la duración aparece. */
    v.ondurationchange = function(){ if (isFinite(v.duration)) { v.ondurationchange = null; medido(v.duration); } };
    v.currentTime = 1e7;
  };
  v.onerror = function(){ URL.revokeObjectURL(u); info.textContent = t("rg.video.ilegible"); };
  v.src = u;
}
function rgVideoQuitar(btn){
  RG.video = null;
  var caja = btn.closest(".rg-video");
  caja.querySelector(".rg-video-info").textContent = t("rg.video.ayuda");
  btn.hidden = true;
}
/* Con XMLHttpRequest y no con fetch: fetch no informa el avance de una subida,
   y un minuto de video con mala señal puede tardar. */
function rgSubirVideo(ref, token, v, avance){
  return new Promise(function(ok, mal){
    var x = new XMLHttpRequest();
    x.open("PUT", "/api/regalos/pedido/" + encodeURIComponent(ref) + "/video?t=" + encodeURIComponent(token) + "&seg=" + v.seg);
    x.setRequestHeader("content-type", v.tipo);
    x.upload.onprogress = function(e){ if (e.lengthComputable) avance(Math.round(e.loaded * 100 / e.total)); };
    x.onload = function(){ x.status >= 200 && x.status < 300 ? ok() : mal(new Error("http_" + x.status)); };
    x.onerror = function(){ mal(new Error("red")); };
    x.send(v.file);
  });
}

/* ---------- el seguimiento de un pedido ---------- */
var RG_PASOS = ["financiado", "comprado", "despachado", "entregado"];
function rgSeguimiento(ref, tk){
  var sec = rgEl("rg-seguimiento"), cuerpo = rgEl("rg-seg-cuerpo");
  if (!sec || !cuerpo) return;
  sec.hidden = false;
  /* Con su clave de i18n: la respuesta puede llegar antes que el idioma. */
  var dice = function(k){ cuerpo.innerHTML = '<span data-i18n="' + k + '">' + rgEsc(t(k)) + '</span>'; };
  dice("rg.cargando");
  fetch("/api/regalos/pedido/" + encodeURIComponent(ref) + "?t=" + encodeURIComponent(tk))
    /* Solo un 404 es «no encontramos ese pedido»: con la base caída también se
       lo decía a quien sí lo tiene (24 dic 2026). */
    .then(function(r){ if (!r.ok && r.status !== 404) throw new Error("http_" + r.status); return r.ok ? r.json() : null; })
    .then(function(d){
      if (!d) { dice("rg.seg.no"); return; }
      RG.seg = { ref: ref, tk: tk, d: d };
      rgPintaSeg();
      rgIrASeg();
      /* Recién vuelto de pagar, el webhook puede tardar unos segundos. */
      if (d.estado === "pendiente" && d.via === "cop" && !d.canal && (RG.segIntentos || 0) < 8) {
        RG.segIntentos = (RG.segIntentos || 0) + 1;
        setTimeout(function(){ if (currentRoute === "regalos") rgSeguimiento(ref, tk); }, 4000);
      }
    })
    .catch(function(){ dice("rg.e.red"); });
}
/* Quien llega desde el correo viene a su seguimiento, no a la campaña: se le
   lleva ahí una sola vez, no en cada consulta de las que siguen. Y CON TODO
   PINTADO (23 dic 2026): con la campaña abierta, sus bloques van ENCIMA de este
   y al llegar lo empujaban más de dos mil píxeles abajo. Se espera a las dos
   respuestas y al idioma, que también cambia el alto de lo de arriba. */
function rgIrASeg(){
  if (RG.segVisto || !RG.seg || RG.pidiendo) return;
  RG.segVisto = true;
  ensureLang(LANG_PEDIDO).then(function(){ rgEl("rg-seguimiento").scrollIntoView({ block: "start" }); });
}
/* `/regalos?ver=entrega`: el enlace de «Lo que hicimos» promete las fotos y los
   videos, que quedaban dos pantallas abajo. Una vez, y con el idioma ya puesto. */
function rgVerEntrega(){
  if (RG.verVisto || verPedido() !== "entrega") return;
  RG.verVisto = true;
  ensureLang(LANG_PEDIDO).then(function(){ setTimeout(function(){ bajaA(rgEl("rg-entrega")); }, 60); });
}
function rgPintaSeg(){
  if (!RG.seg) return;
  var d = RG.seg.d, cuerpo = rgEl("rg-seg-cuerpo");
  var estado = d.estado === "pendiente" && d.pago === "rechazada" ? "fallido" : d.estado;
  var monS = d.moneda || (d.via === "usd" ? "USD" : "COP");
  var total = rgFmt(monS, monS === "EUR" ? d.total_eur : monS === "USD" ? d.total_usd : d.total_cop);
  /* Al volver de PayPal: un aporte a la bolsa no financia regalos propios. */
  var aviso = RG.ppAviso ? '<p class="rg-usd-t">' + rgEsc(t(RG.ppAviso === "ok" && d.bolsa ? "rg.fondo.pp.ok" : "rg.pp." + RG.ppAviso)) + '</p>' : '';
  var cab = aviso + '<dl class="rec-list rg-seg-cab">' +
    '<div class="rec-item"><dt>' + rgEsc(t("rg.seg.pedido")) + '</dt><dd>' + rgEsc(d.ref) + '</dd></div>' +
    '<div class="rec-item"><dt>' + rgEsc(t("rg.seg.estado")) + '</dt><dd>' + rgEsc(t("rg.pe." + estado)) + '</dd></div>' +
    '<div class="rec-item"><dt>' + rgEsc(t("rg.total")) + '</dt><dd>' + rgEsc(total) + '</dd></div>' +
    (d.guia ? '<div class="rec-item"><dt>' + rgEsc(t("rg.seg.guia")) + '</dt><dd><a href="/?g=' + encodeURIComponent(d.guia) + '#rastrea">' + rgEsc(d.guia) + '</a></dd></div>' : '') +
    (d.aliada ? '<div class="rec-item"><dt>' + rgEsc(t("rg.seg.aliada")) + '</dt><dd>' + rgEsc(d.aliada) + '</dd></div>' : '') +
    (d.canal ? '<div class="rec-item"><dt>' + rgEsc(t("rg.seg.canal")) + '</dt><dd>' + rgEsc(t("rg.seg.c." + d.canal)) + '</dd></div>' : '') +
    '</dl>' +
    (d.banco ? rgBancoHtml(d.banco, d.ref, rgCOP(d.total_cop), d.total_usd ? rgUSD(d.total_usd) : "") : '') +
    (d.comprobante && !d.comprobante.subido ? rgCompHtml(d.comprobante.url) : '') +
    (d.aliada_url ? '<p><a class="btn btn-g" href="' + rgEsc(d.aliada_url) + '" target="_blank" rel="noopener">' + rgEsc(t("rg.usd.ir").replace("{a}", d.aliada)) + '</a></p>' : '');
  /* Un aporte a la bolsa: los niños a los que llegó su dinero, con su recorrido.
     Sin ninguno, es del fondo de La Guajira, que no se asigna a un niño con
     nombre. Se dice siempre, no solo mientras rgFondo() exista (23 dic 2026):
     al cerrar la campaña —y si este pedido llegaba antes que /api/regalos— la
     página volvía a prometer «aquí verás a qué niño llegó». Y solo si ya pagó. */
  var lista = d.bolsa ? (d.bolsa.usos || []) : (d.items || []);
  var bolsaCab = d.bolsa && (lista.length || d.estado === "pagado")
    ? '<p class="rg-seg-nota">' + rgEsc(t(lista.length ? "rg.bolsa.seg" : "rg.fondo.espera")) + '</p>' : '';
  /* Las actas de La Guajira posteriores a su pago, con la misma tarjeta del
     rastreo (entregaHTML, app.js). Sin ninguna, no se dice nada más. */
  var actas = d.bolsa && !lista.length && d.bolsa.actas || [];
  if (actas.length) bolsaCab += '<p class="rg-seg-nota">' + rgEsc(t("rg.fondo.actas")) + '</p><div class="ev-lista">' + actas.map(function(e){ return entregaHTML(e, "rg.ev."); }).join("") + '</div>';
  var items = lista.map(function(it){
    var nota = d.bolsa ? '<p class="rg-seg-nota">' + rgEsc(t("rg.bolsa.uso").replace("{m}", rgFmt(monS, it.monto))) + '</p>' : "";
    if (it.resultado === "sustituido") nota = '<p class="rg-seg-nota">' + rgEsc(t("rg.seg.sust")) + '</p>';
    if (it.estado === "sin_cupo") nota = '<p class="rg-seg-nota">' + rgEsc(t("rg.seg.sincupo")) + '</p>';
    /* Se entregó antes de este aporte (31 dic 2026): sin decirlo, el recorrido
       mostraría «entregado» con una fecha anterior a «financiado». */
    if (it.entrega_antes && it.entregado_en) nota += '<p class="rg-seg-nota">' + rgEsc(t("rg.seg.antes").replace("{f}", rgFecha(it.entregado_en.slice(0, 10)))) + '</p>';
    var linea = RG_PASOS.map(function(p){
      var f = it[p + "_en"];
      return '<li class="' + (f ? 'is-on' : '') + '"><span>' + rgEsc(t("rg.paso." + p)) + '</span>' +
        (f ? '<span class="mu">' + rgEsc(rgFecha(f.slice(0, 10))) + (p === "entregado" && it.acta ? ' · ' + rgEsc(t("rg.seg.acta").replace("{a}", it.acta)) : '') + '</span>' : '') + '</li>';
    }).join("");
    return '<article class="rg-seg-item"><p class="rg-quien">' + (it.sin_datos ? rgEsc(t("rg.seg.sindatos"))
      : '<strong>' + rgEsc(it.nombre) + '</strong>, ' + rgEsc(rgEdad(it.edad)) +
        ' · ' + rgEsc(rgIngles() && it.deseo_en ? it.deseo_en : it.deseo_es)) + '</p>' +
      '<p class="rg-donde">' + rgEsc((rgIngles() ? it.zona_en : it.zona_es) + " · " + it.departamento) + ' · ' + rgEsc(it.codigo) + '</p>' +
      nota + (it.estado === "sin_cupo" || it.estado === "apartado" ? '' : '<ol class="rg-linea">' + linea + '</ol>') + '</article>';
  }).join("");
  cuerpo.innerHTML = cab + bolsaCab + '<div class="rg-seg-items">' + items + '</div>' + (d.bolsa ? '' : rgSegCarta(d));
}
function rgSegCarta(d){
  var m = d.mensaje, h = '<div class="rg-seg-carta"><h3 class="h-comp4">' + rgEsc(t("rg.carta.seg")) + '</h3>';
  if (m) {
    h += '<p class="rg-seg-estado is-' + rgEsc(m.estado) + '">' + rgEsc(t("rg.carta.e." + m.estado)) +
      (m.motivo ? ': ' + rgEsc(m.motivo) : '') + '</p>';
    if (m.carta) h += '<blockquote class="rg-seg-texto">' + rgEsc(m.carta) + (m.firma ? '<span class="rg-seg-firma">' + rgEsc(m.firma) + '</span>' : '') + '</blockquote>';
    if (m.video) h += '<p class="mu">' + rgEsc(t("rg.carta.convideo").replace("{s}", m.video_seg || "?")) + '</p>';
  } else {
    h += '<p class="mu">' + rgEsc(t(d.mensaje_editable ? "rg.carta.aun" : "rg.carta.no")) + '</p>';
  }
  if (d.mensaje_editable) {
    h += '<form class="ally-form rg-form" data-submit="rgSegGuardar(event)" novalidate>' +
      '<div class="field"><label for="rg-s-carta">' + rgEsc(t("rg.carta.txt")) + '</label>' +
      '<textarea id="rg-s-carta" rows="5" maxlength="1200" data-input="rgCartaCuenta(this)">' + rgEsc(m ? m.carta : "") + '</textarea>' +
      '<span class="rg-cuenta-c">' + (m ? m.carta.length : 0) + ' / 1200</span></div>' +
      '<div class="field"><label for="rg-s-firma">' + rgEsc(t("rg.carta.firma")) + '</label><input id="rg-s-firma" maxlength="80" value="' + rgEsc(m ? m.firma : "") + '"></div>' +
      '<div class="rg-video"><p class="rg-video-t">' + rgEsc(t(m && m.video ? "rg.video.cambiar" : "rg.video.t")) + '</p><div class="rg-video-acc">' +
      '<label class="btn btn-w rg-video-btn" for="rg-s-cam">' + rgEsc(t("rg.video.grabar")) + '</label>' +
      '<input type="file" id="rg-s-cam" class="sr-only" accept="video/*" capture="user" data-change="rgVideo(this)">' +
      '<label class="btn btn-w rg-video-btn" for="rg-s-arc">' + rgEsc(t("rg.video.subir")) + '</label>' +
      '<input type="file" id="rg-s-arc" class="sr-only" accept="video/mp4,video/quicktime,video/webm" data-change="rgVideo(this)">' +
      '<button type="button" class="rg-quitar" hidden data-act="rgVideoQuitar(this)">' + rgEsc(t("rg.video.quitar")) + '</button></div>' +
      '<p class="rg-video-info">' + rgEsc(t("rg.video.ayuda")) + '</p></div>' +
      (m && m.video ? '<label class="ally-check"><input type="checkbox" id="rg-s-sinvideo"> <span>' + rgEsc(t("rg.video.borrar")) + '</span></label>' : '') +
      '<button type="submit" class="btn btn-g">' + rgEsc(t("rg.carta.guardar")) + '</button>' +
      '<p class="rg-msg" id="rg-s-msg" role="status" aria-live="polite"></p></form>';
  }
  return h + '</div>';
}
function rgSegGuardar(ev){
  if (ev && ev.preventDefault) ev.preventDefault();
  var s = RG.seg, note = rgEl("rg-s-msg");
  if (!s || RG.enviando) return false;
  var sin = rgEl("rg-s-sinvideo");
  RG.enviando = true;
  allyMsg(note, t("rg.enviando.carta"), true);
  fetch("/api/regalos/pedido/" + encodeURIComponent(s.ref) + "/mensaje?t=" + encodeURIComponent(s.tk), {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ carta: rgEl("rg-s-carta").value, firma: rgEl("rg-s-firma").value, quitar_video: !!(sin && sin.checked && !RG.video) })
  }).then(function(r){ if (!r.ok) throw new Error("http_" + r.status); })
    .then(function(){
      if (!RG.video) return;
      return rgSubirVideo(s.ref, s.tk, RG.video, function(p){ allyMsg(note, t("rg.video.subiendo").replace("{p}", p), true); });
    })
    .then(function(){ RG.enviando = false; RG.video = null; RG.segIntentos = 99; rgSeguimiento(s.ref, s.tk); },
          function(){ RG.enviando = false; allyMsg(note, t("rg.e.red"), false); });
  return false;
}


/* ---------- EL REGALO RÁPIDO (27 nov 2026, pedido de Sebas) ----------
   Para quien quiere regalar sin entender de tecnología: cuántos niños, nombre y
   correo, y a pagar. La página escoge con la misma regla del botón «escoge por
   mí»: quien lleva más tiempo esperando. Sin certificado, carta ni video aquí
   —la carta se puede escribir después desde el seguimiento—; quien los quiera,
   tiene el formulario completo a un clic. La forma de pago es la más simple de
   cada idioma: Wompi en español, PayPal en inglés y sueco (dólares) y en
   francés (euros). */
var RG_RAPIDO_N = [1, 2, 3, 5];
function rgRapidoVia(){
  var c = (RG.datos && RG.datos.campana) || {};
  if (lang === "es") return "cop";
  if (c.paypal) return "paypal";
  return c.usd ? "usd" : "cop";
}
function rgRapidoMoneda(via){ return via === "paypal" ? (lang === "fr" ? "EUR" : "USD") : via === "usd" ? "USD" : "COP"; }
function rgRapidoElegir(n){
  var mon = rgRapidoMoneda(rgRapidoVia());
  var cand = (RG.datos && RG.datos.regalos || []).filter(function(r){
    return r.estado === "disponible" && RG.lista.indexOf(r.codigo) < 0 && rgValorDe(r, mon) != null;
  });
  cand.sort(function(a, b){
    var da = a.desde || "9999", db = b.desde || "9999";
    if (da !== db) return da < db ? -1 : 1;
    /* AL AZAR ENTRE EMPATADOS (27 nov 2026, decisión de Sebas). Casi todos los
       niños se publican el mismo día, y desempatar por edad hacía que siempre
       salieran primero los de 17 años. El azar es el de la visita (`rgAzar`):
       estable mientras la persona está en la página. */
    return rgAzar(a.codigo) - rgAzar(b.codigo);
  });
  return cand.slice(0, n);
}
function rgRapido(abrir){
  RG.rapido = abrir ? (RG.rapido || { n: 1 }) : null;
  rgEl("rg-rapido").hidden = !abrir;
  rgEl("rg-rapido-cta").hidden = !!abrir;
  if (!abrir) return;
  rgRapidoPinta();
  rgEl("rg-rapido").scrollIntoView({ behavior: "smooth", block: "start" });
}
function rgRapidoN(n){ if (!RG.rapido) return; RG.rapido.n = Number(n) || 1; rgRapidoPinta(); }
function rgRapidoPinta(){
  if (!RG.rapido) return;
  var via = rgRapidoVia(), mon = rgRapidoMoneda(via), c = (RG.datos && RG.datos.campana) || {};
  rgEl("rg-rapido-n").innerHTML = RG_RAPIDO_N.map(function(n){
    var on = RG.rapido.n === n;
    return '<button type="button" class="map-fchip' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-act="rgRapidoN(' + n + ')">' +
      rgEsc(t(n === 1 ? "rg.rapido.n1" : "rg.rapido.nn").replace("{n}", n)) + '</button>';
  }).join("");
  var sel = rgRapidoElegir(RG.rapido.n);
  RG.rapido.sel = sel.map(function(r){ return r.codigo; });
  var total = 0; sel.forEach(function(r){ total += Number(rgValorDe(r, mon)) || 0; });
  RG.rapido.total = total;
  var quien = rgEl("rg-rapido-quien");
  if (!sel.length) {
    quien.innerHTML = '<p class="mu">' + rgEsc(t("rg.espera.nadie")) + '</p>';
  } else {
    quien.innerHTML = '<p class="mu">' + rgEsc(t("rg.rapido.quien")) + '</p><ul class="rg-rapido-lista">' + sel.map(function(r){
      return '<li><strong>' + rgEsc(r.nombre) + '</strong>, ' + rgEsc(rgEdad(r.edad)) + ' · ' + rgEsc(rgDeseo(r)) +
        ' <span class="mu">· ' + rgEsc(rgZona(r.zona)) + '</span></li>';
    }).join("") + '</ul>' +
    (sel.length < RG.rapido.n ? '<p class="mu">' + rgEsc(t("rg.rapido.pocos").replace("{n}", sel.length)) + '</p>' : '') +
    '<p class="rg-rapido-total">' + rgEsc(t("rg.total")) + ' <strong>' + rgEsc(rgFmt(mon, total)) + '</strong></p>';
  }
  var btn = rgEl("rg-r-pagar");
  btn.textContent = t("rg.rapido.pagar").replace("{total}", rgFmt(mon, total));
  btn.disabled = !sel.length || !!RG.enviando;
  rgEl("rg-r-como").textContent = via === "usd"
    ? t("rg.rapido.como.usd").replace("{a}", c.aliada_nombre || "") : t("rg.rapido.como." + via);
}
/* A dónde ir con el pedido ya creado: lo mismo que hace el formulario completo. */
function rgRapidoIr(d){
  if (d.canal === "paypal") {
    if (RG.incrustado) { try { window.top.location.href = d.url; return; } catch (e) {} rgPintaPagoNuevaPestana(d); return; }
    window.location.href = d.url; return;
  }
  if (d.via === "cop") {
    try { sessionStorage.setItem("gg_guia", d.guia); } catch (e) {}
    if (RG.incrustado) { rgPintaPagoNuevaPestana(d); return; }
    window.location.href = d.url; return;
  }
  if (rgPagoEnCasa(d.url)) { try { window.top.location.href = d.url; } catch (e) {} }
  rgPintaUsd(d);
}
function rgRapidoPagar(){
  if (RG.enviando || !RG.rapido) return;
  var note = rgEl("rg-r-msg");
  var nombre = rgEl("rg-r-nombre").value.trim(), email = rgEl("rg-r-email").value.trim();
  if (!RG.rapido.sel || !RG.rapido.sel.length) { allyMsg(note, t("rg.espera.nadie"), false); return; }
  if (nombre.length < 2) { allyMal(note, "rg-r-nombre", "rg.e.nombre"); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { allyMal(note, "rg-r-email", "rg.e.email"); return; }
  if (!rgEl("rg-r-priv").checked) { allyMal(note, "rg-r-priv", "rg.e.priv"); return; }
  var via = rgRapidoVia(), mon = rgRapidoMoneda(via);
  var cuerpo = {
    items: RG.rapido.sel.slice(), via: via, nombre: nombre, email: email, muro: "no",
    moneda: mon === "EUR" ? "EUR" : undefined, pagina: lang, idioma: rgIngles() ? "en" : "es",
    embajador: (function(){ try { return sessionStorage.getItem("rg-emb") || ""; } catch (e) { return ""; } })()
  };
  var btn = rgEl("rg-r-pagar");
  RG.enviando = true; btn.disabled = true;
  allyMsg(note, t("rg.enviando"), true);
  fetch("/api/regalos/pedido", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) })
    .then(function(r){ return r.json().then(function(j){ if (!r.ok) { var e = new Error(j.error || "http_" + r.status); e.datos = j; throw e; } return j; }); })
    .then(function(d){ RG.enviando = false; btn.disabled = false; rgRapidoIr(d); })
    .catch(function(e){
      RG.enviando = false; btn.disabled = false;
      var c = e && e.message, j = e && e.datos;
      /* Otro donante tomó a alguno en ese instante: se proponen otros y se avisa. */
      if (c === "no_disponibles" && j && j.codigos) {
        (RG.datos.regalos || []).forEach(function(r){ if (j.codigos.indexOf(r.codigo) >= 0) r.estado = "apartado"; });
        rgRapidoPinta(); rgPintaGrid();
        allyMsg(note, t("rg.rapido.cambio"), false);
        return;
      }
      var clave = { campana_cerrada: "rg.e.cerrada", demasiados_intentos: "rg.e.intentos", correo_invalido: "rg.e.email",
        pasarela_no_configurada: "rg.e.pasarela", paypal_fallo: "rg.e.paypal", paypal_no_configurado: "rg.e.paypal" }[c] || "rg.e.red";
      allyMsg(note, t(clave), false);
    });
}
/* Para quien prefiere escoger o pagar de otra forma: los niños propuestos pasan
   a su lista y va al formulario completo. */
function rgRapidoOtras(){
  var sel = RG.rapido && RG.rapido.sel || [];
  sel.forEach(function(k){ if (RG.lista.indexOf(k) < 0) RG.lista.push(k); });
  rgGuardaLista();
  var n = rgEl("rg-r-nombre").value.trim(), e = rgEl("rg-r-email").value.trim();
  if (n && !rgEl("rg-nombre").value) rgEl("rg-nombre").value = n;
  if (e && !rgEl("rg-email").value) rgEl("rg-email").value = e;
  rgRapido(false);
  rgPintaGrid(); rgPintaLista();
  if (sel.length) rgIrAPagar(); else rgEl("rg-catalogo").scrollIntoView({ behavior: "smooth", block: "start" });
}
