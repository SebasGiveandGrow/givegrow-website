#!/usr/bin/env python3
"""Pruebas: un pago hecho por un link de Wompi con proyecto (data/links-wompi.json).

Uso:   node ops/probar-dinero.mjs link-wompi

QUÉ VIGILA. Una organización amiga publica un botón que abre el pago de Wompi
directamente. Ese pago trae una referencia de Wompi, no una guía, y tiene que
quedar igual que uno hecho en el sitio: con guía, recibo, y sumado a su proyecto.
  1. Aprobado: crea UN aporte con el destino del link, y sale de «Pagos sin aporte».
  2. El mismo evento repetido, o cuatro a la vez, no crea otro.
  3. Rechazado o pendiente: no crea nada ni gasta número.
  4. Una reversa días después encuentra el mismo aporte y lo baja, aunque el
     evento no diga de qué link vino; si llega antes, el aporte no nace.
  5. Un link que no conocemos sigue en «Pagos sin aporte», como antes.
  6. El recibo dice el proyecto, cómo pedir el certificado y para qué se usan los
     datos; también al reenviarlo desde el panel. Uno del sitio queda como estaba.
  7. La vuelta del pago (/gracias) abre en su página y no en la portada.
Todo con datos ficticios y un Resend de mentira.
"""
import concurrent.futures, hashlib, http.server, json, os, re, subprocess, sys, threading, time, urllib.error, urllib.request

BASE = os.environ.get("BASE", "http://localhost:8797")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-link-wompi")
DB = os.environ.get("DB", "givegrow-privado")
CWD = os.environ.get("CWD", os.getcwd())
WRANGLER = os.environ.get("WRANGLER", "npx wrangler").split()
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUN = str(int(time.time()))
LINKS = json.load(open(os.path.join(RAIZ, "data", "links-wompi.json"), encoding="utf-8"))["links"]
if not LINKS:
    print("Sin links en data/links-wompi.json: nada que probar"); sys.exit(0)
LINK = LINKS[0]
PROPS = ["transaction.id", "transaction.status", "transaction.amount_in_cents"]
if not os.environ.get("PUERTO_RESEND"):
    sys.exit("Córrela con: node ops/probar-dinero.mjs link-wompi (él levanta el Worker apuntando al Resend de mentira)")
okc = failc = 0
BUZON, RECHAZA, CERROJO = [], set(), threading.Lock()


def secreto():
    v = os.environ.get("WOMPI_EVENTS_SECRET")
    if v:
        return v.strip()
    for l in open(os.path.join(RAIZ, ".dev.vars")):
        if l.strip().startswith("WOMPI_EVENTS_SECRET="):
            return l.split("=", 1)[1].strip()
    sys.exit("No encontré WOMPI_EVENTS_SECRET. Ponlo en .dev.vars (ver ops/dev-vars-ejemplo.txt) o expórtalo.")


SECRETO = secreto()


