#!/usr/bin/env python3
"""Pruebas: retirar la autorización de un niño deja constancia y no deja cabos sueltos (24 dic 2026).

Uso:   node ops/probar-dinero.mjs regalos-ficha

QUÉ VIGILA. La revisión de privacidad de Regalos encontró que, al atender un
retiro en la ficha del niño:
  1. Un pedido que nunca se pagó seguía dando su nombre, edad y deseo con la
     campaña cerrada, aunque el regalo lo hubiera pagado otra persona. Quien sí
     pagó tiene que seguir viendo todo.
  2. Guardar vacío «Nombre en la página» le ocultaba todo al donante y dejaba la
     ficha pública con «—».
  3. La casilla de la foto quedaba marcada: volver a autorizar los datos la
     publicaba de nuevo. Y no había forma de borrar una sola foto.
  4. La bitácora decía «editó URI-0001» igual para un retiro que para una tilde.
  5. Si el niño estaba apartado, el panel no preguntaba, y al donante y al
     equipo se les decía que lo había tomado «otro donante».
  6. Una fecha de entrega futura da la zona por entregada ese día, y nada lo decía.

El correo sale hacia un Resend DE MENTIRA que atiende esta batería. Todo con
datos ficticios.
"""
import http.server, json, os, re, subprocess, sys, threading, urllib.error, urllib.request
from datetime import datetime, timedelta, timezone

BASE = os.environ.get("BASE", "http://localhost:8797")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-regalos-ficha")
DB = os.environ.get("DB", "givegrow-privado")
CWD = os.environ.get("CWD", os.getcwd())
WRANGLER = os.environ.get("WRANGLER", "npx wrangler").split()
if not os.environ.get("PUERTO_RESEND"):
    sys.exit("Córrela con: node ops/probar-dinero.mjs regalos-ficha (él levanta el Worker apuntando al Resend de mentira)")
okc = failc = 0
BUZON = []


class Resend(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        b = json.loads(self.rfile.read(int(self.headers.get("content-length") or 0)) or b"{}")
        BUZON.append({"para": (b.get("to") or [""])[0].lower(), "asunto": b.get("subject") or "", "texto": b.get("text") or ""})
        r = json.dumps({"id": "prueba-%d" % len(BUZON)}).encode()
        self.send_response(200)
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


def wrangler(*args):
    return subprocess.run(WRANGLER + list(args) + ["--local", "--persist-to", PERSIST], cwd=CWD, capture_output=True, text=True)


def sql(cmd):
    r = wrangler("d1", "execute", DB, "--json", "--command", cmd)
    m = re.search(r"\[\s*\{.*", r.stdout, re.S)
    if not m:
        sys.exit("SQL falló: " + (r.stderr or r.stdout)[:500])
    return json.loads(m.group(0))[-1]["results"]


def pedir(ruta, cuerpo=None, crudo=None, metodo=None):
    cab = {"content-type": "image/jpeg" if crudo else "application/json", "Origin": BASE}
    datos = crudo or (json.dumps(cuerpo).encode() if cuerpo is not None else None)
    try:
        r = urllib.request.urlopen(urllib.request.Request(BASE + ruta, data=datos, headers=cab, method=metodo))
        b = r.read()
        return r.status, json.loads(b or b"{}") if "json" in (r.headers.get("content-type") or "") else b
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"{}")
        except Exception:
            return e.code, {}


hoy = (datetime.now(timezone.utc) - timedelta(hours=5)).date()
manana, ayer = (hoy + timedelta(days=1)).isoformat(), (hoy - timedelta(days=1)).isoformat()
CAMPOS = ("nombre", "edad", "deseo_es", "deseo_en", "talla")

