#!/usr/bin/env python3
"""Pruebas: marcar regalos como entregados con su acta, y escribirle a cada donante una sola vez (23 dic 2026).

Uso:   node ops/probar-dinero.mjs regalos-entrega

QUÉ VIGILA. Leticia se entregó el 8 dic y en el sistema sus regalos seguían en
«financiado». Para ponerlo al día se crea el acta, se pasan a «Comprado» en
lote y luego a «Entregado» con el acta, también en lote. Eso le escribe a cada
donante y no se deshace. Dos revisiones de la víspera encontraron que:
  1. El correo salía una vez por clic y decía «llegaron» de regalos sin entregar.
  2. Dos llamadas a la vez (un segundo clic, otra pestaña) mandaban lo mismo dos veces.
  3. Quien tenía varios pedidos recibía un correo por cada uno.
  4. El acta valía hasta para lo que se pidió DESPUÉS de la entrega.
  5. Se aceptaba un acta de la brigada o con fecha futura.
  6. Un lote grande se quedaba sin subpeticiones a mitad de los correos. Ahora
     el lote no manda ninguno: los manda POST /api/admin/regalos/correos.
  7. Lo que fallaba no se podía reenviar, y quien aportó a la bolsa común no
     recibía su aviso.
  8. El correo no decía cuál acta, el seguimiento mostraba la fecha del clic, y
     el formulario del acta no ofrecía un destino válido para Regalos.
La segunda ronda añadió lo que se rompe cuando algo falla (secciones 13 a 18): un
rechazo, el cupo del día, un registro que no se puede escribir, «resuelto a
mano», anular el acta que respalda la entrega, y la pantalla mientras envía.
Las secciones 19 a 21 miran que, si la familia retira la autorización con el
regalo ya pagado, el donante deje de ver los datos del niño y siga viendo su
regalo: en el seguimiento, en cada correo y en la bolsa común.
Las secciones 22 a 24 (24 dic 2026) miran los otros caminos al mismo lote: que
la pantalla avise antes de escribir si quedan regalos aparte, que no pregunte
por un lote que se va a rechazar entero, que un segundo clic no lo repita, que
el borrado vea los correos a medio enviar, y qué dice un correo que ya salió.

El Worker tiene llave de correo y le habla a un Resend DE MENTIRA que atiende
esta misma batería: `BUZON` es lo que de verdad salió, y se le puede decir a
quién rechazar. Sin llave, lo mira regalos-borrado. Todo con datos ficticios.
"""
import http.server, json, os, re, subprocess, sys, threading, time, urllib.error, urllib.request

BASE = os.environ.get("BASE", "http://localhost:8797")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-regalos-entrega")
DB = os.environ.get("DB", "givegrow-privado")
CWD = os.environ.get("CWD", os.getcwd())
WRANGLER = os.environ.get("WRANGLER", "npx wrangler").split()
if not os.environ.get("PUERTO_RESEND"):
    sys.exit("Córrela con: node ops/probar-dinero.mjs regalos-entrega (él levanta el Worker apuntando al Resend de mentira)")
okc = failc = 0
BUZON, RECHAZA, CERROJO = [], set(), threading.Lock()     # RECHAZA: direcciones, o "*" para todas


class Resend(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        b = json.loads(self.rfile.read(int(self.headers.get("content-length") or 0)) or b"{}")
        para = (b.get("to") or [""])[0].lower()
        ok = not ({"*", para} & RECHAZA)
        time.sleep(0.03)                                  # lo que tarda la red: sin esto las carreras no se cruzan
        with CERROJO:
            BUZON.append({"para": para, "asunto": b.get("subject"), "texto": b.get("text"), "html": b.get("html"), "ok": ok})
            r = json.dumps({"id": "prueba-%d" % len(BUZON)} if ok else {"message": "rechazado (prueba)"}).encode()
        self.send_response(200 if ok else 422)
        self.send_header("content-length", str(len(r)))
        self.end_headers()
        self.wfile.write(r)

    def log_message(self, *a):
        pass


threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1", int(os.environ["PUERTO_RESEND"])), Resend).serve_forever, daemon=True).start()


def linea(ok, texto):
    global okc, failc
    if ok:
        okc += 1; print("ok     " + texto)
    else:
        failc += 1; print("NO OK  " + texto)


def sql(cmd):
    r = subprocess.run(WRANGLER + ["d1", "execute", DB, "--local", "--persist-to", PERSIST, "--json", "--command", cmd],
                       cwd=CWD, capture_output=True, text=True)
    m = re.search(r"\[\s*\{.*", r.stdout, re.S)
    if not m:
        sys.exit("SQL falló: " + (r.stderr or r.stdout)[:500])
    return json.loads(m.group(0))[-1]["results"]


def pedir(ruta, cuerpo=None, foto=None):
    cab = {"content-type": "image/jpeg" if foto else "application/json", "Origin": BASE}
    datos = foto or (json.dumps(cuerpo).encode() if cuerpo is not None else None)
    req = urllib.request.Request(BASE + ruta, data=datos, headers=cab)
    try:
        r = urllib.request.urlopen(req)
        return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"{}")
        except Exception:
            return e.code, {}


def mover(paso, codigos, **extra):
    return pedir("/api/admin/regalos/estado", dict(paso=paso, codigos=codigos, **extra))


def tanda(paso="entregado", **extra):
    return pedir("/api/admin/regalos/correos", dict(paso=paso, **extra))[1]


def terminar(paso="entregado"):
    """Lo que hace el panel: pedir tandas hasta que no quede ninguna. Devuelve
    cuántos correos salieron, y falla si no son los que recibió Resend."""
    antes, enviados, mal = len(BUZON), 0, []
    for _ in range(12):
        d = tanda(paso, saltar=mal)
        enviados += d.get("correos") or 0
        mal += (d.get("correos_fallidos") or []) + (d.get("correos_sin_cupo") or [])
        if d.get("correos_sin_cupo") or not d.get("correos") or not d.get("correos_pendientes"):
            break
    salidos = len([m for m in BUZON[antes:] if m["ok"]])
    if salidos != enviados:
        linea(False, "el panel dice %d correos y Resend recibió %d" % (enviados, salidos))
    return enviados


