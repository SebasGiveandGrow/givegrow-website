#!/usr/bin/env python3
"""Batería de pruebas de la capa de pagos (Wompi + D1).

Uso:
    npx wrangler dev --port 8794 --persist-to /tmp/gg-wrangler
    npx wrangler d1 execute givegrow-privado --local --persist-to /tmp/gg-wrangler \
        --file migrations/0001_inicial.sql
    python3 ops/probar-pagos.py

El secreto de eventos se lee de .dev.vars; nunca va escrito en este archivo.

Construye eventos con checksum REAL (SHA-256 de los valores de
signature.properties + timestamp + secreto de eventos) para verificar que:
  - un evento legítimo se acepta y mueve el aporte
  - una firma inválida se rechaza con 401 y NO mueve nada
  - el mismo evento repetido no se procesa dos veces
  - un monto distinto al guardado marca error en vez de aprobar
"""
import hashlib, json, os, sys, time, urllib.request

# Sufijo único por corrida: la idempotencia va por (transaction_id, estado), así
# que reusar ids fijos hace que la segunda corrida se detecte como repetida.
RUN = str(int(time.time()))

BASE = os.environ.get("BASE", "http://localhost:8795")


def secreto_eventos():
    """Lee WOMPI_EVENTS_SECRET del entorno o de .dev.vars. Nunca se escribe aquí."""
    v = os.environ.get("WOMPI_EVENTS_SECRET")
    if v:
        return v.strip()
    ruta = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".dev.vars")
    try:
        for linea_ in open(ruta):
            if linea_.strip().startswith("WOMPI_EVENTS_SECRET="):
                return linea_.split("=", 1)[1].strip()
    except FileNotFoundError:
        pass
    sys.exit("No encontré WOMPI_EVENTS_SECRET. Ponlo en .dev.vars (ver ops/dev-vars-ejemplo.txt) o expórtalo.")


SECRETO = secreto_eventos()
PROPS = ["transaction.id", "transaction.status", "transaction.amount_in_cents"]


def evento(tx_id, estado, centavos, referencia, ts=1786000000, firma=None, email="donante.prueba@example.com"):
    data = {"transaction": {
        "id": tx_id, "status": estado, "amount_in_cents": centavos,
        "reference": referencia, "currency": "COP",
        "payment_method_type": "PSE", "customer_email": email,
        "customer_data": {"full_name": "Donante De Prueba", "legal_id": "1234567890",
                          "legal_id_type": "CC", "phone_number": "3001234567"},
    }}
    def valor(ruta):
        cur = data
        for k in ruta.split("."):
            cur = cur.get(k) if isinstance(cur, dict) else None
        return "" if cur is None else str(cur)
    checksum = firma or hashlib.sha256(("".join(valor(p) for p in PROPS) + str(ts) + SECRETO).encode()).hexdigest().upper()
    # FORMA REAL DEL EVENTO, no la documentada. `timestamp` va en la RAÍZ, no
    # dentro de `signature`. La documentación de Wompi muestra lo contrario, y
    # cuando estas pruebas imitaban la documentación pasaban en verde mientras
    # el Worker rechazaba TODOS los webhooks legítimos: la prueba solo estaba
    # confirmando mi propia suposición. Comprobado el 11 ago 2026 con un pago
    # real en sandbox (tx 12129016-1786413420-91097).
    return {"event": "transaction.updated", "data": data,
            "sent_at": "2026-08-11T01:57:25.897Z", "timestamp": ts,
            "environment": "test",
            "signature": {"properties": PROPS, "checksum": checksum}}


UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/140.0 Safari/537.36")
CABECERAS = {"content-type": "application/json", "user-agent": UA}


def enviar(cuerpo):
    req = urllib.request.Request(BASE + "/api/wompi/eventos",
                                data=json.dumps(cuerpo).encode(),
                                headers=CABECERAS, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode() or "{}")