# --- siembra -----------------------------------------------------------------
# Uribia: 01 libre, 02 lo pagó PAGO, 03 y 04 libres, 05 apartado por APARTA.
# Medellín: 11 apartado por UNICO, y nadie más en la zona.
# NUNCA es un pedido sin pagar, con la reserva vencida, de 01, 02 y 03.
NUNCA, PAGO, APARTA, UNICO, BOLSA = ["RG-2026-00960%d" % i for i in range(1, 6)]
TOK = {r: "%032x" % (0xF1C0 + i) for i, r in enumerate([NUNCA, PAGO, APARTA, UNICO, BOLSA])}
N = {9601: ("uribia", "publicado", None, None), 9602: ("uribia", "financiado", PAGO, None), 9603: ("uribia", "publicado", None, None),
     9604: ("uribia", "publicado", None, None), 9605: ("uribia", "publicado", None, APARTA), 9606: ("uribia", "financiado", None, None),
     9611: ("medellin", "publicado", None, UNICO)}
cod = lambda i: ("URI" if N[i][0] == "uribia" else "MED") + "-%d" % i
q = lambda x: "NULL" if x is None else "'%s'" % x
sql("UPDATE regalo_categorias SET valor_cop = 60000, valor_usd = 20 WHERE id = 'ropa'; "
    "UPDATE regalo_zonas SET fecha_entrega = NULL; "
    "UPDATE regalo_campanas SET estado = 'abierta', cierre = '%s' WHERE id = 'navidad-2026'; " % manana
    + "INSERT INTO regalo_ninos (id, campana_id, zona_id, codigo, nombre, nombre_publico, edad, genero, acudiente_nombre, autoriza_datos, autoriza_foto) VALUES "
    + ", ".join("(%d, 'navidad-2026', '%s', '%s', 'Nombre Privado %d', 'Pila%d', 8, 'nino', 'Acudiente Ficticio', 1, 1)" % (i, N[i][0], cod(i), i, i) for i in N) + "; "
    "INSERT INTO regalo_pedidos (ref, campana_id, token, via, estado, total_usd, total_cop, nombre, email, idioma, bolsa, bolsa_usado, pagado_en) VALUES "
    + ", ".join("('%s', 'navidad-2026', '%s', '%s', '%s', 20, 60000, 'Donante Ficticio', '%s@example.com', '%s', %d, %d, %s)" % (
        r, TOK[r], via, est, quien, idi, r == BOLSA, 60000 if r == BOLSA else 0, "datetime('now')" if est == "pagado" else "NULL")
        for r, via, est, quien, idi in [(NUNCA, "usd", "pendiente", "nunca", "es"), (PAGO, "cop", "pagado", "pago", "es"),
                                        (APARTA, "usd", "pendiente", "aparta", "es"), (UNICO, "usd", "pendiente", "unico", "en"),
                                        (BOLSA, "cop", "pagado", "bolsa", "es")]) + "; "
    "INSERT INTO regalos (id, nino_id, campana_id, zona_id, codigo, categoria_id, deseo_es, deseo_en, talla, estado, pedido_ref, reserva_ref, reservado_hasta) VALUES "
    + ", ".join("(%d, %d, 'navidad-2026', '%s', '%s', 'ropa', 'Una ruana ficticia %d', 'A poncho %d', 'M%d', '%s', %s, %s, %s)" % (
        i, i, N[i][0], cod(i), i, i, i, N[i][1], q(N[i][2]), q(N[i][3]), "datetime('now', '+1 day')" if N[i][3] else "NULL") for i in N) + "; "
    "INSERT INTO regalo_pedido_items (pedido_ref, regalo_id, valor_cop, valor_usd, resultado) VALUES "
    + ", ".join("('%s', %d, 60000, 20, %s)" % (r, i, q(x)) for r, i, x in
                [(NUNCA, 9601, None), (NUNCA, 9602, None), (NUNCA, 9603, None), (PAGO, 9602, "financiado"), (APARTA, 9605, None), (UNICO, 9611, None)]) + "; "
    "INSERT INTO regalo_bolsa_usos (regalo_id, pedido_ref, moneda, monto, creado_por) VALUES (9606, '%s', 'COP', 60000, 'prueba')" % BOLSA)


def seguir(ref):
    """Los renglones del seguimiento por código, y la respuesta cruda."""
    d = pedir("/api/regalos/pedido/%s?t=%s" % (ref, TOK[ref]))[1]
    return {x["codigo"]: x for x in (d.get("items") or []) + ((d.get("bolsa") or {}).get("usos") or [])}, json.dumps(d, ensure_ascii=False)