HERMANO = "(en el mismo correo de "
CODIGO = open("worker.js", encoding="utf-8").read()
TOPE = int(re.search(r"const CORREO_TOPE_DIA = (\d+)", CODIGO).group(1))
# La pantalla en Node: cualquier elemento acepta lo que sea, y las tandas
# contestan lo que diga `guion`.
PANEL = r"""
const els = {}, v = { apagado: {} };
const mudo = () => new Proxy(function () {}, { set: (t, k, x) => (t[k] = x, true), apply: () => mudo(),
  get: (t, k) => k in t ? t[k] : k === Symbol.toPrimitive ? () => "" : mudo() });
const el = (id) => els[id] || (els[id] = mudo());
const document = mudo(), oye = {}; document.getElementById = el;
document.addEventListener = (t, f) => (oye[t] = oye[t] || []).push(f);
let guion, frena = null, acepta = true, frescas = null;
const fetch = (url, o) => {
  if (url === "/api/admin/regalos/estado") { v.cuerpo = JSON.parse(o.body); v.lotes = (v.lotes || 0) + 1; return Promise.resolve(frena).then(() => ({ ok: true, status: 200, text: () => Promise.resolve(JSON.stringify({ movidos: 1, correos_pendientes: 11 })) })); }
  if (url === "/api/admin/regalos" && frescas) return Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(JSON.stringify({ actas: frescas, egresos: [], avisos: {} })) });
  if (url !== "/api/admin/regalos/correos") return new Promise(() => {});
  v.durante.push(el("b-paso").disabled); v.saltar.push(JSON.parse(o.body).saltar);
  const d = JSON.stringify(guion.shift());
  return Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(d) });
};
const c = require("vm").createContext({ document, fetch, window: mudo(), history: mudo(), location: { hash: "" }, confirm: (t) => (v.pregunta = t, v.preguntas = (v.preguntas || 0) + 1, acepta) });
require("vm").runInContext(require("fs").readFileSync(0, "utf8"), c);
c.D = { avisos: {} };
const ronda = async (...tandas) => {
  guion = tandas; v.durante = []; v.saltar = [];
  c.enviarAvisos("entregado", 12);
  while (c.ENVIANDO) await new Promise((s) => setTimeout(s, 5));
  return el("m-envio").textContent;
};
(async () => {
  for (const p of ["comprado", "despachado", "entregado"]) { el("l-paso").value = p; c.ponerEnviando(true); v.apagado[p] = el("b-paso").disabled; }
  v.sin_llave = await ronda({ correos: 0, correos_simulados: 6, correos_pendientes: 5 });
  v.texto = await ronda({ correos: 5, correos_fallidos: ["RG-2026-009799"], correos_pendientes: 6 }, { correos: 6, correos_pendientes: 1 }, { correos: 0, correos_pendientes: 1 });
  v.despues = el("b-paso").disabled;
  /* Una sola ronda: dos actas de Leticia, un regalo por entregar y otro aparte. */
  const nino = (codigo, estado, ref, dia) => ({ codigo, estado, zona_id: "leticia", comunidad: "", pedido_ref: ref, pedido_dia: dia, bolsa_donantes: [] });
  const actas = [{ numero: "AE-2026-000002", fecha: "2026-12-20", sector: "Leticia", lugar: "", regalos: 0 }, { numero: "AE-2026-000001", fecha: "2026-12-08", sector: "Leticia", lugar: "", regalos: 0 }];
  c.D = { avisos: {}, categorias: [], egresos: [], pedidos: [], actas, zonas: [{ id: "leticia", nombre_es: "Leticia", fecha_entrega: "2026-12-08" }],
    ninos: [nino("LET-0001", "comprado", "RG-2026-000001", "2026-11-20"), nino("LET-0002", "financiado", "RG-2026-000002", "2026-12-15")] };
  c.cargar = () => Promise.resolve();
  const { durante, saltar } = v;
  v.actas = []; v.marcada = [];
  const lote = async (irA) => {
    irA(); guion = [{ correos: 11, correos_pendientes: 0 }]; v.durante = []; v.saltar = [];
    v.actas.push(el("l-acta-sel").value); v.marcada.push(el("l-despues").checked);
    c.aplicarPaso(); for (let i = 0; i < 20; i++) await new Promise((s) => setTimeout(s, 5));
    return { pregunta: v.pregunta, tandas: v.saltar.length, dice: el("m-envio").textContent, queda: el("l-despues").checked };
  };
  v.lote1 = await lote(() => c.irASigue("por_entregar", "leticia"));
  c.D.ninos[0].estado = "entregado"; c.D.ninos[1].estado = "comprado";
  v.lote2 = await lote(() => { c.F.estado = "posterior"; c.marcarFiltrados(); c.pasoComun(); });
  /* Los otros caminos al mismo lote (sección 22). */
  const espera = async () => { for (let i = 0; i < 20; i++) await new Promise((s) => setTimeout(s, 5)); };
  const clic = (id, dato, valor) => oye.click.forEach((f) => f({ target: { id, closest: (s) => s === "[" + dato + "]" ? { getAttribute: () => valor } : null } }));
  const escoge = (id, x) => { const k = typeof x === "boolean" ? "checked" : "value"; el(id)[k] = x;
    oye.change.forEach((f) => f({ target: { id, [k]: x, hasAttribute: () => false } })); };
  const mira = () => ({ marcada: el("l-despues").checked, paso: el("l-paso").value, dice: el("m-lote").textContent });
  /* Como al cargar: esos niños, esa selección, ese acta. Sin selección, por el filtro «Comprado». */
  const poner = (ninos, sel, acta) => {
    c.D.ninos = ninos; c.D.avisos = {}; c.SEL = {}; (sel || []).forEach((k) => { c.SEL[k] = true; });
    c.F.zona = ""; c.F.estado = "comprado"; el("l-paso").value = sel ? "entregado" : "comprado"; c.limpiarDocumentos(); el("m-lote").textContent = "";
    if (acta) el("l-acta-sel").value = acta;
    v.preguntas = v.lotes = 0; v.pregunta = ""; v.durante = []; v.saltar = []; guion = [{ correos: 11, correos_pendientes: 0 }];
  };
  const aplica = async () => { c.aplicarPaso(); await espera(); return { pregunta: v.pregunta, preguntas: v.preguntas, lotes: v.lotes, tandas: v.saltar.length, ...mira() }; };
  const A = nino("LET-0001", "comprado", "RG-2026-000001", "2026-11-20"), T1 = nino("LET-0002", "comprado", "RG-2026-000002", "2026-12-14"),
    T2 = nino("LET-0003", "financiado", "RG-2026-000003", "2026-12-17"), T3 = nino("LET-0004", "comprado", "RG-2026-000004", "2026-12-17"), AE8 = "AE-2026-000001", AE20 = "AE-2026-000002";
  acepta = false; v.otros = {}; const o = v.otros;
  poner([A, T2]); clic("b-todos"); o.filtro = mira();
  escoge("l-despues", false); o.quitada = mira(); clic("b-todos"); escoge("l-paso", "comprado"); escoge("l-paso", "entregado"); o.respeta = mira();
  o.ojo = await aplica();
  poner([A]); clic("b-todos"); o.nada = mira(); escoge("l-despues", true); clic("b-todos"); o.puesta = mira();
  poner([A, T2], ["LET-0001"]); el("l-paso").value = "comprado"; escoge("l-paso", "entregado"); o.paso = mira();
  poner([A, T2]); c.D.avisos = { entregado: { listos: 5, pedidos: [] } }; clic("", "data-avisos", "entregado"); o.pendientes = v.pregunta;
  poner([A]); c.D.avisos = { entregado: { listos: 5, pedidos: [] } }; clic("", "data-avisos", "entregado"); o.pendientes_sin = v.pregunta;
  poner([A], ["LET-0001"], AE20); o.otra_fecha = (await aplica()).pregunta;
  poner([A], ["LET-0001"], AE8); o.su_fecha = (await aplica()).pregunta;
  acepta = true;
  poner([A, T1, T3], ["LET-0002", "LET-0004"], AE8); o.ninguno = await aplica();
  /* «Llegaron en esa misma entrega»: solo sale con uno tardío, y escoge el acta del 8. */
  poner([A, T1, T3], ["LET-0001"]); c.pintarExtrasPaso(); const sinTardios = el("x-misma").hidden;
  poner([A, T1, T3], ["LET-0002", "LET-0004"]); c.pintarExtrasPaso(); const conTardios = el("x-misma").hidden;
  escoge("l-misma", true); const suActa = el("l-acta-sel").value;
  o.misma = Object.assign(await aplica(), { sinTardios, conTardios, suActa, cuerpo: v.cuerpo, despues: el("l-misma").checked });
  poner([A, T1, T3], ["LET-0001"], AE8); await aplica(); o.normal = v.cuerpo;
  poner([A, T2], ["LET-0003"], AE20); o.sin_comprar = await aplica();
  c.D.actas.push({ numero: "AE-2026-000003", fecha: "2026-12-15", sector: "Leticia", lugar: "", regalos: 0 });
  poner([T1, T3], ["LET-0002", "LET-0004"], "AE-2026-000003"); o.parte = await aplica();
  acepta = false; poner([T1, T3], ["LET-0002", "LET-0004"], "AE-2026-000003"); o.cancela = await aplica(); escoge("l-acta-sel", AE20); o.la_buena = await aplica(); acepta = true;
  /* Escrita a mano: una recién registrada, que la lista todavía no trae, y una que no existe. */
  frescas = c.D.actas.concat({ numero: "AE-2026-000004", fecha: "2026-12-15", sector: "Leticia", lugar: "", regalos: 0 });
  for (const [k, numero] of [["a_mano", "ae-2026-000004"], ["no_esta", "AE-2026-000099"]]) {
    poner([T1, T3], ["LET-0002", "LET-0004"], "otro"); el("l-acta").value = numero; o[k] = await aplica();
  }
  frescas = null;
  const B = Object.assign(nino("LET-0005", "comprado", null, null), { bolsa_donantes: [{ ref: "RG-2026-000005", dia: "2026-12-14" }] });
  poner([A, B]); clic("b-todos"); o.bolsa = { ...mira(), sel: Object.keys(c.SEL) };
  o.doble = {};
  for (const paso of ["comprado", "entregado"]) {
    poner([paso === "comprado" ? T2 : A], [paso === "comprado" ? "LET-0003" : "LET-0001"], AE8); el("l-paso").value = paso; el("l-despues").checked = true; el("m-eliminar").textContent = "Falta: 3";
    let suelta; frena = new Promise((s) => { suelta = s; });
    c.aplicarPaso(); c.aplicarPaso(); el("l-paso").value = "publicar"; c.pintarExtrasPaso(); const apagado = el("b-paso").disabled; el("l-paso").value = paso;
    suelta(); await espera(); frena = null;
    o.doble[paso] = [apagado, v.preguntas, v.lotes, el("b-paso").disabled, el("m-eliminar").textContent];
  }
  Object.assign(v, { durante, saltar });
  console.log(JSON.stringify(v));
})();
"""


def bitacora(paso="entregado"):
    return sql("SELECT id, guia, para, COALESCE(asunto, '') AS asunto, resultado FROM correos WHERE etiqueta = 'regalos-%s' ORDER BY id" % paso)


def salieron(filas):
    """Los correos de verdad: la fila de un hermano no es otro correo."""
    return [f for f in filas if f["resultado"] == "enviado" and not f["asunto"].startswith(HERMANO)]


def por_pedido(filas):
    n = {}
    for f in filas:
        n[f["guia"]] = n.get(f["guia"], 0) + 1
    return n


def texto(filas, ref, paso="entregado"):
    """El texto no se guarda (Ley 1581): abrir el correo en Sistema › Correos lo vuelve a armar."""
    ids = [f["id"] for f in filas if f["guia"] == ref and f["resultado"] == "enviado"]
    d = pedir("/api/admin/correo/%d" % ids[-1])[1] if ids else {}
    m = (d.get("previa") or [{}])[0]
    return m.get("asunto") or "", m.get("texto") or ""


def avisos(paso="entregado"):
    return (pedir("/api/admin/regalos")[1].get("avisos") or {}).get(paso) or {}


def hoy(clave):
    """Cuántos hay en esa cola de «Hoy» (None si no está)."""
    return {x.get("clave"): x.get("n") for x in pedir("/api/admin/salud")[1].get("cola") or []}.get(clave)


# --- siembra -----------------------------------------------------------------
# Leticia, con dos comunidades y un acta del 8 dic. Los pedidos:
#   01–03  UNA persona con tres pedidos (el correo escrito distinto), en español
#   04     otra, en español; 05–06, la misma persona, en inglés
#   07–12  seis personas con uno cada una
#   13     un niño en Leticia y otro en Uribia, que se entrega después
#   14     un aporte a la bolsa común que pagó un niño de Leticia
#   15     pedido el 8 dic a las 11:30 p. m. de Colombia: es del día de la entrega
#   16     pedido el 9 dic a las 12:30 a. m., de la persona de 01–03: es posterior
# Más un niño que pagó una empresa y uno publicado que nadie escogió.
R = ["RG-2026-0097%02d" % i for i in range(1, 17)]
MIXTO, BOLSA, MISMO_DIA, POSTERIOR = R[12], R[13], R[14], R[15]
TOK = {ref: "%032x" % (0xC0DE00 + i) for i, ref in enumerate(R)}
ALFA, BETA = "Comunidad Alfa Ficticia", "Comunidad Beta Ficticia"
quien = {R[0]: ("donante1@example.com", "es"), R[1]: ("Donante1@Example.com", "es"), R[2]: ("DONANTE1@example.com", "es"),
         R[3]: ("donante4@example.com", "es"), R[4]: ("donante4@example.com", "en"), R[5]: ("donante4@example.com", "en"),
         MIXTO: ("donante13@example.com", "es"), BOLSA: ("bolsa@example.com", "es"),
         MISMO_DIA: ("donante15@example.com", "es"), POSTERIOR: ("donante1@example.com", "es")}