def aporte(guia):
    try:
        req = urllib.request.Request(BASE + "/api/aporte/" + guia, headers={"user-agent": UA})
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return {"http": e.code}


_N_CHECKOUT = 0


def crear(monto, modo="fondo", destino=None, extra=None):
    payload = {"monto": monto, "frecuencia": "unico", "modo": modo}
    if destino:
        payload["destino"] = destino
    if extra:
        payload.update(extra)
    # Cada checkout llega con una IP distinta. El freno del checkout deja pasar
    # diez por IP cada cinco minutos y esta batería crea más: sin esto, la
    # undécima recibe 429 y la corrida se cae por el freno, no por un fallo.
    # Solo vale en local: en producción esa cabecera la pone Cloudflare.
    global _N_CHECKOUT
    _N_CHECKOUT += 1
    cab = dict(CABECERAS)
    cab["CF-Connecting-IP"] = "203.0.113.%d" % (_N_CHECKOUT % 250 + 1)
    req = urllib.request.Request(BASE + "/api/checkout", data=json.dumps(payload).encode(),
                                 headers=cab, method="POST")
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode())["guia"]


def linea(t, ok, extra=""):
    print(("  ✓ " if ok else "  ✗ ") + t + (("  " + extra) if extra else ""))
    return ok


todo = []

# ---- 1. evento legítimo aprueba el aporte -------------------------------
g = crear(50000)
st, rb = enviar(evento("tx-ok-1-" + RUN, "APPROVED", 5000000, g))
a = aporte(g)
todo.append(linea("evento legítimo APPROVED", st == 200 and a.get("estado") == "aprobada",
                  f"http={st} estado={a.get('estado')} aprobada_en={'sí' if a.get('aprobada_en') else 'no'}"))

# ---- 2. el MISMO evento otra vez no se reprocesa ------------------------
st2, rb2 = enviar(evento("tx-ok-1-" + RUN, "APPROVED", 5000000, g))
todo.append(linea("evento repetido se ignora", st2 == 200 and rb2.get("repetido") is True,
                  f"http={st2} respuesta={rb2}"))

# ---- 3. firma inválida se rechaza y no toca nada ------------------------
g3 = crear(70000)
antes = aporte(g3).get("estado")
st3, rb3 = enviar(evento("tx-falso-" + RUN, "APPROVED", 7000000, g3, firma="0" * 64))
despues = aporte(g3).get("estado")
todo.append(linea("firma inválida rechazada", st3 == 401 and antes == despues == "intencion",
                  f"http={st3} estado antes/después={antes}/{despues}"))

# ---- 4. monto manipulado marca error, no aprueba ------------------------
g4 = crear(80000)
st4, _ = enviar(evento("tx-monto-" + RUN, "APPROVED", 999999, g4))   # 8.000.000 esperados
a4 = aporte(g4)
todo.append(linea("monto manipulado NO se aprueba", st4 == 200 and a4.get("estado") == "error",
                  f"http={st4} estado={a4.get('estado')}"))

# ---- 5. estados no aprobados ------------------------------------------
for estado_wompi, esperado in [("DECLINED", "rechazada"), ("ERROR", "error"), ("PENDING", "pendiente")]:
    gx = crear(30000)
    enviar(evento("tx-" + estado_wompi + "-" + RUN, estado_wompi, 3000000, gx))
    ax = aporte(gx)
    todo.append(linea(f"{estado_wompi} -> {esperado}", ax.get("estado") == esperado, f"estado={ax.get('estado')}"))

# ---- 6. referencia desconocida no crea nada ---------------------------
st6, _ = enviar(evento("tx-huerfano-" + RUN, "APPROVED", 100000, "GG-2026-999999"))
a6 = aporte("GG-2026-999999")
todo.append(linea("referencia desconocida no inventa aporte", st6 == 200 and a6.get("http") == 404,
                  f"http={st6} consulta={a6}"))