def ve(ref, i):
    it = seguir(ref)[0].get(cod(i)) or {}
    return it.get("sin_datos") is False and [it.get(x) for x in CAMPOS] == ["Pila%d" % i, 8, "Una ruana ficticia %d" % i, "A poncho %d" % i, "M%d" % i]


def oculta(ref, i):
    items, crudo = seguir(ref)
    it = items.get(cod(i)) or {}
    return it.get("sin_datos") is True and all(it.get(x) is None for x in CAMPOS) and not re.search(r"(Pila|ficticia |poncho |M)%d" % i, crudo)


def ficha(i, datos=True, foto=True, asentimiento=None, nombre=None):
    """Guardar la ficha como lo hace el panel."""
    return pedir("/api/admin/regalos/nino", {"codigo": cod(i), "nombre_publico": "Pila%d" % i if nombre is None else nombre, "edad": 8, "genero": "nino",
        "acudiente_nombre": "Acudiente Ficticio", "categoria": "ropa", "deseo_es": "Una ruana ficticia %d" % i, "deseo_en": "A poncho %d" % i,
        "talla": "M%d" % i, "autoriza_datos": datos, "autoriza_foto": foto, "asentimiento": asentimiento})


def fila(i):
    return {n["codigo"]: n for n in pedir("/api/admin/regalos")[1].get("ninos") or []}.get(cod(i)) or {}


print("== 1. quien no pagó no conserva los datos del niño; quien pagó, siempre ==")
linea(all(ve(NUNCA, i) for i in (9601, 9602, 9603)), "campaña abierta: el pedido sin pagar ve lo mismo que la página")
st, d = pedir("/api/admin/regalos/estado", {"paso": "retirar", "codigos": [cod(9603)]})
linea(d.get("movidos") == 1 and oculta(NUNCA, 9603) and ve(NUNCA, 9601), "se retira uno con la campaña abierta: ese deja de verse, los demás no")
sql("UPDATE regalo_zonas SET fecha_entrega = '%s' WHERE id = 'uribia'" % ayer)
linea(oculta(NUNCA, 9601) and ve(APARTA, 9605), "zona entregada: tampoco, salvo a quien lo tiene apartado")
sql("UPDATE regalo_zonas SET fecha_entrega = NULL WHERE id = 'uribia'; UPDATE regalo_campanas SET cierre = '%s' WHERE id = 'navidad-2026'" % ayer)
linea(pedir("/api/regalos")[1].get("regalos") == [], "pasado el cierre, la página ya no trae a ningún niño")
linea(all(oculta(NUNCA, i) for i in (9601, 9602, 9603)), "y el pedido que nunca se pagó, tampoco: ni al que pagó otra persona")
it = seguir(NUNCA)[0].get(cod(9602)) or {}
linea(it.get("zona_es") == "Uribia" and it.get("estado") == "apartado", "conserva el código y la zona (%s, %s)" % (it.get("zona_es"), it.get("estado")))
linea(ve(PAGO, 9602) and seguir(PAGO)[0][cod(9602)].get("estado") == "financiado", "quien lo pagó sigue viendo nombre, edad, deseo y talla")
linea(ve(APARTA, 9605), "y quien lo tiene apartado y está pagando, también")
u = seguir(BOLSA)[0].get(cod(9606)) or {}
linea(u.get("nombre") == "Pila9606" and u.get("sin_datos") is False, "quien aportó a la bolsa común, igual que antes")
sql("UPDATE regalo_campanas SET estado = 'cerrada', cierre = '%s' WHERE id = 'navidad-2026'" % manana)
linea(ve(PAGO, 9602) and oculta(NUNCA, 9602), "cerrada a mano en /admin: lo mismo")
sql("UPDATE regalo_campanas SET estado = 'abierta' WHERE id = 'navidad-2026'")

print("\n== 2. el nombre en la página no puede quedar vacío ==")
for v in ("", "   ", "—", "-"):
    st, d = ficha(9602, nombre=v)
    linea(st == 400 and d.get("error") == "nombre_requerido" and "nombre de pila" in (d.get("ayuda") or ""), "«%s»: 400, y dice qué escribir (%s)" % (v, st))