for i in range(6, 12):
    quien[R[i]] = ("donante%d@example.com" % (i + 1), "es")
creado = {MISMO_DIA: "2026-12-09 04:30:00", POSTERIOR: "2026-12-09 05:30:00"}

ninos, regalos, items, codigos = [], [], [], {}
k = 9700


def nino(zona, comunidad, ref=None, estado="financiado", via="cop"):
    global k
    k += 1
    cod = ("LET" if zona == "leticia" else "URI") + "-%04d" % k
    ninos.append("(%d, 'navidad-2026', '%s', '%s', 'Niño Ficticio %d', 'Pila%d', 8, 'nino', %s, 'Acudiente Ficticio', 1, 0)"
                 % (k, zona, cod, k, k, "'%s'" % comunidad if comunidad else "NULL"))
    regalos.append("(%d, %d, 'navidad-2026', '%s', '%s', 'juguete', 'Un balón ficticio %d', '%s', %s, %s, %s)"
                   % (k, k, zona, cod, k, estado, "'%s'" % ref if ref else "NULL", "'%s'" % via if via else "NULL",
                      "NULL" if estado == "publicado" else "'%s'" % creado.get(ref, "2026-11-20 15:00:00")))
    if ref:
        items.append("('%s', %d, 60000, 20, 'financiado')" % (ref, k))
        codigos.setdefault(ref, []).append(cod)
    return cod


alfa, beta = [], []
for ref in R[:12]:
    alfa.append(nino("leticia", ALFA, ref))
    beta.append(nino("leticia", BETA, ref))
LET_MIX = nino("leticia", ALFA, MIXTO); alfa.append(LET_MIX)
URI_MIX = nino("uribia", None, MIXTO)
LET_DIA = nino("leticia", ALFA, MISMO_DIA); alfa.append(LET_DIA)
LET_TARDE = nino("leticia", ALFA, POSTERIOR); alfa.append(LET_TARDE)
LET_BOLSA = nino("leticia", BETA, None, via="fondo"); ID_BOLSA = k; beta.append(LET_BOLSA)   # el vínculo vive en regalo_bolsa_usos
beta.append(nino("leticia", BETA, None, via="empresa"))                                      # sin pedido: no hay a quién escribirle
LET_PUB = nino("leticia", ALFA, None, estado="publicado", via=None)
LETICIA = alfa + beta

peds = ["('%s', 'navidad-2026', '%s', 'cop', 'pagado', 120000, 'Donante Ficticio', '%s', '%s', '%s', '%s', %d)"
        % (ref, TOK[ref], quien[ref][0], quien[ref][1], creado.get(ref, "2026-11-20 15:00:00"), creado.get(ref, "2026-11-20 15:00:00"), ref == BOLSA)
        for ref in R]
sql("UPDATE regalo_categorias SET valor_cop = 60000, valor_usd = 20 WHERE id = 'juguete'; "
    "UPDATE regalo_zonas SET fecha_entrega = '2026-12-08' WHERE id = 'leticia'; "
    "INSERT INTO regalo_ninos (id, campana_id, zona_id, codigo, nombre, nombre_publico, edad, genero, comunidad, acudiente_nombre, autoriza_datos, autoriza_foto) VALUES "
    + ", ".join(ninos) + "; "
    "INSERT INTO regalo_pedidos (ref, campana_id, token, via, estado, total_cop, nombre, email, idioma, creado_en, pagado_en, bolsa) VALUES " + ", ".join(peds) + "; "
    "INSERT INTO regalos (id, nino_id, campana_id, zona_id, codigo, categoria_id, deseo_es, estado, pedido_ref, via, financiado_en) VALUES "
    + ", ".join(regalos) + "; "
    "INSERT INTO regalo_pedido_items (pedido_ref, regalo_id, valor_cop, valor_usd, resultado) VALUES " + ", ".join(items) + "; "
    "UPDATE regalos SET financiado_por = 'bolsa' WHERE id = %d; "
    "INSERT INTO regalo_bolsa_usos (regalo_id, pedido_ref, moneda, monto, creado_por, creado_en) VALUES (%d, '%s', 'COP', 60000, 'prueba', '2026-11-25 15:00:00'); "
    "UPDATE regalo_pedidos SET bolsa_usado = 60000 WHERE ref = '%s'; "
    # Un acta de la brigada, otra de Regalos con fecha futura (escritas directo:
    # el formulario ya no deja crear la futura) y las de dos entregas posteriores.
    "INSERT INTO entregas (numero, destino_id, sector, fecha, resumen, creada_por) VALUES "
    "('AE-2026-009790', 'brigada-emergencia-2026-08', 'Pereira', '2026-08-26', 'Kits ficticios', 'prueba'), "
    "('AE-2026-009791', 'navidad-2026', 'Leticia', date('now', '+30 days'), 'Regalos ficticios', 'prueba'), "
    "('AE-2026-009792', 'navidad-2026', 'Uribia', '2026-12-20', 'Regalos ficticios', 'prueba'), "
    "('AE-2026-009793', 'navidad-2026', 'Leticia', '2026-12-20', 'Regalos ficticios, segunda ronda', 'prueba')"
    % (ID_BOLSA, ID_BOLSA, BOLSA, BOLSA))
linea(len(LETICIA) == 29, "sembrados 29 regalos financiados de Leticia en 16 pedidos (%d)" % len(LETICIA))

print("\n== 1. el acta de Regalos tiene destino propio y no queda como «de nadie» ==")
st, d = pedir("/api/admin/aportes?meta=1&por=1")
ids = [x.get("id") for x in ((d.get("opciones") or {}).get("destinos_actas") or [])]
linea("navidad-2026" in ids, "el formulario del acta ofrece «navidad-2026» como destino (%s)" % ids)
st, d = pedir("/api/admin/entrega", {"destino_id": "navidad-2026", "sector": "Leticia", "lugar": "Amazonas",
                                     "fecha": "2026-12-08", "resumen": "Regalos de Navidad, fichas ficticias",
                                     "recibido_por": "Coordinación de la fundación aliada"})
ACTA = d.get("numero")
linea(st == 200 and ACTA and d.get("aviso") is None,
      "registrar el acta con destino navidad-2026 no dice «no va a aparecerle a ningún donante» (%s %s)" % (ACTA, d.get("aviso")))
# Un JPEG de un píxel: el servidor lo recorre para quitarle los metadatos.
FOTO = bytes.fromhex("ffd8" + "ffdb004300" + "01" * 64 + "ffc0000b0800010001010111" + "00" + "ffc400140001" + "00" * 15 + "03"
                     + "ffc400141001" + "00" * 16 + "ffda0008010100003f0037" + "ffd9")
st, d = pedir("/api/admin/entrega/%s/foto?alt=Acta%%20ficticia" % ACTA, foto=FOTO)
st2, d2 = pedir("/api/admin/entrega/%s/publicar" % ACTA, {"publicar": True})
linea(st == 200 and st2 == 200 and d2.get("publicada") and d2.get("aviso") is None,
      "con su foto se publica, y tampoco ahí dice que no le aparece a nadie (%s %s %s)" % (st, st2, d2.get("aviso") or d2.get("ayuda")))
linea(hoy("actas_sin_donante") == 0, "publicada, no sale en «Actas que no le aparecen a nadie» (%s)" % hoy("actas_sin_donante"))
st, d = pedir("/api/admin/entrega/%s/publicar" % ACTA, {"publicar": False})
st, d = pedir("/api/admin/regalos")
nums = [a["numero"] for a in d.get("actas", [])]
linea(ACTA in nums and "AE-2026-009790" not in nums, "la lista de /admin/regalos trae el acta de Regalos y no la de la brigada (%s)" % nums)
dias = {n["codigo"]: n.get("pedido_dia") for n in d.get("ninos", [])}
linea(dias.get(LET_DIA) == "2026-12-08" and dias.get(LET_TARDE) == "2026-12-09",
      "y el día colombiano de cada pedido, para apartar los posteriores (%s / %s)" % (dias.get(LET_DIA), dias.get(LET_TARDE)))

print("\n== 2. «Comprado» en lote: no escribe a nadie, y acepta el posterior ==")
st, d = mover("comprado", LETICIA)
linea(st == 200 and d.get("movidos") == 29 and "correos_pendientes" not in d and not bitacora(),
      "29 pasan a comprado, sin correos (%s %s)" % (st, d.get("movidos")))

print("\n== 3. «Entregado» exige un acta de Regalos de una entrega que ya pasó ==")
st, d = mover("entregado", LETICIA)
linea(st == 400 and d.get("error") == "acta_requerida", "sin acta: 400 acta_requerida (%s %s)" % (st, d.get("error")))
st, d = mover("entregado", LETICIA, entrega="AE-2026-009790")
linea(st == 409 and d.get("error") == "acta_de_otro_destino", "con el acta de la brigada: 409 acta_de_otro_destino (%s %s)" % (st, d.get("error")))
st, d = mover("entregado", LETICIA, entrega="AE-2026-009791")
linea(st == 409 and d.get("error") == "acta_fecha_futura", "con un acta de fecha futura: 409 acta_fecha_futura (%s %s)" % (st, d.get("error")))
st, d = mover("entregado", LETICIA, entrega="AE-2026-999999")
linea(st == 404 and d.get("error") == "acta_no_encontrada", "con un acta que no existe: 404 (%s %s)" % (st, d.get("error")))
n = sql("SELECT COUNT(*) AS n FROM regalos WHERE estado = 'entregado'")[0]["n"]
linea(n == 0, "y ningún regalo se movió (%d)" % n)