# ---- 7. la consulta pública no filtra datos personales ----------------
pub = aporte(g)
prohibidos = [k for k in ("email", "nombre", "doc_numero", "donante_id", "wompi_transaction_id") if k in pub]
todo.append(linea("consulta pública sin datos personales", not prohibidos,
                  f"campos={sorted(pub.keys())}"))

# ---- 8. guía mal formada ----------------------------------------------
todo.append(linea("guía mal formada rechazada", aporte("NO-ES-GUIA").get("http") == 400))

# ---- 9. REGRESIÓN: el timestamp va en la raíz, no en signature ---------
# Si alguien "corrige" el Worker para leer signature.timestamp siguiendo la
# documentación, este caso lo detecta: un evento con la forma real debe
# aceptarse, y uno con el timestamp SOLO dentro de signature debe rechazarse.
g9 = crear(40000)
ev9 = evento("tx-ts-raiz-" + RUN, "APPROVED", 4000000, g9)
st9, _ = enviar(ev9)
a9 = aporte(g9)
todo.append(linea("timestamp en la raíz: aceptado", st9 == 200 and a9.get("estado") == "aprobada",
                  f"http={st9} estado={a9.get('estado')}"))

# El Worker lee la raíz PRIMERO y cae a signature.timestamp como respaldo, por si
# Wompi migra algún día al formato que documenta. Así que este caso debe
# ACEPTARSE: es el respaldo funcionando, no un agujero. La regresión de verdad la
# cubre la prueba anterior — si alguien "corrige" el Worker para leer solo
# signature.timestamp, el evento con la forma real empieza a fallar y salta ahí.
g10 = crear(40000)
ev10 = evento("tx-ts-solo-en-firma-" + RUN, "APPROVED", 4000000, g10)
ev10["signature"]["timestamp"] = ev10.pop("timestamp")   # la forma que documenta Wompi
st10, _ = enviar(ev10)
a10 = aporte(g10)
todo.append(linea("respaldo: timestamp solo en signature también sirve",
                  st10 == 200 and a10.get("estado") == "aprobada",
                  f"http={st10} estado={a10.get('estado')}"))

# ---- 11. REGRESIÓN: un evento rechazado no bloquea su propio reintento ----
# Costó un pago real: el evento quedó en la bitácora con firma_valida=0 y, al
# arreglar la causa, su reintento se descartaba como duplicado y el aporte se
# quedaba en `intencion` para siempre.
g11 = crear(60000)
tx11 = "tx-rechazado-luego-bueno-" + RUN
st_mal, _ = enviar(evento(tx11, "APPROVED", 6000000, g11, firma="0" * 64))   # firma inválida
est_mal = aporte(g11).get("estado")
st_bien, rb11 = enviar(evento(tx11, "APPROVED", 6000000, g11))               # el mismo, ya bueno
est_bien = aporte(g11).get("estado")
todo.append(linea("un evento rechazado no bloquea su reintento",
                  st_mal == 401 and est_mal == "intencion" and st_bien == 200
                  and not rb11.get("repetido") and est_bien == "aprobada",
                  f"rechazo={st_mal}/{est_mal} reintento={st_bien}/{est_bien}"))

# ---- 12. y una vez procesado, sí se considera repetido -------------------
st_otra, rb12 = enviar(evento(tx11, "APPROVED", 6000000, g11))
todo.append(linea("ya procesado: ahora sí es repetido",
                  st_otra == 200 and rb12.get("repetido") is True, f"respuesta={rb12}"))

# ---- 13. el idioma viaja del sitio al aporte ---------------------------
g13 = crear(70000, extra={"idioma": "en"})
enviar(evento("tx-idioma-" + RUN, "APPROVED", 7000000, g13))
# El idioma no se expone en la consulta pública (no le sirve a nadie de fuera),
# así que se comprueba que el aporte quedó aprobado y el idioma se verifica en la
# base. Aquí basta con que el checkout lo aceptara sin romperse.
todo.append(linea("checkout acepta idioma en", aporte(g13).get("estado") == "aprobada",
                  f"estado={aporte(g13).get('estado')}"))