linea(fila(9602).get("nombre_publico") == "Pila9602" and ve(PAGO, 9602), "no se guardó nada: el donante sigue viendo a su niño")

print("\n== 3. la foto: con el retiro se desautoriza, y se puede borrar ==")
FOTO = bytes.fromhex("ffd8" + "ffdb004300" + "01" * 64 + "ffc0000b0800010001010111" + "00" + "ffc400140001" + "00" * 15 + "03"
                     + "ffc400141001" + "00" * 16 + "ffda0008010100003f0037" + "ffd9")
publica = lambda i: pedir("/api/regalos/foto/" + cod(i))[0]
for i in (9601, 9602):
    st = [pedir("/api/admin/regalos/%s/%s" % (t, cod(i)), crudo=FOTO)[0] for t in ("foto", "autorizacion")]
    linea(st == [200, 200] and publica(i) == 200, "%s: con su foto y su autorización firmada; la foto se ve en la página (%s)" % (cod(i), st))
linea(ficha(9602, datos=False)[0] == 200 and publica(9602) == 404 and fila(9602).get("autoriza_foto") == 0,
      "sin autorización de datos, la foto queda sin autorizar aunque llegue marcada")
linea(ficha(9602, foto=False)[0] == 200 and publica(9602) == 404 and ve(PAGO, 9602), "si la familia vuelve a autorizar solo los datos, la foto no vuelve")
linea(ficha(9602)[0] == 200 and publica(9602) == 200, "vuelve si se marca a propósito")
linea(ficha(9602, asentimiento=0)[0] == 200 and publica(9602) == 404 and fila(9602).get("autoriza_foto") == 0, "si es el niño quien dice que no, lo mismo")
ficha(9602, asentimiento=1)
ficha(9601, datos=False)
linea(fila(9601).get("estado") == "borrador", "el que estaba publicado vuelve a borrador")
antes = sql("SELECT foto_key, autorizacion_key FROM regalo_ninos WHERE id = 9602")[0]
st, d = pedir("/api/admin/regalos/foto/" + cod(9602), metodo="DELETE")
ahora = sql("SELECT foto_key, autorizacion_key FROM regalo_ninos WHERE id = 9602")[0]
linea(st == 200 and antes["foto_key"] and ahora["foto_key"] is None and publica(9602) == 404, "«Quitar la foto»: la ficha ya no la tiene ni la página la sirve (%s)" % st)
linea(wrangler("r2", "object", "get", "givegrow-media/" + antes["foto_key"], "--file", os.devnull).returncode != 0
      and wrangler("r2", "object", "get", "givegrow-media/" + antes["autorizacion_key"], "--file", os.devnull).returncode == 0,
      "el archivo se borró de R2, y el de la autorización firmada no")
linea(ahora["autorizacion_key"] == antes["autorizacion_key"] and pedir("/api/admin/regalos/autorizacion/" + cod(9602))[0] == 200, "la autorización firmada se sigue abriendo")
st, d = pedir("/api/admin/regalos/foto/" + cod(9602), metodo="DELETE")
linea(st == 404 and d.get("error") == "sin_foto", "quitarla otra vez: 404 sin_foto (%s %s)" % (st, d.get("error")))
st, d = pedir("/api/admin/regalos/autorizacion/" + cod(9602), metodo="DELETE")
linea(st == 405, "la autorización firmada no se puede borrar por ahí (%s)" % st)
# Lo que no se ve con el Worker sano: R2 que falla, y otra foto que llega en el medio.
CODIGO = open("worker.js", encoding="utf-8").read()
FALLA = "async function adminRegaloArchivo(" + CODIGO.split("async function adminRegaloArchivo(")[1].split("\n}\n")[0] + "\n}\n" + r"""
const json = (d, s) => ({ s: s || 200, error: d.error }), regalosDatosEliminados = async () => false, REGALOS_YA_BORRADOS = {};
let pasos, clave; const adminRegalosAuditar = async (e, q, d) => pasos.push("bitacora: " + d);
console.error = () => {};
const caso = async (r2, enMedio) => {
  pasos = []; clave = "vieja";
  const DB = { prepare: (q) => ({ bind: (...v) => ({
    first: async () => { const k = clave; if (enMedio === "antes") clave = "nueva"; return { id: 1, k }; },
    run: async () => {
      const quita = q.includes("foto_key = NULL"), pasa = quita ? clave === v[1] : clave === null;
      if (pasa) clave = quita ? null : v[0];
      pasos.push((quita ? "base: quita" : "base: repone") + (pasa ? "" : " (no)"));
      return { meta: { changes: pasa ? 1 : 0 } };
    } }) }) };
  const MEDIA = { delete: async (k) => { pasos.push("r2: " + k); if (enMedio === "durante") clave = "nueva"; if (!r2) throw new Error("caido"); } };
  const r = await adminRegaloArchivo({ method: "DELETE" }, { DB, MEDIA }, "URI-0001", "foto", "prueba");
  return [r.s, r.error || "", clave, pasos.join(" | ")];
};
(async () => console.log(JSON.stringify([await caso(true), await caso(false), await caso(true, "antes"), await caso(false, "durante")])))();
"""
r = subprocess.run(["node", "-e", FALLA], capture_output=True, text=True)
c = json.loads(r.stdout or "[[],[],[],[]]")
if not r.stdout:
    print(r.stderr[:600])