print("\n== 4. el lote mueve, dice cuántos donantes quedan por avisar y no manda nada ==")
st, d = mover("entregado", alfa, entrega=ACTA)
mal = d.get("rechazados") or {}
linea(st == 200 and d.get("movidos") == 14 and list(mal) == [LET_TARDE],
      "Alfa: 14 movidos y uno no, el del pedido posterior al acta (%s %s)" % (d.get("movidos"), list(mal)))
linea(POSTERIOR in mal.get(LET_TARDE, "") and "9 de diciembre de 2026, posterior a la entrega del 8 de diciembre de 2026" in mal.get(LET_TARDE, "")
      and "Si la entrega fue OTRO día" in mal.get(LET_TARDE, "") and "no registres un acta con otra fecha" in mal.get(LET_TARDE, ""), "con su motivo y qué hacer (%s)" % mal.get(LET_TARDE))
linea(d.get("correos_pendientes") == 1 and d.get("correos_esperan") == 13,
      "Alfa: un donante por avisar, el del mismo 8 dic; 13 pedidos esperan su último regalo (%s / %s)" % (d.get("correos_pendientes"), d.get("correos_esperan")))
linea(any("borrador" in a for a in (d.get("avisos") or [])), "avisa que el acta sigue en borrador (%s)" % d.get("avisos"))
# Un aporte de noviembre que se asignó a este niño el 14 dic: el donante leería
# «financiado 14, entregado 8». Cuenta el día de la asignación, no el del aporte.
sql("UPDATE regalo_bolsa_usos SET creado_en = '2026-12-14 15:00:00' WHERE regalo_id = %d" % ID_BOLSA)
st, d = mover("entregado", [LET_BOLSA], entrega=ACTA)
m = (d.get("rechazados") or {}).get(LET_BOLSA, "")
linea(st == 200 and d.get("movidos") == 0 and "bolsa común es del 14 de diciembre de 2026, posterior a la entrega del 8" in m, "lo que la bolsa pagó después de la entrega tampoco pasa, y lo dice (%s)" % m)
linea(d.get("avisos") == [], "si no se movió nada, no pide publicar el acta (%s)" % d.get("avisos"))
b = [x.get("bolsa_donantes") for x in pedir("/api/admin/regalos")[1].get("ninos", []) if x["codigo"] == LET_BOLSA]
linea(bool(b and b[0]) and b[0][0].get("dia") == "2026-12-14", "y la pantalla recibe ese día, para apartarlo (%s)" % b)
sql("UPDATE regalo_bolsa_usos SET creado_en = '2026-11-25 15:00:00' WHERE regalo_id = %d" % ID_BOLSA)
st, d = mover("entregado", beta, entrega=ACTA)
linea(st == 200 and d.get("movidos") == 14, "Beta: 14 movidos (%s)" % d.get("movidos"))
linea(d.get("correos_pendientes") == 11 and d.get("correos_esperan") == 1,
      "Beta: 14 pedidos completos de 11 donantes (correo e idioma), y el mixto espera (%s / %s)" % (d.get("correos_pendientes"), d.get("correos_esperan")))
linea(not bitacora(), "y ningún correo salió con el lote (%d)" % len(bitacora()))
a = avisos()
linea(a.get("listos") == 11 and len(a.get("pedidos") or []) == 14 and a.get("esperan") == 1 and a.get("en_curso") == 0,
      "el panel los cuenta igual al recargar (%s)" % {x: a.get(x) for x in ("listos", "esperan", "en_curso")})
linea(hoy("regalos_avisos_pendientes") == 11, "y «Hoy» también, por si se cierra la pestaña antes de enviarlos (%s)" % hoy("regalos_avisos_pendientes"))

print("\n== 5. una reserva vieja no bloquea y una fresca sí ==")
sql("INSERT INTO correos (etiqueta, para, guia, resultado, intento_en) VALUES "
    "('regalos-entregado', 'donante7@example.com', '%s', 'reservado', datetime('now', '-31 minutes')), "
    "('regalos-entregado', 'donante8@example.com', '%s', 'reservado', datetime('now', '-5 minutes'))" % (R[6], R[7]))
a = avisos()
linea(a.get("listos") == 10 and a.get("en_curso") == 1, "la fresca sale de la lista y se dice que está en curso; la vieja no (%s / %s)" % (a.get("listos"), a.get("en_curso")))
n = terminar()
f = bitacora()
linea(n == 10 and len(salieron(f)) == 10, "salen 10 correos (%d, %d en la bitácora)" % (n, len(salieron(f))))
linea([x["resultado"] for x in f if x["guia"] == R[6]] == ["enviado"], "el de la reserva vieja salió, y su reserva ya no está")
linea([x["resultado"] for x in f if x["guia"] == R[7]] == ["reservado"], "el de la reserva fresca no salió")
sql("UPDATE correos SET intento_en = datetime('now', '-31 minutes') WHERE resultado = 'reservado'")
linea(terminar() == 1, "media hora después, sí")

print("\n== 6. dos llamadas a la vez: un correo por donante y una fila por pedido ==")
# Desde cero cada vez, y la última con seis llamadas: sin la reserva de
# regalosAvisarGrupo, una vuelta de dos a veces pasa por suerte.
for llamadas in (2, 2, 6):
    # Una dirección que ya había fallado: al salir bien, deja de contar.
    sql("DELETE FROM correos_resueltos; DELETE FROM correos; "
        "INSERT INTO correos (etiqueta, para, asunto, guia, resultado, error) VALUES ('regalos-entregado', 'donante1@example.com', 'x', '%s', 'fallo', 'prueba')" % R[1])
    juntos, res, marca = threading.Barrier(llamadas), [None] * llamadas, len(BUZON)

    def pulsar(i):
        juntos.wait()
        res[i] = tanda()
    hilos = [threading.Thread(target=pulsar, args=(i,)) for i in range(llamadas)]
    for h in hilos: h.start()
    for h in hilos: h.join()
    n = sum((r or {}).get("correos") or 0 for r in res) + terminar()
    f = [x for x in bitacora() if x["resultado"] != "fallo"]
    s, p, m = salieron(f), por_pedido(f), BUZON[marca:]
    linea(n == 11 and len(s) == 11 and len(m) == 11 and len({(x["para"], x["asunto"][:4]) for x in m}) == 11,
          "%d a la vez: 11 correos, uno por donante e idioma (%d, %d en la bitácora, %d recibió Resend)" % (llamadas, n, len(s), len(m)))
    linea(len(p) == 14 and set(p.values()) == {1} and all(x["resultado"] == "enviado" for x in f),
          "%d a la vez: 14 pedidos con una fila cada uno, y ninguna reserva suelta (%d, máx %s)" % (llamadas, len(p), max(p.values() or [0])))
linea(tanda().get("correos") == 0, "y otra llamada no manda nada")
linea(hoy("correos_fallidos") == 0 and pedir("/api/admin/correos?estado=por_atender")[1].get("total") == 0,
      "el fallo de antes ya no cuenta en «Hoy» ni en Sistema › Correos (%s)" % (
          sql("SELECT c.etiqueta, c.guia, c.error FROM correos c WHERE c.resultado = 'fallo' AND c.id NOT IN (SELECT correo_id FROM correos_resueltos)") or 0))
f = bitacora()
linea(MIXTO not in por_pedido(f) and POSTERIOR not in por_pedido(f), "ni el mixto ni el posterior recibieron «Tus regalos llegaron»")
linea([x["para"] for x in f if x["guia"] == BOLSA] == ["bolsa@example.com"], "quien aportó a la bolsa común sí, en su correo")

print("\n== 7. lo que dice el correo ==")
asunto, t = texto(f, R[0])
enlaces = [ref for ref in R if "rg=%s&rt=%s" % (ref, TOK[ref]) in t]
linea(asunto == "Tus regalos llegaron · 3 pedidos" and enlaces == R[:3],
      "tres pedidos de una persona: un correo, con el seguimiento de los tres (%s · %s)" % (asunto, enlaces))
linea(all("(%s) · pedido %s" % (cod, ref) in t for ref in R[:3] for cod in codigos[ref]) and t.count(ACTA) == 1,
      "cada regalo dice de qué pedido es, y el acta va una vez")
linea(LET_TARDE not in t, "sin el regalo que pidió después de la entrega")
linea(sorted(x["asunto"] for x in f if x["guia"] in R[1:3] and x["resultado"] == "enviado") == [HERMANO + R[0] + ")"] * 2,
      "los otros dos pedidos quedan en la bitácora «en el mismo correo de %s»" % R[0])
linea(texto(f, R[1]) == (asunto, t), "y al abrirlos se ve ese mismo correo")
m = [x for x in BUZON[marca:] if x["para"] == "donante1@example.com"][0]
linea(m["asunto"] == asunto and t.strip() in m["texto"] and all("rg=%s&amp;rt=%s" % (ref, TOK[ref]) in m["html"] for ref in R[:3]) and ACTA in m["html"],
      "que es el que recibió Resend, y su versión con formato lleva lo mismo")
asunto, t = texto(f, R[4])
linea(asunto == "Your gifts were delivered · 2 orders" and "Follow each order:" in t and "order " + R[5] in t and "with delivery record " + ACTA in t and R[3] not in t,
      "en inglés igual, sin mezclar el pedido en español de la misma persona (%s)" % asunto)