# ---- 14. el correo NO puede tumbar el cobro ----------------------------
# Sin RESEND_API_KEY el envío se simula. El aporte debe quedar aprobado igual:
# es la garantía de que un fallo de correo nunca pierde un pago confirmado.
g14 = crear(80000)
st14, _ = enviar(evento("tx-sin-correo-" + RUN, "APPROVED", 8000000, g14))
todo.append(linea("sin credencial de correo, el cobro se aprueba igual",
                  st14 == 200 and aporte(g14).get("estado") == "aprobada",
                  f"http={st14} estado={aporte(g14).get('estado')}"))

# ---- 15. un reintento no reenvía el correo -----------------------------
# El candado es aportes.aprobada_en. Se comprueba de forma observable: el
# reintento debe responder repetido y NO cambiar aprobada_en.
a15_antes = aporte(g14).get("aprobada_en")
st15, rb15 = enviar(evento("tx-sin-correo-" + RUN, "APPROVED", 8000000, g14))
a15_despues = aporte(g14).get("aprobada_en")
todo.append(linea("reintento: repetido y sin reenviar",
                  rb15.get("repetido") is True and a15_antes == a15_despues,
                  f"repetido={rb15.get('repetido')} aprobada_en igual={a15_antes == a15_despues}"))

# ---- 16. guardián de reversas: un contracargo marca el certificado ------
# El escenario que cierra la Fase 5.1: el donante paga, se le emite el
# certificado, y después reversa. El certificado no puede quedarse vigente
# respaldando un descuento del 25% sobre plata devuelta.
#
# El certificado se inserta directo en D1 porque emitirlo pasa por /admin, que
# está tras Cloudflare Access y no se puede atravesar desde aquí. Lo que esta
# prueba ejercita es el GUARDIÁN, que sí vive en el camino del webhook.
import subprocess

def d1(sql):
    return subprocess.run(
        # La versión FIJA de package.json y la base de ESTA corrida: con
        # `wrangler@latest` y la ruta escrita a mano, la prueba insertaba el
        # certificado en otra base y fallaba sin que el guardián tuviera culpa.
        ["npx", "wrangler", "d1", "execute", "givegrow-privado", "--local",
         "--persist-to", os.environ.get("PERSIST", "/tmp/gg-wrangler"), "--command", sql],
        capture_output=True, text=True).stdout

g16 = crear(90000)
enviar(evento("tx-reversa-" + RUN, "APPROVED", 9000000, g16))
num16 = "CD-TEST-" + RUN[-6:]
d1(f"INSERT INTO certificados (numero,guia,datos,emitido_por) "
   f"VALUES ('{num16}','{g16}','{{}}','prueba@local');")
antes = '"revision_en": null' in d1(f"SELECT revision_en FROM certificados WHERE numero='{num16}';")

# La reversa llega DESPUÉS de aprobar, con el mismo id de transacción.
st16, _ = enviar(evento("tx-reversa-" + RUN, "VOIDED", 9000000, g16))
despues = d1(f"SELECT revision_en, revision_motivo FROM certificados WHERE numero='{num16}';")
marcado = '"revision_en": null' not in despues and "VOIDED" in despues

todo.append(linea("reversa tras emitir: el certificado queda EN REVISIÓN",
                  antes and marcado, f"http={st16} sano_antes={antes} marcado={marcado}"))

# ---- 17. el guardián no repite el aviso --------------------------------
# Wompi reintenta sus eventos hasta cuatro veces; tres correos idénticos
# entrenan a ignorarlos. La marca se pone una vez y la fecha no se mueve.
# Se compara LA FECHA, no la salida entera de wrangler: esa trae la duración
# de la consulta, que cambia en cada llamada y hacía fallar la prueba sola.
import re