linea(c[0] == [200, "", None, "base: quita | r2: vieja | bitacora: foto de URI-0001 quitada"], "primero la base, después R2, y al final la bitácora (%s)" % c[0])
linea(c[1] == [502, "no_se_borro", "vieja", "base: quita | r2: vieja | base: repone"],
      "si R2 falla, la ficha la vuelve a nombrar, no se anota como borrada y se puede reintentar (%s)" % c[1])
linea(c[2] == [409, "foto_cambio", "nueva", "base: quita (no)"], "si alguien subió otra en el medio, no se borra ninguna (%s)" % c[2])
linea(c[3][:3] == [409, "foto_cambio", "nueva"], "si R2 falla y ya hay otra, la nueva se queda (%s)" % c[3])

print("\n== 4. la bitácora dice qué autorización cambió, sin el nombre ==")
b = [x["detalle"] for x in sql("SELECT detalle FROM consentimientos WHERE tipo = 'auditoria' AND detalle LIKE 'regalos · %' ORDER BY id")]
d2 = [x.split(cod(9602), 1)[1] for x in b if x.startswith("regalos · editó " + cod(9602))]
linea(d2 == [" · autorización de datos: sí → no · foto: sí → no", " · autorización de datos: no → sí", " · foto: no → sí",
             " · foto: sí → no · asentimiento: sin dato → no", " · foto: no → sí · asentimiento: no → sí"], "cada cambio con su antes y su después (%s)" % d2)
linea("regalos · editó %s · autorización de datos: sí → no · foto: sí → no · volvió a borrador" % cod(9601) in b, "y si el regalo volvió a borrador")
linea("regalos · foto de %s quitada" % cod(9602) in b, "quitar la foto también queda anotado")
ficha(9604)
b = [x["detalle"] for x in sql("SELECT detalle FROM consentimientos WHERE tipo = 'auditoria' AND detalle LIKE 'regalos · %' ORDER BY id")]
linea(b[-1] == "regalos · editó " + cod(9604), "corregir otra cosa sigue diciendo solo «editó» (%s)" % b[-1])
linea(not re.search(r"Pila\d|Nombre Privado|Acudiente|ruana", " ".join(b)), "ninguna línea lleva el nombre, el acudiente ni el deseo")

print("\n== 5. la familia retira mientras un donante lo tiene apartado, y el pago llega ==")
MAL = ("otro donante", "another donor", "autorizaci", "familia", "family")
ficha(9605, datos=False)
linea(oculta(APARTA, 9605), "quien lo tenía apartado deja de ver sus datos")
st, d = pedir("/api/admin/regalos/pedido-confirmar", {"ref": APARTA})
t = "".join(m["texto"] for m in BUZON if m["para"] == "aparta@example.com")
linea((d.get("resultado") or {}).get("sustituidos") == 1 and "ya no estaba disponible cuando llegó tu pago" in t and cod(9604) in t,
      "va a otro niño, y el correo dice que ya no estaba disponible (%s)" % d.get("resultado"))