linea(all("rg=%s&rt=%s&lang=en#regalos" % (ref, TOK[ref]) in t for ref in R[4:6]) and "&lang=" not in texto(f, R[3])[1],
      "y su enlace abre el seguimiento en inglés; el del pedido en español, no")
asunto, t = texto(f, R[6])
linea(asunto == "Tus regalos llegaron · " + R[6] and "con el acta " + ACTA in t and all(c in t for c in codigos[R[6]]) and "· pedido" not in t,
      "con un solo pedido, el correo de siempre, con el número del acta (%s)" % asunto)
asunto, t = texto(f, BOLSA)
linea("bolsa común" in t and LET_BOLSA in t, "el de la bolsa dice que su aporte ayudó a pagar a %s" % LET_BOLSA)

print("\n== 8. lo que falló se reenvía desde Correos, una vez y con todos sus pedidos ==")
sql("DELETE FROM correos WHERE etiqueta = 'regalos-entregado' AND guia IN ('%s', '%s') AND resultado = 'enviado'; "
    "UPDATE correos SET resultado = 'fallo', error = 'prueba' WHERE etiqueta = 'regalos-entregado' AND guia = '%s'" % (R[1], R[2], R[0]))
cid = [x["id"] for x in bitacora() if x["guia"] == R[0]][0]
st, d = pedir("/api/admin/correo/%d/reenviar" % cid, {})
f = [x for x in bitacora() if x["guia"] in R[:3] and x["resultado"] == "enviado"]
linea(st == 200 and (d.get("nuevo") or {}).get("resultado") == "enviado" and len(salieron(f)) == 1 and por_pedido(f) == {ref: 1 for ref in R[:3]},
      "sale un correo por los tres pedidos (%s %s, %d filas)" % (st, d.get("error"), len(f)))
sql("INSERT INTO correos (etiqueta, para, asunto, guia, resultado, error) VALUES ('regalos-entregado', 'donante1@example.com', 'x', '%s', 'fallo', 'prueba')" % R[0])
cid2 = sql("SELECT MAX(id) AS id FROM correos")[0]["id"]
st, d = pedir("/api/admin/correo/%d/reenviar" % cid2, {})
linea(st == 409 and "ya le llegó" in (d.get("ayuda") or ""), "si ya le llegó, no se repite (%s %s)" % (st, d.get("ayuda")))

print("\n== 9. el seguimiento muestra la fecha del acta, no la del clic ==")
st, d = pedir("/api/regalos/pedido/%s?t=%s" % (R[0], TOK[R[0]]))
it = (d.get("items") or [{}])[0]
linea(str(it.get("entregado_en", "")).startswith("2026-12-08") and it.get("acta") == ACTA,
      "entregado el 8 dic, con el acta (%s %s)" % (it.get("entregado_en"), it.get("acta")))
linea(str(it.get("comprado_en", "")).startswith("2026-12-08"), "y la compra no queda después de la entrega (%s)" % it.get("comprado_en"))

print("\n== 10. re-marcar no repite nada ==")
antes = len(bitacora())
st, d = mover("entregado", LETICIA, entrega=ACTA)
linea(st == 200 and d.get("movidos") == 0 and "correos_pendientes" not in d and terminar() == 0 and len(bitacora()) == antes,
      "volver a marcar los 29: 0 movidos y ningún correo (%s)" % d.get("movidos"))
linea(sql("SELECT estado FROM regalos WHERE codigo = '%s'" % LET_PUB)[0]["estado"] == "publicado", "el publicado que nadie escogió sigue igual")

print("\n== 10b. «misma entrega»: el tardío pasa con el acta del 8, y el donante lo lee ==")
sql("UPDATE regalo_zonas SET fecha_entrega = '2026-12-07' WHERE id = 'leticia'")
st, d = mover("entregado", [LET_TARDE], entrega=ACTA, misma_entrega=True)
linea(st == 200 and d.get("movidos") == 0, "si el acta no es la del día de la entrega de su zona, ni así (%s)" % d.get("movidos"))
sql("UPDATE regalo_zonas SET fecha_entrega = '2026-12-08' WHERE id = 'leticia'")
st, d = mover("entregado", [LET_TARDE], entrega=ACTA, misma_entrega="si")
linea(st == 200 and d.get("movidos") == 0 and "Llegaron en esa misma entrega" in (d.get("rechazados") or {}).get(LET_TARDE, ""), "sin la casilla de verdad no pasa, y dice cómo")
st, d = mover("entregado", [LET_TARDE], entrega=ACTA, misma_entrega=True)
linea(st == 200 and d.get("movidos") == 1 and terminar() == 1, "con ella sí, y sale su correo (%s %s)" % (d.get("movidos"), d.get("rechazados")))
YA = "Un regalo (%s) ya se había entregado cuando hiciste tu aporte: llegó el 8 de diciembre de 2026, en la entrega general." % LET_TARDE
asunto, t = texto(bitacora(), POSTERIOR)
linea(YA in t and YA in BUZON[-1]["texto"] and "ya se había entregado" in BUZON[-1]["html"], "que dice que ya se había entregado")
linea("ya se había" not in texto(bitacora(), R[6])[1], "los demás donantes no lo leen")
it = pedir("/api/regalos/pedido/%s?t=%s" % (POSTERIOR, TOK[POSTERIOR]))[1]["items"][0]
otro = pedir("/api/regalos/pedido/%s?t=%s" % (R[0], TOK[R[0]]))[1]["items"][0]
dia = pedir("/api/regalos/pedido/%s?t=%s" % (MISMO_DIA, TOK[MISMO_DIA]))[1]["items"][0]
linea(it.get("entrega_antes") is True and it.get("acta") == ACTA and otro.get("entrega_antes") is False and dia.get("entrega_antes") is False,
      "y el seguimiento también; ni el normal ni el del mismo día (%s %s %s)" % (it.get("entrega_antes"), otro.get("entrega_antes"), dia.get("entrega_antes")))
sql("UPDATE regalo_bolsa_usos SET creado_en = '2026-12-14 15:00:00' WHERE regalo_id = %d" % ID_BOLSA)
u = pedir("/api/regalos/pedido/%s?t=%s" % (BOLSA, TOK[BOLSA]))[1]["bolsa"]["usos"][0]
linea(u.get("entrega_antes") is True, "con la bolsa cuenta el día en que se asignó")
sql("UPDATE regalo_bolsa_usos SET creado_en = '2026-11-25 15:00:00' WHERE regalo_id = %d" % ID_BOLSA)
ev = sql("SELECT detalle FROM regalo_eventos e JOIN regalos r ON r.id = e.regalo_id WHERE r.codigo = '%s' AND e.tipo = 'entregado'" % LET_TARDE)
linea(len(ev) == 1 and "misma entrega" in ev[0]["detalle"], "y la bitácora lo anota (%s)" % ev)
sql("UPDATE regalos SET estado = 'comprado', entrega = NULL, entregado_en = NULL WHERE codigo = '%s'; "
    "DELETE FROM correos WHERE guia = '%s' AND etiqueta = 'regalos-entregado'" % (LET_TARDE, POSTERIOR))

print("\n== 11. el pedido posterior pasa con el acta de una entrega posterior ==")
st, d = mover("entregado", [LET_TARDE], entrega="AE-2026-009793")
linea(st == 200 and d.get("movidos") == 1 and d.get("correos_pendientes") == 1, "con el acta del 20 dic sí se mueve (%s %s)" % (d.get("movidos"), d.get("rechazados")))
linea(terminar() == 1, "y sale su correo")
asunto, t = texto(bitacora(), POSTERIOR)
linea(asunto == "Tus regalos llegaron · " + POSTERIOR and LET_TARDE in t and "AE-2026-009793" in t and R[0] not in t,
      "solo con ese pedido: los otros tres ya se le habían dicho (%s)" % asunto)

print("\n== 12. el mixto: primero «van en camino», y «llegaron» cuando llega el último ==")
mover("comprado", [URI_MIX])
st, d = mover("despachado", [URI_MIX], evidencia="Guía ficticia")
linea(d.get("movidos") == 1 and d.get("correos_pendientes") == 1 and terminar("despachado") == 1, "despachado el de Uribia, un correo (%s)" % d.get("correos_pendientes"))
asunto, t = texto(bitacora("despachado"), MIXTO, "despachado")
linea(asunto.startswith("Tus regalos van en camino") and URI_MIX in t and LET_MIX not in t, "que no dice que va en camino el que ya llegó")
st, d = mover("entregado", [URI_MIX], entrega="AE-2026-009792")
linea(st == 200 and d.get("correos_pendientes") == 1 and d.get("correos_esperan") == 0 and terminar() == 1, "entregado el de Uribia, sale el suyo")
asunto, t = texto(bitacora(), MIXTO)
linea("(%s) · acta %s" % (LET_MIX, ACTA) in t and "(%s) · acta AE-2026-009792" % URI_MIX in t, "con dos actas, cada niño lleva la suya")
sql("DELETE FROM correos WHERE etiqueta = 'regalos-despachado'; UPDATE regalos SET estado = 'despachado' WHERE codigo = '%s'" % URI_MIX)
linea(terminar("despachado") == 0, "y después de «llegaron» ya no sale «van en camino»")


def de_cero(mas=""):
    """Como si no se le hubiera escrito a nadie. Devuelve por dónde va el buzón."""
    RECHAZA.clear()
    sql("DELETE FROM correos_resueltos; DELETE FROM correos" + ("; " + mas if mas else ""))
    return len(BUZON)


# Desde aquí hay 11 donantes listos: el primero lleva sus cuatro pedidos.
PRIMERO, SUYOS = "donante1@example.com", R[:3] + [POSTERIOR]