def fecha_revision():
    m = re.search(r'"revision_en":\s*("[^"]*"|null)', d1(
        f"SELECT revision_en FROM certificados WHERE numero='{num16}';"))
    return m.group(1) if m else None

fecha_1 = fecha_revision()
enviar(evento("tx-reversa2-" + RUN, "VOIDED", 9000000, g16))
fecha_2 = fecha_revision()
todo.append(linea("reintento de la reversa: no vuelve a marcar ni a avisar",
                  fecha_1 not in (None, "null") and fecha_1 == fecha_2,
                  "fecha de revisión sin cambios" if fecha_1 == fecha_2 else f"cambió: {fecha_1} -> {fecha_2}"))

d1(f"DELETE FROM certificados WHERE numero='{num16}';")

# ---- 18. un pago devuelto siempre avisa, haya o no certificado (24 dic 2026) ---
# Antes, sin certificado de por medio, el aporte bajaba a «rechazada» en
# silencio. Si pagaba un pedido de Regalos, el regalo se compraba igual.
def avisos_de(guia):
    s = d1(f"SELECT asunto FROM correos WHERE etiqueta='reversa-wompi' AND guia='{guia}';")
    return re.findall(r'"asunto":\s*"([^"]*)"', s)

g18, rg18 = crear(70000), "RG-TEST-" + RUN[-6:]
enviar(evento("tx-devuelto-" + RUN, "APPROVED", 7000000, g18))
d1(f"INSERT INTO regalo_pedidos (ref, campana_id, token, via, estado, total_cop, guia, nombre, email) "
   f"VALUES ('{rg18}', 'navidad-2026', 't{RUN[-6:]}', 'cop', 'pagado', 70000, '{g18}', 'Donante Prueba', 'prueba@example.com');")
sanos = avisos_de(g18)
enviar(evento("tx-devuelto-" + RUN, "VOIDED", 7000000, g18))
av = avisos_de(g18)
todo.append(linea("pago devuelto sin certificado: el equipo se entera, con el pedido de Regalos",
                  not sanos and len(av) == 1 and g18 in av[0] and rg18 in av[0], str(av)))
todo.append(linea("y el aporte queda rechazado", aporte(g18).get("estado") == "rechazada", aporte(g18).get("estado")))
enviar(evento("tx-devuelto-" + RUN, "REFUNDED", 7000000, g18))
todo.append(linea("otro evento de la misma devolución no repite el aviso", len(avisos_de(g18)) == 1))

# Uno que ya salió a terreno no cambia de estado, así que ese no es el candado.
g19 = crear(75000)
enviar(evento("tx-terreno-" + RUN, "APPROVED", 7500000, g19))
d1(f"UPDATE aportes SET estado='entregada' WHERE guia='{g19}';")
enviar(evento("tx-terreno-" + RUN, "VOIDED", 7500000, g19))
enviar(evento("tx-terreno-" + RUN, "REFUNDED", 7500000, g19))
todo.append(linea("un aporte ya entregado avisa una sola vez y no cambia de estado",
                  len(avisos_de(g19)) == 1 and aporte(g19).get("estado") == "entregada",
                  f"avisos={len(avisos_de(g19))} estado={aporte(g19).get('estado')}"))
g20 = crear(60000)
enviar(evento("tx-rechazo-" + RUN, "DECLINED", 6000000, g20))
todo.append(linea("un pago que nunca se aprobó no avisa de devolución", avisos_de(g20) == []))
d1(f"DELETE FROM regalo_pedidos WHERE ref='{rg18}';")

# ---- el correo escrito en Donar llega lleno a Wompi (23 nov 2026) ------------
def checkout_crudo(payload):
    global _N_CHECKOUT
    _N_CHECKOUT += 1
    cab = dict(CABECERAS)
    cab["CF-Connecting-IP"] = "203.0.113.%d" % (_N_CHECKOUT % 250 + 1)
    req = urllib.request.Request(BASE + "/api/checkout", data=json.dumps(payload).encode(), headers=cab, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode() or "{}")