linea(t and not any(x in t for x in MAL), "sin inventar otro donante ni contar el motivo")
ficha(9611, datos=False)
st, d = pedir("/api/admin/regalos/pedido-confirmar", {"ref": UNICO})
av = [m for m in BUZON if m["para"] == "equipo@example.com" and UNICO in m["asunto"]]
t = av[0]["texto"] if av else ""
linea((d.get("resultado") or {}).get("sin_cupo") == 1 and len(av) == 1 and "1 de sus regalos ya no estaba disponible" in t and "· %s: borrador\n" % cod(9611) in t,
      "sin otro niño en la zona: el aviso al equipo dice el código y su estado real (%s)" % d.get("resultado"))
linea(t and "otro donante" not in t and "Pila" not in t, "sin culpar a otro donante y sin el nombre del niño")
# El mismo camino en inglés, y con un regalo que de verdad pagó otra persona.
EN, TARDE = "RG-2026-009606", "RG-2026-009607"
sql("INSERT INTO regalo_ninos (id, campana_id, zona_id, codigo, nombre, nombre_publico, edad, genero, acudiente_nombre, autoriza_datos) VALUES "
    "(9607, 'navidad-2026', 'uribia', 'URI-9607', 'Nombre Privado', 'Pila9607', 8, 'nino', 'Acudiente Ficticio', 1); "
    "INSERT INTO regalos (id, nino_id, campana_id, zona_id, codigo, categoria_id, deseo_es, talla, estado) VALUES "
    "(9607, 9607, 'navidad-2026', 'uribia', 'URI-9607', 'ropa', 'Una ruana ficticia', 'S', 'publicado'); "
    "INSERT INTO regalo_pedidos (ref, campana_id, token, via, estado, total_usd, nombre, email, idioma) VALUES "
    "('%s', 'navidad-2026', '%032x', 'usd', 'pendiente', 20, 'Donante Ficticio', 'en@example.com', 'en'), "
    "('%s', 'navidad-2026', '%032x', 'usd', 'pendiente', 20, 'Donante Ficticio', 'tarde@example.com', 'es'); " % (EN, 0xE1, TARDE, 0xE2)
    + "INSERT INTO regalo_pedido_items (pedido_ref, regalo_id, valor_cop, valor_usd) VALUES ('%s', 9602, 60000, 20), ('%s', 9602, 60000, 20)" % (EN, TARDE))
st, d = pedir("/api/admin/regalos/pedido-confirmar", {"ref": EN})
t = "".join(m["texto"] for m in BUZON if m["para"] == "en@example.com")
linea("was no longer available when your payment arrived" in t and not any(x in t for x in MAL), "en inglés, igual (%s)" % d.get("resultado"))
st, d = pedir("/api/admin/regalos/pedido-confirmar", {"ref": TARDE})
t = "".join(m["texto"] for m in BUZON if m["para"] == "equipo@example.com" and TARDE in m["asunto"])
linea("· %s: financiado, del pedido %s\n" % (cod(9602), PAGO) in t, "y si sí lo pagó otra persona, el aviso dice con qué pedido (%s)" % d.get("resultado"))