print("\n== 13. seis donantes por llamada, y lo que Resend rechaza sigue pendiente ==")
marca = de_cero()
RECHAZA.add(PRIMERO)
d = tanda()
linea(len(BUZON) - marca == 6 and d.get("correos") == 5 and d.get("correos_pendientes") == 5,
      "la primera llamada le escribe a 6 de los 11, no a todos (%d: %s y %s por enviar)" % (len(BUZON) - marca, d.get("correos"), d.get("correos_pendientes")))
a = avisos()
linea(d.get("correos_fallidos") == [R[0]] and a.get("listos") == 6 and set(SUYOS) <= set(a.get("pedidos") or []) and a.get("en_curso") == 0,
      "el rechazado sigue pendiente desde ya, con sus cuatro pedidos (%s, %s en curso)" % (a.get("listos"), a.get("en_curso")))
RECHAZA.clear()
for _ in range(3):
    tanda(saltar=[R[0]])
linea(len(BUZON) - marca == 11 and PRIMERO not in [m["para"] for m in BUZON[marca + 6:]],
      "en la misma ronda no se le insiste (%d intentos)" % (len(BUZON) - marca))
linea(hoy("correos_fallidos") == 1 and hoy("regalos_avisos_pendientes") == 1, "«Hoy» lo dice en sus dos colas")
fallo = [x for x in bitacora() if x["resultado"] == "fallo"]
linea(len(fallo) == 1 and fallo[0]["guia"] == R[0], "con una sola fila en la bitácora (%d)" % len(fallo))

print("\n== 14. «resuelto a mano» detiene los reintentos, y «volver a la cola» los trae ==")
CORREO = "/api/admin/correo/%d" % fallo[0]["id"]
pedir(CORREO + "/resuelto", {"nota": "Se le escribió por otro medio (prueba)"})
linea(avisos().get("listos") == 0 and terminar() == 0 and hoy("regalos_avisos_pendientes") == 0, "sus cuatro pedidos salen de la lista, no solo el que dice la fila")
pedir(CORREO + "/resuelto", {"deshacer": True})
linea(avisos().get("listos") == 1 and terminar() == 1 and [ref for ref in SUYOS if ref in BUZON[-1]["texto"]] == SUYOS, "de vuelta en la cola, sale: un correo con los cuatro")
linea(ACTA in BUZON[-1]["texto"] and "AE-2026-009793" in BUZON[-1]["texto"], "y con las dos actas: dos lotes, un solo correo")
linea(hoy("correos_fallidos") == 0 and hoy("regalos_avisos_pendientes") == 0 and terminar() == 0, "«Hoy» queda en cero y no sale otro")

print("\n== 15. sin cupo del día se corta en el primero, y nadie queda por avisado ==")
marca = de_cero("WITH RECURSIVE s(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM s WHERE i < %d) "
                "INSERT INTO correos (etiqueta, para, resultado) SELECT 'relleno', 'relleno@example.com', 'enviado' FROM s" % TOPE)
d = tanda()
linea(d.get("correos") == 0 and d.get("correos_sin_cupo") == [R[0]] and [x["resultado"] for x in bitacora()] == ["sin_cupo"] and len(BUZON) == marca,
      "un intento anotado y ninguno a Resend (%s)" % d.get("correos_sin_cupo"))
a = avisos()
linea(a.get("listos") == 11 and len(a.get("pedidos") or []) == 15, "los 11 siguen pendientes, con sus 15 pedidos (%s, %d)" % (a.get("listos"), len(a.get("pedidos") or [])))
sql("DELETE FROM correos WHERE etiqueta = 'relleno'")
linea(terminar() == 11 and pedir("/api/admin/correos?estado=por_atender")[1].get("total") == 0, "al otro día salen los 11, y el intento queda atendido")

print("\n== 16. el registro no se puede escribir: lo que salió no vuelve a salir ==")
TRANCA = "CREATE TRIGGER prueba_%s BEFORE %s ON correos WHEN %s BEGIN SELECT RAISE(ABORT, 'prueba'); END"
de_cero(TRANCA % ("anotar", "INSERT", "NEW.resultado IN ('enviado', 'fallo')"))
n = terminar()
p = por_pedido(bitacora())
linea(n == 11 and len(p) == 15 and set(p.values()) == {1} and {x["resultado"] for x in bitacora()} == {"enviado"} and terminar() == 0,
      "salió y su fila no: la reserva pasa a ser la fila, una por pedido (%d correos, %d pedidos)" % (n, len(p)))
marca = de_cero()
RECHAZA.add("*")
d = tanda()
linea(d.get("correos_sin_enviar") == [R[0]] and len(BUZON) - marca == 1 and avisos().get("listos") == 11,
      "si ni el rechazo se puede anotar, se corta en el primero y siguen los 11 (%d intentos)" % (len(BUZON) - marca))
de_cero("DROP TRIGGER prueba_anotar; " + TRANCA % ("cerrar", "DELETE", "OLD.resultado = 'reservado'"))
n = terminar()
sql("DROP TRIGGER prueba_cerrar; UPDATE correos SET intento_en = datetime(intento_en, '-31 minutes')")
linea(n == 11 and avisos().get("listos") == 0 and terminar() == 0, "salió y el cierre no se pudo escribir: media hora después no vuelve (%d, %s listos)" % (n, avisos().get("listos")))

print("\n== 17. el acta que respalda regalos entregados no se anula ==")
st, d = pedir("/api/admin/entrega/%s/anular" % ACTA, {"motivo": "Prueba ficticia"})
linea(st == 409 and d.get("error") == "acta_con_regalos" and d.get("regalos") == 28 and "28 regalo(s)" in (d.get("ayuda") or ""),
      "409, y dice cuántos (%s %s)" % (st, d.get("regalos")))
st, d = pedir("/api/admin/entrega/AE-2026-009791/anular", {"motivo": "Prueba ficticia"})
linea(st == 200 and sql("SELECT COUNT(*) AS n FROM entregas WHERE anulada_en IS NOT NULL")[0]["n"] == 1, "la que no tiene regalos sí (%s)" % st)

print("\n== 18. la pantalla: encadena las tandas, y «Aplicar» se apaga mientras tanto ==")
# El script que sirve el Worker, en Node y con un DOM de mentira.
r = subprocess.run(["node", "-e", PANEL], input=urllib.request.urlopen(BASE + "/admin/regalos.js").read(), capture_output=True)
v = json.loads(r.stdout or b"{}")
if not v:
    print(r.stderr.decode()[:600])
linea(v.get("apagado") == {"comprado": False, "despachado": True, "entregado": True} and v.get("durante") == [True, True, True] and v.get("despues") is False,
      "«Aplicar» se apaga en Despachado y Entregado hasta que termina (%s, %s, %s)" % (v.get("apagado"), v.get("durante"), v.get("despues")))
linea(v.get("saltar") == [[], ["RG-2026-009799"], ["RG-2026-009799"]], "cada tanda dice cuáles ya fallaron, y sin avance se detiene (%s)" % v.get("saltar"))
linea("11 correos enviados" in v.get("texto", "") and "se detuvo" in v.get("texto", "") and "Falta 1 donante" in v.get("texto", ""), "y lo dice (%s)" % v.get("texto"))
linea("No salió ninguno: falta la llave" in v.get("sin_llave", ""), "sin llave de correo no dice que salieron (%s)" % v.get("sin_llave"))
a, b, PANTALLA = v.get("lote1") or {}, v.get("lote2") or {}, v.get("otros") or {}
linea(v.get("marcada") == [True, False] and v.get("actas") == ["AE-2026-000001", "AE-2026-000002"],
      "si queda un regalo aparte, los correos se dejan para el final; y cada lote sugiere su acta (%s %s)" % (v.get("marcada"), v.get("actas")))
linea(a.get("tandas") == 0 and "Correo: NINGUNO por ahora" in a.get("pregunta", "") and "No salió ningún correo: 11 donantes quedan pendientes" in a.get("dice", "") and a.get("queda") is False,
      "el primer lote no escribe, lo pregunta y lo dice (%s)" % a.get("dice"))
linea(b.get("tandas") == 1 and "NINGUNO" not in b.get("pregunta", "x") and "LET-0002" in b.get("pregunta", "") and "11 correos enviados" in b.get("dice", ""),
      "y el último los manda todos juntos (%s)" % b.get("dice"))
# `wrangler dev` no corta una petición cuando el cliente se va (medido: con y sin
# waitUntil da igual), y Cloudflare sí. Por eso esto se mira en el código.
for f in ("adminRegalosCorreos", "adminReenviarCorreo"):
    cuerpo = CODIGO.split("async function %s(" % f)[1].split("\n}\n")[0]
    linea("ctx.waitUntil(trabajo" in cuerpo, "%s sigue aunque se cierre la pestaña (waitUntil)" % f)

print("\n== 19. la familia retira la autorización con el regalo ya financiado ==")
SIN, SIN_EN = "Ya no mostramos sus datos", "We no longer show their details"
CAMPOS = ("nombre", "edad", "deseo_es", "deseo_en", "talla")


def ficha(cod, datos=True, asentimiento=None):
    """Guardar la ficha como lo hace el panel."""
    n = int(cod[-4:])
    return pedir("/api/admin/regalos/nino", {"codigo": cod, "nombre_publico": "Pila%d" % n, "edad": 8, "genero": "nino", "categoria": "juguete",
                                             "deseo_es": "Un balón ficticio %d" % n, "autoriza_datos": datos, "asentimiento": asentimiento})[0]


def seguir(ref, cod):
    """El renglón de ese regalo en el seguimiento, y la respuesta cruda."""
    d = pedir("/api/regalos/pedido/%s?t=%s" % (ref, TOK[ref]))[1]
    return ([x for x in (d.get("items") or []) + ((d.get("bolsa") or {}).get("usos") or []) if x["codigo"] == cod] or [{}])[0], json.dumps(d, ensure_ascii=False)