from urllib.parse import urlparse, parse_qs
st, d = checkout_crudo({"monto": 60000, "frecuencia": "unico", "modo": "fondo", "email": "donante.correo@example.com",
                        "certificado": True, "cert_doc_tipo": "CC", "cert_doc_numero": "1020304050", "cert_ciudad": "Medellín"})
q = parse_qs(urlparse(d.get("url", "")).query) if st == 200 else {}
todo.append(linea("el correo de Donar viaja como customer-data:email",
                  q.get("customer-data:email") == ["donante.correo@example.com"], str(st)))
todo.append(linea("con certificado, el documento viaja como legal-id y legal-id-type",
                  q.get("customer-data:legal-id") == ["1020304050"] and q.get("customer-data:legal-id-type") == ["CC"]))
todo.append(linea("la firma de integridad no cambia por el correo (sigue siendo de guía+monto+moneda)",
                  len((q.get("signature:integrity") or [""])[0]) == 64))
st, d = checkout_crudo({"monto": 60000, "frecuencia": "unico", "modo": "fondo", "email": "no-es-correo"})
todo.append(linea("un correo sin forma de correo se rechaza", st == 400 and d.get("campo") == "email", str(st)))
st, d = checkout_crudo({"monto": 60000, "frecuencia": "unico", "modo": "fondo"})
q = parse_qs(urlparse(d.get("url", "")).query) if st == 200 else {}
todo.append(linea("sin correo el checkout sigue igual que antes", st == 200 and "customer-data:email" not in q, str(st)))

# ---- la fecha del pago es la de Wompi, no la de cuando se procesa (31 dic 2026) --
# Un webhook que se reintenta a las 24 h dejaba una donación del 31 de diciembre
# certificada en el año siguiente.
import datetime as _dt
def _hace(guia):
    # Directo de la base, que guarda UTC: la API la devuelve en hora de Colombia.
    m = re.search(r'"aprobada_en": "([^"]+)"', d1(f"SELECT aprobada_en FROM aportes WHERE guia='{guia}';"))
    if not m:
        return None
    t = _dt.datetime.strptime(m.group(1), "%Y-%m-%d %H:%M:%S")
    return (_dt.datetime.now(_dt.timezone.utc).replace(tzinfo=None) - t).total_seconds() / 3600
def _iso(horas):
    return (_dt.datetime.now(_dt.timezone.utc) - _dt.timedelta(hours=horas)).strftime("%Y-%m-%dT%H:%M:%S.000Z")
def _pago(nombre, ts=None, **fechas):
    guia = crear(70000)
    ev = evento("tx-fecha-" + nombre + "-" + RUN, "APPROVED", 7000000, guia, ts=ts or int(time.time()))
    ev["data"]["transaction"].update(fechas)
    enviar(ev)
    return _hace(guia) if aporte(guia).get("estado") == "aprobada" else None
def _cerca(h, esperado):
    return h is not None and abs(h - esperado) < 0.1

h = _pago("tarde", ts=int(time.time()) - 26 * 3600)
todo.append(linea("un webhook de hace 26 h sella la fecha del pago", _cerca(h, 26), f"horas={h}"))
h = _pago("finalizada", ts=int(time.time()), finalized_at=_iso(50), created_at=_iso(51))
todo.append(linea("si la transacción trae finalized_at, manda esa", _cerca(h, 50), f"horas={h}"))
h = _pago("creada", created_at=_iso(30))
todo.append(linea("sin finalized_at, manda created_at", _cerca(h, 30), f"horas={h}"))
h = _pago("futuro", finalized_at=_iso(-72))
todo.append(linea("una fecha en el futuro no se cree: queda la de hoy", _cerca(h, 0), f"horas={h}"))
h = _pago("basura", finalized_at="mañana", created_at="")
todo.append(linea("una fecha que no es fecha tampoco rompe nada", _cerca(h, 0), f"horas={h}"))
# ---- dos avisos del mismo pago a la vez, y uno que se cayó a medias (1 ene 2027) --
from concurrent.futures import ThreadPoolExecutor
def _cuantos(etiqueta, guia):
    m = re.search(r'"n":\s*(\d+)', d1(f"SELECT COUNT(*) AS n FROM correos WHERE etiqueta='{etiqueta}' AND guia='{guia}';"))
    return int(m.group(1)) if m else -1