class Resend(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        b = json.loads(self.rfile.read(int(self.headers.get("content-length") or 0)) or b"{}")
        para = (b.get("to") or [""])[0].lower()
        ok = para not in RECHAZA
        if ok:
            with CERROJO:
                BUZON.append({"para": para, "asunto": b.get("subject") or "", "texto": b.get("text") or "", "html": b.get("html") or ""})
        r = b'{"id":"prueba"}' if ok else b'{"message":"rechazado (prueba)"}'
        self.send_response(200 if ok else 422)
        self.send_header("content-length", str(len(r)))
        self.end_headers()
        self.wfile.write(r)

    def log_message(self, *a):
        pass


threading.Thread(target=http.server.ThreadingHTTPServer(("127.0.0.1", int(os.environ["PUERTO_RESEND"])), Resend).serve_forever, daemon=True).start()


def linea(ok, texto, extra=""):
    global okc, failc
    if ok:
        okc += 1; print("ok     " + texto)
    else:
        failc += 1; print("NO OK  " + texto + "   " + str(extra)[:400])


def sql(cmd):
    r = subprocess.run(WRANGLER + ["d1", "execute", DB, "--local", "--persist-to", PERSIST, "--json", "--command", cmd],
                       capture_output=True, text=True, cwd=CWD)
    try:
        return json.loads(r.stdout[r.stdout.index("["):])[0]["results"]
    except (ValueError, KeyError, IndexError):
        sys.exit("La base local no respondió: " + (r.stderr or r.stdout)[-400:])


def pide(ruta, cuerpo=None):
    req = urllib.request.Request(BASE + ruta, data=None if cuerpo is None else json.dumps(cuerpo).encode(),
                                 headers={"content-type": "application/json", "user-agent": "Mozilla/5.0 Chrome/140.0", "CF-Connecting-IP": "203.0.113.9"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def evento(tx, estado, centavos, link, correo, ref=None, doc="1234567890"):
    t = {"id": tx, "status": estado, "amount_in_cents": centavos, "currency": "COP", "payment_method_type": "CARD",
         "reference": ref or "%s_%s_%s" % (link, RUN, tx[-6:]), "payment_link_id": link, "customer_email": correo,
         "customer_data": {"full_name": "Persona De Prueba", "legal_id": doc, "legal_id_type": "CC" if doc else None, "phone_number": "+573000000000"}}
    ts = int(time.time())
    firma = hashlib.sha256((t["id"] + t["status"] + str(centavos) + str(ts) + SECRETO).encode()).hexdigest()
    return pide("/api/wompi/eventos", {"event": "transaction.updated", "data": {"transaction": t}, "timestamp": ts,
                                       "environment": "test", "signature": {"properties": PROPS, "checksum": firma}})


def sueltos():
    return {p["transaction_id"] for p in pide("/api/admin/pagos-sueltos")[1].get("pagos", [])}


def correos(para):
    with CERROJO:
        return [c for c in BUZON if c["para"] == para]


A, B, C, D, E, G, H = (n + "-" + RUN for n in ("tx-uno", "tx-carrera", "tx-no", "tx-ajeno", "tx-sitio", "tx-devuelto", "tx-reenvio"))

# 1 · aprobado
st, r = evento(A, "APPROVED", 5000000, LINK["id"], "uno@ejemplo.test")
f = sql("SELECT guia, estado, destino_id, proyecto, modo, frecuencia, monto_centavos, moneda, quiere_certificado, identidad_pasarela, donante_id FROM aportes WHERE wompi_transaction_id='%s'" % A)
a = f[0] if f else {}
linea(st == 200 and len(f) == 1 and a["estado"] == "aprobada", "un pago aprobado por el link crea su aporte, aprobado", (st, r, f))
linea(a.get("guia", "").startswith("GG-") and a.get("destino_id") == LINK["destino"] and a.get("proyecto") == LINK["proyecto"]
      and a.get("modo") == "dirigida" and a.get("frecuencia") == "unico" and a.get("monto_centavos") == 5000000, "con guía, monto y el proyecto del link", a)
linea("1234567890" in (a.get("identidad_pasarela") or "") and a.get("donante_id"), "guarda el nombre y el documento para el certificado", a)
linea(A not in sueltos(), "no aparece en «Pagos sin aporte»")
st, p = pide("/api/aporte/" + a.get("guia", "x"))
linea(st == 200 and p.get("proyecto") == LINK["proyecto"] and p.get("monto_centavos") == 5000000, "el donante lo rastrea con su guía", p)
st, p = pide("/api/gracias?id=" + A)
linea(st == 200 and p.get("guia") == a.get("guia"), "y la página de gracias lo reconoce si Wompi lo trae de vuelta", p)
with urllib.request.urlopen(urllib.request.Request(BASE + "/gracias?id=" + A, headers={"user-agent": "Mozilla/5.0 Chrome/140.0"}), timeout=30) as r:
    activas = re.findall(r'<main id="page-([a-z0-9-]+)" class="page active"', r.read().decode("utf-8"))
    linea(activas == ["gracias"] and "noindex" in (r.headers.get("x-robots-tag") or ""),
          "/gracias llega con su página a la vista, no la portada, y sin indexar", (activas, r.headers.get("x-robots-tag")))

# 2 · repetido y en paralelo
st, r = evento(A, "APPROVED", 5000000, LINK["id"], "uno@ejemplo.test")
linea(r.get("repetido") is True and len(sql("SELECT guia FROM aportes WHERE wompi_transaction_id='%s'" % A)) == 1, "el evento repetido no crea otro", r)
with concurrent.futures.ThreadPoolExecutor(4) as ex:
    rs = list(ex.map(lambda _: evento(B, "APPROVED", 2000000, LINK["id"], "dos@ejemplo.test"), range(4)))
f = sql("SELECT guia, estado FROM aportes WHERE wompi_transaction_id='%s'" % B)
# La que encuentra a otra a medias responde 503 para que Wompi vuelva: también vale.
n = sql("SELECT COUNT(*) AS n FROM correos WHERE etiqueta='aporte-aprobado' AND para='dos@ejemplo.test'")[0]["n"]
linea({200} <= {x[0] for x in rs} <= {200, 503} and len(f) == 1 and f[0]["estado"] == "aprobada" and n == 1,
      "cuatro entregas a la vez dejan un solo aporte y un solo recibo", (rs, f, n))

# 3 · lo que no se aprobó
antes = sql("SELECT ultimo FROM numerador ORDER BY anio DESC LIMIT 1")
evento(C, "PENDING", 3000000, LINK["id"], "tres@ejemplo.test"); evento(C, "DECLINED", 3000000, LINK["id"], "tres@ejemplo.test")
linea(not sql("SELECT guia FROM aportes WHERE wompi_transaction_id='%s'" % C) and antes == sql("SELECT ultimo FROM numerador ORDER BY anio DESC LIMIT 1")
      and not correos("tres@ejemplo.test"), "pendiente o rechazado: ni aporte, ni número gastado, ni correo")

# 4 · la suma por proyecto, y la reversa
def total():
    f = pide("/api/admin/finanzas?anio=" + time.strftime("%Y", time.gmtime(time.time() - 18000)))[1]["ingresos"]["por_destino"]
    x = next((y for y in f if y["clave"] == LINK["destino"] and y["moneda"] == "COP"), {"n": 0, "centavos": 0})
    d = sql("SELECT COUNT(*) AS n, COALESCE(SUM(monto_centavos),0) AS c FROM aportes WHERE destino_id='%s' AND estado='aprobada'" % LINK["destino"])[0]
    return x["n"] == d["n"] and x["centavos"] == d["c"], d
ok, d = total()
linea(ok and d["n"] >= 2, "Finanzas suma el proyecto aparte", d)
evento(A, "VOIDED", 5000000, None, "uno@ejemplo.test", ref=LINK["id"] + "_x")
ok2, d2 = total()
linea(sql("SELECT estado FROM aportes WHERE wompi_transaction_id='%s'" % A)[0]["estado"] == "rechazada" and ok2 and d2["c"] == d["c"] - 5000000,
      "si el pago se anula, el mismo aporte se cae y la suma baja, aunque el evento no traiga el link", (ok2, d, d2))
evento(G, "VOIDED", 1500000, LINK["id"], "seis@ejemplo.test"); evento(G, "APPROVED", 1500000, LINK["id"], "seis@ejemplo.test")
linea(not sql("SELECT guia FROM aportes WHERE wompi_transaction_id='%s'" % G) and not correos("seis@ejemplo.test"), "un pago que ya se devolvió no crea aporte ni manda recibo")

# 5 · un link que no está en la lista
evento(D, "APPROVED", 1000000, "NoEsNuestro", "cuatro@ejemplo.test")
linea(not sql("SELECT guia FROM aportes WHERE wompi_transaction_id='%s'" % D) and D in sueltos(), "un link desconocido sigue en «Pagos sin aporte»")

# 6 · los correos
c = correos("uno@ejemplo.test")
linea(len(c) == 1 and a.get("guia", "x") in c[0]["asunto"] and LINK["proyecto"] in c[0]["texto"] and LINK.get("con", "") in c[0]["texto"]
      and "responde este correo con tu ciudad" in c[0]["texto"] and "responde este correo con tu ciudad" in c[0]["html"],
      "un solo recibo, con el proyecto y cómo pedir el certificado", c)
linea(c and "/privacidad" in c[0]["texto"] and "privacidad@thegiveandgrowproject.org" in c[0]["html"], "dice para qué se usan los datos y a quién escribir")
RECHAZA.add("siete@ejemplo.test")
evento(H, "APPROVED", 2500000, LINK["id"], "siete@ejemplo.test", doc=None)
RECHAZA.clear()
f = sql("SELECT id FROM correos WHERE para='siete@ejemplo.test' AND etiqueta='aporte-aprobado' ORDER BY id DESC LIMIT 1")
st, r = pide("/api/admin/correo/%s/reenviar" % (f[0]["id"] if f else 0), {})
c = correos("siete@ejemplo.test")
linea(st == 200 and len(c) == 1 and LINK["proyecto"] in c[0]["texto"], "un recibo que falló se reenvía desde el panel con su proyecto", (st, r, f, c))
linea(c and "tu número de documento y tu ciudad" in c[0]["texto"] and "ya los tenemos" not in c[0]["texto"], "si Wompi no trajo el documento, el recibo lo pide", c)
st, r = pide("/api/checkout", {"monto": 40000, "frecuencia": "unico", "modo": "fondo"})
evento(E, "APPROVED", 4000000, None, "cinco@ejemplo.test", ref=r.get("guia"))
c = correos("cinco@ejemplo.test")
linea(len(c) == 1 and "responde este correo con tu ciudad" not in c[0]["texto"] and "si pediste certificado" in c[0]["texto"],
      "el recibo de una donación hecha en el sitio queda como estaba", c)

print("\n%d bien, %d mal" % (okc, failc))
sys.exit(1 if failc else 0)