def oculto(ref, cod):
    it, crudo = seguir(ref, cod)
    return it.get("sin_datos") is True and all(it.get(x) is None for x in CAMPOS) and "Pila" + cod[-4:] not in crudo and "ficticio " + cod[-4:] not in crudo


def visible(ref, cod):
    it, _ = seguir(ref, cod)
    return not it.get("sin_datos") and (it.get("nombre"), it.get("edad"), it.get("deseo_es")) == ("Pila" + cod[-4:], 8, "Un balón ficticio " + cod[-4:])


def recibido(para, desde, asunto=""):
    """Lo que de verdad recibió esa persona: texto y HTML juntos."""
    m = [x for x in BUZON[desde:] if x["para"] == para and x["asunto"].startswith(asunto)]
    return (m[-1]["texto"] or "") + (m[-1]["html"] or "") if m else ""


UNO, OTRO = codigos[R[6]]
EN_UNO = codigos[R[4]][0]
marca = de_cero("UPDATE regalos SET estado = 'financiado', entrega = NULL, comprado_en = NULL, despachado_en = NULL, entregado_en = NULL WHERE pedido_ref = '%s'" % R[6])
linea(visible(R[6], UNO) and visible(R[6], OTRO), "antes, el seguimiento trae los datos de los dos")
linea(ficha(UNO, datos=False) == 200 and oculto(R[6], UNO), "sin autorización, la respuesta del seguimiento ya no los lleva")
it, _ = seguir(R[6], UNO)
linea(it.get("estado") == "financiado" and it.get("zona_es") == "Leticia" and bool(it.get("financiado_en")), "y sí el código, la zona, el estado y la fecha")
linea(visible(R[6], OTRO), "el otro niño del mismo pedido sigue igual")
linea(ficha(UNO) == 200 and visible(R[6], UNO), "si la familia vuelve a autorizar, regresan")
linea(ficha(UNO, asentimiento=0) == 200 and oculto(R[6], UNO), "si es el niño quien dice que no, lo mismo")
ficha(UNO, datos=False)
mover("comprado", [UNO, OTRO])
st, d = mover("entregado", [UNO, OTRO], entrega=ACTA)
linea(d.get("movidos") == 2, "su regalo sigue el recorrido hasta la entrega (%s)" % d.get("movidos"))
it, _ = seguir(R[6], UNO)
linea(oculto(R[6], UNO) and it.get("estado") == "entregado" and it.get("acta") == ACTA, "entregado: con su acta y sin sus datos")
linea(ficha(LET_BOLSA, datos=False) == 200 and oculto(BOLSA, LET_BOLSA) and seguir(BOLSA, LET_BOLSA)[0].get("monto") == 60000,
      "en la bolsa común, lo mismo: queda lo que puso su aporte")
ficha(EN_UNO, datos=False)

print("\n== 20. los correos, igual ==")
linea(terminar() == 11, "salen los 11: retirar la autorización no le quita el aviso a nadie")
t = recibido("donante7@example.com", marca)
linea("· Un regalo · Leticia (%s) · %s\n" % (UNO, SIN) in t and ACTA in t and "Pila" + UNO[-4:] not in t and "ficticio " + UNO[-4:] not in t,
      "«llegaron»: código y acta, sin nombre, edad ni deseo, en texto y en HTML")
linea("Pila%s, 8 años · Un balón ficticio %s · Leticia (%s)" % (OTRO[-4:], OTRO[-4:], OTRO) in t, "con los del otro niño")
t = recibido("bolsa@example.com", marca)
linea("Un regalo · Leticia (%s) · %s" % (LET_BOLSA, SIN) in t and "Pila" + LET_BOLSA[-4:] not in t, "el de la bolsa común, igual")
t = recibido("donante4@example.com", marca, "Your")
linea("A gift · Leticia (%s) · %s · order %s" % (EN_UNO, SIN_EN, R[4]) in t and "Pila" + EN_UNO[-4:] not in t, "en inglés, igual")
linea("Un regalo · Leticia (%s) · %s" % (UNO, SIN) in texto(bitacora(), R[6])[1], "al abrirlo en Sistema › Correos, tampoco")
ficha(UNO)
linea("Pila" + UNO[-4:] in texto(bitacora(), R[6])[1], "y si la vuelven a dar, se arma otra vez con sus datos")
# Los dos que salen con el pago. El panel devuelve a borrador un publicado sin
# autorización, así que aquí se escribe directo en la base.
NUEVO, TOK_N = "RG-2026-009799", "%032x" % 0xC0DEFF
PUB = int(LET_PUB[-4:])
sql("UPDATE regalo_zonas SET fecha_entrega = NULL WHERE id = 'leticia'; "
    "INSERT INTO regalo_ninos (id, campana_id, zona_id, codigo, nombre, nombre_publico, edad, genero, acudiente_nombre, autoriza_datos) VALUES "
    "(9799, 'navidad-2026', 'leticia', 'LET-9799', 'Niña Ficticia', 'Pila9799', 8, 'nina', 'Acudiente Ficticio', 0); "
    "INSERT INTO regalos (id, nino_id, campana_id, zona_id, codigo, categoria_id, deseo_es, estado) VALUES "
    "(9799, 9799, 'navidad-2026', 'leticia', 'LET-9799', 'juguete', 'Un balón ficticio 9799', 'publicado'); "
    "INSERT INTO regalo_pedidos (ref, campana_id, token, via, estado, total_usd, nombre, email) VALUES "
    "('%s', 'navidad-2026', '%s', 'usd', 'pendiente', 20, 'Donante Ficticio', 'nuevo@example.com'); "
    "INSERT INTO regalo_pedido_items (pedido_ref, regalo_id, valor_cop, valor_usd) VALUES ('%s', 9799, 60000, 20); "
    "UPDATE regalo_ninos SET autoriza_datos = 0 WHERE id = %d" % (NUEVO, TOK_N, NUEVO, PUB))
marca = len(BUZON)
st, d = pedir("/api/admin/regalos/pedido-confirmar", {"ref": NUEVO})
t = recibido("nuevo@example.com", marca)
linea("Un regalo · Leticia (LET-9799) · " + SIN in t and "9799, 8" not in t and "ficticio 9799" not in t, "«financiado», igual (%s)" % st)
st, d = pedir("/api/admin/regalos/bolsa-asignar", {"codigo": LET_PUB, "moneda": "COP"})
t = recibido("bolsa@example.com", marca)
linea("fueron para un regalo de Leticia (%s). %s." % (LET_PUB, SIN) in t and "Pila%d" % PUB not in t and "ficticio %d" % PUB not in t,
      "«tu aporte completó un regalo», igual (%s)" % st)
# Lo que deja el borrado de datos: nadie retiró nada, pero ya no hay nombre.
sql("UPDATE regalo_ninos SET nombre_publico = '—' WHERE codigo = '%s'; UPDATE regalos SET deseo_es = '—' WHERE codigo = '%s'" % (OTRO, OTRO))
linea(oculto(R[6], OTRO) and "—, 8" not in texto(bitacora(), R[6])[1] and "(%s) · %s" % (OTRO, SIN) in texto(bitacora(), R[6])[1],
      "con los datos ya borrados no sale «—, 8 años», sino lo mismo")

print("\n== 21. el panel pregunta antes de guardar, y no bloquea ==")
RETIRO = r"""
const els = {}, el = (id) => els[id] || (els[id] = mudo());
const mudo = () => new Proxy(function () {}, { set: (t, k, x) => (t[k] = x, true), apply: () => mudo(),
  get: (t, k) => k in t ? t[k] : k === Symbol.toPrimitive ? () => "" : mudo() });
const document = mudo(); document.getElementById = el;
let dice, pregunta, guardo;
const fetch = (url) => { if (url === "/api/admin/regalos/nino") guardo = true; return new Promise(() => {}); };
const confirm = (t) => { pregunta = t; return dice; };
const c = require("vm").createContext({ document, fetch, window: mudo(), history: mudo(), location: { hash: "" }, confirm });
require("vm").runInContext(require("fs").readFileSync(0, "utf8"), c);
const caso = (estado, antes, ad, asen, si) => {
  c.D = { ninos: [Object.assign({ codigo: "LET-0001", estado }, antes)] };
  el("e-ad").checked = ad; el("e-asen").value = asen; dice = si; pregunta = ""; guardo = false;
  c.guardarNino("LET-0001");
  return [pregunta, guardo];
};
const con = { autoriza_datos: 1, asentimiento: 1 };
console.log(JSON.stringify({
  pasos: ["financiado", "comprado", "despachado", "entregado"].map((e) => caso(e, con, false, "1", true)),
  asen: caso("financiado", con, true, "0", true), cancela: caso("financiado", con, false, "1", false),
  igual: caso("financiado", con, true, "", true), publicado: caso("publicado", con, false, "1", true),
  ya: caso("financiado", { autoriza_datos: 0, asentimiento: null }, false, "", true)
}));
"""
r = subprocess.run(["node", "-e", RETIRO], input=urllib.request.urlopen(BASE + "/admin/regalos.js").read(), capture_output=True)
v = json.loads(r.stdout or b"{}")
if not v:
    print(r.stderr.decode()[:600])
linea(len(v.get("pasos", [])) == 4 and all("deja de ver" in p and "no se pueden retirar" in p and "sigue su curso" in p and g for p, g in v["pasos"]),
      "financiado, comprado, despachado o entregado: pregunta, y con «Aceptar» guarda")