print("\n== 6. el panel pregunta antes, y una sola ficha abierta a la vez ==")
PANEL = r"""
const els = {}, el = (id) => els[id] || (els[id] = mudo());
const mudo = () => new Proxy(function () {}, { set: (t, k, x) => (t[k] = x, true), apply: () => mudo(),
  get: (t, k) => k in t ? t[k] : k === Symbol.toPrimitive ? () => "" : mudo() });
let dice, pregunta, envio, filas = [];
const clics = [], document = mudo(); document.getElementById = el;
document.addEventListener = (que, f) => { if (que === "click") clics.push(f); };
document.querySelectorAll = (s) => (s === "tr.ed" ? filas : []);
const fetch = (url, o) => { if (o && o.method) envio = o.method + " " + url; return new Promise(() => {}); };
const confirm = (t) => { pregunta = t; return dice; };
const c = require("vm").createContext({ document, fetch, window: mudo(), history: mudo(), location: { hash: "" }, confirm });
require("vm").runInContext(require("fs").readFileSync(0, "utf8"), c);
const limpio = (si) => { dice = si; pregunta = ""; envio = ""; };
const nino = (x) => Object.assign({ codigo: "URI-0001", estado: "publicado", autoriza_datos: 1, autoriza_foto: 1, asentimiento: 1, foto: 1 }, x);
const retiro = (x, si) => { c.D = { ninos: [nino(x)] }; el("e-ad").checked = false; el("e-asen").value = "1"; limpio(si); c.guardarNino("URI-0001"); return [pregunta, envio]; };
const quitar = (af, si) => { c.D = { ninos: [nino()] }; el("e-af").checked = af; limpio(si); c.quitarFoto("URI-0001", {}); return [pregunta, envio]; };
const dia = (n) => new Date(Date.now() - 5 * 36e5 + n * 864e5).toISOString().slice(0, 10);
const zona = (antes, fecha, si) => {
  c.D = { zonas: [{ id: "uribia", nombre_es: "Uribia", fecha_entrega: antes }] }; el("zf-uribia").value = fecha; limpio(si);
  const b = { getAttribute: () => "uribia" };
  clics.forEach((f) => f({ target: { closest: (s) => (s === "[data-zona]" ? b : null) } }));
  return [pregunta, envio];
};
const v = { apartado: retiro({ reserva: "RG-2026-000001" }, true), cancela: retiro({ reserva: "RG-2026-000001" }, false), libre: retiro({}, true),
  pagado: retiro({ estado: "financiado" }, true), sinfoto: retiro({ estado: "financiado", foto: 0 }, true)[0],
  sinpublicar: retiro({ estado: "financiado", autoriza_foto: 0 }, true)[0],
  quitar: quitar(true, true), quitarNo: quitar(true, false), quitarSin: quitar(false, true)[0],
  futura: zona("", dia(20), true), futuraNo: zona("", dia(20), false), igual: zona(dia(20), dia(20), true), hoy: zona("", dia(0), true), borra: zona(dia(20), "", true) };
const campos = [{ type: "text", value: "Luna" }, { type: "checkbox", value: "on", checked: true }];
filas = ["A", "B"].map((x, i) => ({ id: "ed-URI-000" + (i + 1), hidden: x === "B", firstChild: { innerHTML: "ficha vieja " + x },
  alAbrir: '["Luna",true]', querySelectorAll: () => campos }));
els["ed-URI-0001"] = filas[0]; els["ed-URI-0002"] = filas[1];
c.D = { categorias: [], ninos: [nino(), nino({ codigo: "URI-0002", foto: 0 })] };
limpio(false); c.formEditar("URI-0002");
v.fichas = filas.map((f) => [f.hidden, f.firstChild.innerHTML]).concat(pregunta);
c.formEditar("URI-0001"); v.conFoto = filas[0].firstChild.innerHTML;
const abrir = (cod, si) => { limpio(si); c.formEditar(cod); return [pregunta, filas[0].hidden, filas[1].hidden]; };
campos[1].checked = false;
v.pierde = [abrir("URI-0002", false), abrir("URI-0001", false), abrir("URI-0002", true), abrir("URI-0002", false)];
v.casilla = [{}, { autoriza_datos: 0 }, { asentimiento: 0 }, { autoriza_foto: 0 }].map((x) => {
  c.D.ninos = [nino(x)]; filas[0].hidden = true; c.formEditar("URI-0001");
  return /id='e-af' checked/.test(filas[0].firstChild.innerHTML);
});
console.log(JSON.stringify(v));
"""
r = subprocess.run(["node", "-e", PANEL], input=pedir("/admin/regalos.js")[1], capture_output=True)
v = json.loads(r.stdout or b"{}")
if not v:
    print(r.stderr.decode()[:800])