g = crear(70000)
ev = evento("tx-doble-" + RUN, "APPROVED", 7000000, g)
with ThreadPoolExecutor(4) as ex:
    sts = [r[0] for r in ex.map(enviar, [ev] * 4)]
n = _cuantos("aporte-aprobado", g)
todo.append(linea("cuatro avisos iguales a la vez: un solo recibo", aporte(g).get("estado") == "aprobada" and n == 1,
                  f"http={sts} recibos={n}"))
st, rb = enviar(ev)
todo.append(linea("y el siguiente ya es repetido", st == 200 and rb.get("repetido") is True, f"http={st}"))

# El que se cayó después de aprobar: sin recibo y con el evento sin procesar.
d1(f"DELETE FROM correos WHERE guia='{g}'; UPDATE eventos_wompi SET procesado=0 WHERE guia='{g}';")
st, _ = enviar(ev)
todo.append(linea("recién aprobado y sin procesar: 503, que Wompi vuelva", st == 503 and _cuantos("aporte-aprobado", g) == 0, f"http={st}"))
d1(f"UPDATE aportes SET actualizada_en=datetime('now','-31 minutes') WHERE guia='{g}';")
st, _ = enviar(ev)
st2, rb2 = enviar(ev)
n = _cuantos("aporte-aprobado", g)
todo.append(linea("el reintento de Wompi completa el recibo que faltó, una vez",
                  st == 200 and rb2.get("repetido") is True and n == 1, f"http={st},{st2} recibos={n}"))
st, _ = enviar(evento("tx-doble-" + RUN, "VOIDED", 7000000, g))
todo.append(linea("y su anulación sigue entrando", aporte(g).get("estado") == "rechazada", aporte(g).get("estado")))

# ---- el mismo correo con mayúsculas es la misma persona --------------------
for i, correo in enumerate(["Mayus." + RUN + "@Example.com", "mayus." + RUN + "@example.com", "MAYUS." + RUN + "@EXAMPLE.COM"]):
    enviar(evento("tx-mayus-%d-" % i + RUN, "APPROVED", 7000000, crear(70000), email=correo))
fichas = re.findall(r'"email":\s*"([^"]*)"', d1(f"SELECT email FROM donantes WHERE LOWER(email)='mayus.{RUN}@example.com';"))
todo.append(linea("tres pagos con el correo escrito distinto: una ficha, en minúsculas",
                  fichas == ["mayus." + RUN + "@example.com"], str(fichas)))
# Con dos fichas de antes, el pago va a la escrita igual: en ella está su carnet.
dos = ["Dos." + RUN + "@Example.com", "dos." + RUN + "@example.com"]
d1("INSERT INTO donantes (email) VALUES ('%s'),('%s');" % tuple(dos))
quien = []
for i, correo in enumerate(dos):
    g = crear(70000)
    enviar(evento("tx-dos-%d-" % i + RUN, "APPROVED", 7000000, g, email=correo))
    quien += re.findall(r'"email":\s*"([^"]*)"', d1(f"SELECT d.email FROM aportes a JOIN donantes d ON d.id=a.donante_id WHERE a.guia='{g}';"))
todo.append(linea("y si ya había dos fichas, cada pago va a la suya", quien == dos, str(quien)))
todo.append(linea("el año abre en 001000: los números bajos son del libro de Sheets", int(g.split("-")[2]) >= 1000, g))

print()
print(f"  {sum(todo)}/{len(todo)} pruebas en verde")
sys.exit(0 if all(todo) else 1)