linea(bool(v.get("asen", [""])[0]) and v.get("asen", [0, 0])[1], "también si se quita el asentimiento")
linea(bool(v.get("cancela", [""])[0]) and v["cancela"][1] is False, "con «Cancelar» no guarda")
linea([v.get(x) for x in ("igual", "publicado", "ya")] == [["", True]] * 3, "sin cambios, publicado o ya sin autorización: guarda sin preguntar")

print("\n== 22. si quedan regalos aparte, la pantalla lo dice antes de escribir ==")
FINAL, OJO = "Quedó marcado «Dejar los correos para el final», porque 1 regalo queda aparte", "OJO: queda 1 regalo aparte sin entregar. Si escribes ahora, quien tenga pedidos en los dos grupos recibirá dos correos."
o = lambda k: PANTALLA.get(k) or {}
linea(o("filtro").get("marcada") is True and o("filtro").get("paso") == "entregado" and FINAL in o("filtro").get("dice", ""),
      "por «Seleccionar los filtrados» la casilla se marca sola, y dice por qué (%s)" % o("filtro"))
linea(o("quitada").get("dice") == OJO and o("respeta").get("marcada") is False, "quitada a mano, el letrero cambia y nadie la vuelve a poner (%s)" % o("respeta"))
linea(o("ojo").get("pregunta", "").startswith(OJO + " Para esperar, Cancelar y marcar «Dejar los correos para el final».") and "Correo: a 1 donante" in o("ojo").get("pregunta", "") and o("ojo").get("lotes") == 0,
      "y la pregunta empieza por el «OJO» (%s)" % o("ojo").get("pregunta", "")[:90])
linea(o("nada").get("marcada") is False and o("puesta").get("marcada") is True, "sin regalos aparte no se marca, y puesta a mano nadie la quita (%s %s)" % (o("nada"), o("puesta")))
linea(o("paso").get("marcada") is True and FINAL in o("paso").get("dice", ""), "al escoger el paso en la lista, igual (%s)" % o("paso"))
linea(PANTALLA.get("pendientes", "").startswith(OJO + " Para que sea uno solo, Cancelar") and PANTALLA.get("pendientes_sin", "x").startswith("Enviar el correo"),
      "«Enviar los avisos pendientes» avisa lo mismo, y solo si queda alguno (%s)" % PANTALLA.get("pendientes", "")[:60])
NEUTRA = "La entrega de Leticia figura el 8 dic y esta acta es del 20 dic."
linea(NEUTRA in PANTALLA.get("otra_fecha", "") and "OJO" not in PANTALLA.get("otra_fecha", "OJO") and "figura" not in PANTALLA.get("su_fecha", "figura"),
      "si el acta no es del día de la entrega de la zona, la pregunta lo dice sin alarma")
x = o("ninguno")
linea((x.get("preguntas"), x.get("lotes")) == (0, 0) and "no van a pasar LET-0002, LET-0004" in x.get("dice", "") and "no registres un acta con otra fecha" in x.get("dice", ""),
      "si esa acta no cubre a ninguno, no pregunta ni aplica: lo dice (%s)" % x.get("dice"))
x = o("misma")
linea((x.get("sinTardios"), x.get("conTardios"), x.get("suActa"), x.get("despues")) == (True, False, "AE-2026-000001", False),
      "«Llegaron en esa misma entrega» solo sale con uno tardío, escoge el acta del 8 y no queda puesta (%s)" % [x.get(k) for k in ("sinTardios", "conTardios", "suActa", "despues")])
linea("OJO" not in x.get("pregunta", "OJO") and "2 regalos llegaron antes de su aporte (LET-0002, LET-0004): el donante va a leer que ya se había entregado el 8 dic 2026." in x.get("pregunta", "")
      and x.get("cuerpo", {}).get("misma_entrega") is True and "misma_entrega" not in (PANTALLA.get("normal") or {"misma_entrega": 1}),
      "la pregunta lo dice antes de aplicar, y el siguiente lote no lo arrastra")
x = o("sin_comprar")
linea((x.get("preguntas"), x.get("lotes")) == (0, 0) and "solo sale de «Comprado»" in x.get("dice", ""), "ni si ninguno se ha comprado (%s)" % x.get("dice"))
x = o("parte")
linea((x.get("preguntas"), x.get("lotes"), x.get("tandas")) == (1, 1, 0) and x.get("pregunta", "").startswith("OJO: no van a pasar LET-0004,") and "Correo: NINGUNO por ahora" in x.get("pregunta", ""),
      "si pasa solo una parte, lo dice y los correos esperan (%s)" % x.get("pregunta", "")[:60])
x, y = o("cancela"), o("la_buena")
linea("Correo: NINGUNO por ahora, porque 1 regalo queda aparte. Salen" in x.get("pregunta", "") and (x.get("marcada"), x.get("dice")) == (False, ""),
      "si se cancela, la casilla y el letrero quedan como estaban (%s %s)" % (x.get("marcada"), x.get("dice")))
linea("OJO" not in y.get("pregunta", "OJO") and "Correo: a 2 donantes" in y.get("pregunta", "") and y.get("lotes") == 0, "y con el acta que los cubre a todos, pregunta por los correos (%s)" % y.get("pregunta", "")[-140:])
x = o("a_mano")
linea((x.get("preguntas"), x.get("lotes"), x.get("tandas")) == (1, 1, 0) and x.get("pregunta", "").startswith("OJO: no van a pasar LET-0004,") and "Acta: AE-2026-000004 · 15 dic 2026" in x.get("pregunta", ""),
      "un acta recién registrada y escrita a mano: busca su fecha antes de preguntar (%s)" % x.get("pregunta", "")[:60])
x = o("no_esta")
linea((x.get("preguntas"), x.get("tandas")) == (1, 0) and "Correo: NINGUNO por ahora, porque no se conoce la fecha de esa acta." in x.get("pregunta", ""), "si no la encuentra, los correos esperan (%s tandas)" % x.get("tandas"))
linea(o("bolsa").get("sel") == ["LET-0001"] and o("bolsa").get("marcada") is True, "lo que la bolsa pagó después de la entrega también queda aparte (%s)" % o("bolsa"))
linea(PANTALLA.get("doble") == {p: [True, 1, 1, False, ""] for p in ("comprado", "entregado")},
      "con la red lenta, un segundo clic no pregunta ni aplica otra vez, en ningún paso; y se borra el «Falta…» de eliminar los datos (%s)" % PANTALLA.get("doble"))

print("\n== 23. el borrado de los datos ve los correos a medio enviar ==")
# El de Uribia sigue en «despachado»: aunque el freno fallara, esto no borra nada.
sql("UPDATE regalo_campanas SET estado = 'cerrada' WHERE id = 'navidad-2026'; "
    "UPDATE correos SET resultado = 'reservado', intento_en = datetime('now', '-5 minutes') WHERE etiqueta = 'regalos-entregado' AND guia = '%s'" % R[7])
st, d = pedir("/api/admin/regalos/eliminar-datos", {"confirmacion": "ELIMINAR"})
linea(st == 409 and (d.get("en_curso"), d.get("donantes")) == (1, 0) and "1 correo(s) de «Tus regalos llegaron» a medio enviar" in d.get("ayuda", ""), "una reserva de 5 minutos frena (%s %s)" % (st, d.get("ayuda")))
sql("UPDATE correos SET intento_en = datetime('now', '-31 minutes') WHERE resultado = 'reservado'")
st, d = pedir("/api/admin/regalos/eliminar-datos", {"confirmacion": "ELIMINAR"})
linea(st == 409 and (d.get("en_curso"), d.get("donantes")) == (0, 1), "la vieja cuenta una vez, como donante sin su correo (%s %s)" % (d.get("en_curso"), d.get("donantes")))
sql("UPDATE regalo_campanas SET estado = 'abierta' WHERE id = 'navidad-2026'")

print("\n== 24. al abrir un correo que ya salió, no dice que se enviará ==")
VERBO = r"""
const js = require("fs").readFileSync(0, "utf8"), fn = (n) => js.slice(js.indexOf("\nfunction " + n + "("), js.indexOf("\n}\n", js.indexOf("\nfunction " + n + "(")) + 3);
const abre = async (resultado, para, hoy) => {
  let sale = "";
  const c = require("vm").createContext({ esc: String, ficha: () => "", enCO: String, estadoCorreoHTML: String, cajonAbrir() {}, cajonPie() {}, cajonVivo: () => () => true, conEstado: (r) => r, CORREO_RES_ES: {},
    cajonCuerpo: (h) => { sale = h; }, document: { getElementById: () => ({}) },
    fetch: () => Promise.resolve({ http: 200, d: { correo: { id: 1, para, resultado }, previa: [{ para: hoy, asunto: "x", texto: "x" }] } }) });
  require("vm").runInContext(fn("htmlCorreos") + fn("abrirCorreo"), c);
  c.abrirCorreo(1); await new Promise((s) => setTimeout(s, 20));
  return (/pn-correo-cab">([^<]*)/.exec(sale) || [])[1] + "|" + c.htmlCorreos({ correos: [{ para }] }).includes("Se enviará este correo a");
};
(async () => console.log(JSON.stringify([await abre("enviado", "a@example.com", "A@example.com"), await abre("fallo", "a@example.com", "a@example.com"), await abre("enviado", "a@example.com", "b@example.com")])))();
"""
r = subprocess.run(["node", "-e", VERBO], input=urllib.request.urlopen(BASE + "/admin/app.js").read(), capture_output=True)
v = json.loads(r.stdout or b"[]")
if not v:
    print(r.stderr.decode()[:600])
linea(v == ["Se envió a |true", "Se enviaría a |true", "Se enviaría a |true"], "«Se envió a» si salió a esa dirección, y «Se enviaría a» en los demás (%s)" % v)

print("\n%d ok, %d fallas" % (okc, failc))
sys.exit(1 if failc else 0)