GUARDA = "POST /api/admin/regalos/nino"
p, e = v.get("apartado", ["", ""])
linea("apartado por RG-2026-000001" in p and "vuelve a borrador" in p and "otro niño de la misma zona" in p and e == GUARDA, "apartado: pregunta, dice por quién, y con «Aceptar» guarda")
linea(bool(v.get("cancela", [""])[0]) and v["cancela"][1] == "", "con «Cancelar» no guarda")
linea(v.get("libre") == ["", GUARDA], "publicado y sin apartar: guarda sin preguntar")
p, e = v.get("pagado", ["", ""])
linea("ya tiene donante" in p and "galería de la entrega" in p and "«Quitar la foto»" in p and e == GUARDA, "con donante: además dice lo de la galería y lo del archivo de la foto")
linea("deja de publicarse" in p and "• El archivo de la foto sigue guardado" in p, "y si la foto estaba autorizada, que deja de publicarse")
linea("Quitar la foto" not in v.get("sinfoto", "Quitar la foto"), "sin foto guardada, no la nombra")
p = v.get("sinpublicar", "deja de publicarse")
linea("deja de publicarse" not in p and "• El archivo de la foto sigue guardado" in p, "una foto que nunca se autorizó: dice que el archivo sigue guardado, no que se publicaba")
p, e = v.get("quitar", ["", ""])
linea("no se puede recuperar" in p and "desmarca también" in p and e == "DELETE /api/admin/regalos/foto/URI-0001", "«Quitar la foto» pregunta, y con «Aceptar» la borra")
linea(v.get("quitarNo", ["", "x"])[1] == "" and "desmarca" not in v.get("quitarSin", "desmarca"), "con «Cancelar» no borra; y si ya está sin autorizar, no pide desmarcarla")
f = v.get("fichas") or [[None, ""], [None, "ficha"], "?"]
linea(f[0] == [True, ""] and f[1][0] is False and "data-guardar='URI-0002'" in f[1][1], "abrir una ficha cierra y vacía la otra")
linea(f[2] == "", "si en la otra no se cambió nada, no pregunta")
d = v.get("pierde") or [["", None, None]] * 4
linea("sin guardar en URI-0001" in d[0][0] and d[0][1:] == [False, True], "con cambios sin guardar en la otra: pregunta, dice cuál, y con «Cancelar» sigue abierta (%s)" % d[0][1:])
linea("sin guardar en URI-0001" in d[1][0] and d[1][1:] == [False, True], "cerrarla con su propio botón también pregunta")
linea(bool(d[2][0]) and d[2][1:] == [True, False], "con «Aceptar» abre la que se pidió")
linea(d[3] == ["", True, True], "y esa, recién abierta y sin cambios, se cierra sin preguntar")
linea("data-quitar-foto" not in f[1][1] and "data-quitar-foto='URI-0001'" in v.get("conFoto", ""), "el botón sale solo si hay foto")
linea(v.get("casilla") == [True, False, False, False], "la casilla de la foto no sale marcada en una ficha retirada de antes (%s)" % v.get("casilla"))
ZONA = "POST /api/admin/regalos/zona"
p, e = v.get("futura", ["", ""])
linea("«Entregado» en Uribia" in p and "aunque el viaje se corra" in p and e == ZONA, "una fecha de entrega futura: dice qué pasa ese día, y con «Aceptar» guarda")
linea(bool(v.get("futuraNo", [""])[0]) and v["futuraNo"][1] == "", "con «Cancelar» no guarda")
linea([v.get(x) for x in ("igual", "hoy", "borra")] == [["", ZONA]] * 3, "la misma fecha, la de hoy o quitarla: guarda sin preguntar")
html = pedir("/admin/regalos")[1].decode()
linea("Si el viaje se corre, cambia la fecha" in html.split('id="tb-zonas"')[1].split("</div>\n    <div")[0], "y bajo la tabla de Zonas queda escrito")

print("\n== 7. con los datos ya borrados no se toca ninguna foto ==")
sql("UPDATE regalo_campanas SET estado = 'cerrada', datos_eliminados_en = datetime('now') WHERE id = 'navidad-2026'")
st, d = pedir("/api/admin/regalos/foto/" + cod(9601), metodo="DELETE")
linea(st == 409 and d.get("error") == "datos_eliminados", "409 datos_eliminados (%s %s)" % (st, d.get("error")))

print("\n%d ok, %d fallas" % (okc, failc))
sys.exit(1 if failc else 0)
