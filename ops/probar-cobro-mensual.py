#!/usr/bin/env python3
"""Pruebas del cobro mensual de la membresía (Wompi + fuente de pago).

Uso:
    node ops/probar-dinero.mjs cobro-mensual

QUÉ VIGILA. Este es el único código del proyecto que mueve dinero SOLO, sin que
nadie mire. Tenía tres fallos del mismo tipo que los del aviso del séptimo día:
el sistema creía que iba bien.

  1. DOBLE COBRO. `ultimo_cobro_en` solo se escribe cuando el cobro termina
     bien. Si el fetch reventaba DESPUÉS de que Wompi creara la transacción, la
     suscripción se quedaba con la fecha vieja y al día siguiente el cron
     cobraba otra vez, con guía nueva. Dos cobros el mismo mes.

  2. UN RECHAZO POR WEBHOOK NO CONTABA. El tope de tres rechazos vivía dentro de
     la rama de fallo inmediato, y con tarjeta eso casi nunca ocurre: Wompi
     acepta con 201 y deja PENDING; el rechazo llega después. Así que `r.ok`
     era true, se contaba como cobro bueno, y el contador de rechazos no se
     consultaba nunca. Una tarjeta caída mes tras mes no suspendía nada.

  3. LOS RECHAZOS DE LA TARJETA ANTERIOR CONTABAN CONTRA LA NUEVA (31 dic 2026).
     El correo del tercer rechazo pedía registrar otra tarjeta y prometía
     cobrar con ella; el día del reintento la membresía se suspendía sin
     probarla. Por eso aquí se lee el correo que sale (hacia un Resend de
     mentira) y después se corre el cobro: los dos tienen que decir lo mismo.

  4. LA FECHA SE CORRÍA (31 dic 2026). «Hace un mes» se medía al segundo, así
     que cada cobro salía un día después que el anterior, y quien empezaba un
     30 o 31 de enero cobraba dos veces en marzo. Ahora es una vez por mes, el
     día en que empezó, y las páginas y los correos anuncian esa misma fecha.

EL MECANISMO DEL ARREGLO es la unicidad de `reference` en Wompi: reintentar con
la MISMA guía no puede cobrar dos veces. O Wompi nunca la recibió y el cobro
sale, o ya la tiene y responde 422, que es como nos enteramos.

Esa rama —la de la referencia duplicada— NO se prueba aquí porque depende de que
Wompi tenga esa referencia guardada, que es estado de su lado y no del nuestro.
Se comprobó a mano el 21 sep 2026 contra el sandbox, reintentando GG-2026-000001:

    cobro mensual {"revisadas":1,"creados":0,"yaEstaban":1,"fallidos":0}
    cobro ya estaba en la pasarela w-doble GG-2026-000001
    -> aportes: 1 (no se creó otro) · ultimo_cobro_en al día · estado activa

OJO: las pruebas de abajo SÍ llaman al sandbox de Wompi con la fuente de pago
falsa 999999, que Wompi rechaza con «No existe la fuente de pago». Eso es lo
buscado: lo que se mide es cuántas FILAS se crean de nuestro lado, y esas se
escriben antes de la llamada.
"""
import calendar, datetime, hashlib, http.server, json, os, re, subprocess, sys, threading, time, urllib.request

BASE = os.environ.get("BASE", "http://localhost:8797")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-cobro")
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CWD = os.environ.get("CWD", RAIZ)
SUB = "w-cobro"
CORREO = "cobro@ejemplo.invalid"
RUN = str(int(time.time()))
if not os.environ.get("PUERTO_RESEND"):
    sys.exit("Córrela con: node ops/probar-dinero.mjs cobro-mensual (él levanta el Worker apuntando al Resend de mentira)")

okc = failc = 0


def linea(ok, texto):
    global okc, failc
    if ok:
        okc += 1
        print("ok     " + texto)
    else:
        failc += 1
        print("NO OK  " + texto)
    return bool(ok)


def sql(cmd):
    r = subprocess.run(
        ["npx", "wrangler", "d1", "execute", "givegrow-privado", "--local",
         "--persist-to", PERSIST, "--json", "--command", cmd],
        cwd=CWD, capture_output=True, text=True)
    m = re.search(r"\[\s*\{.*", r.stdout, re.S)
    if not m:
        sys.exit("SQL falló: " + (r.stderr or r.stdout)[:400])
    return json.loads(m.group(0))[0]["results"]


def uno(cmd, col):
    r = sql(cmd)
    return r[0][col] if r else None


def cron():
    urllib.request.urlopen(BASE + "/cdn-cgi/handler/scheduled").read()
    time.sleep(12)


def base(idioma="es", ultimo=40):
    """Suscripción activa con su último cobro hace `ultimo` días. La tarjeta es
    vieja, de hace 150: con una de «ahora», ningún rechazo sembrado sería suyo."""
    sql("DELETE FROM aportes; DELETE FROM suscripciones; DELETE FROM fuentes_pago; DELETE FROM donantes;"
        "INSERT INTO donantes (nombre,email) VALUES ('Prueba Cobro','%s');" % CORREO +
        "INSERT INTO fuentes_pago (proveedor,fuente_ref,tipo,estado,email,marca,ultimos_cuatro,creada_en) "
        "VALUES ('wompi','999999','CARD','AVAILABLE','%s','VISA','4242',datetime('now','-150 days'));" % CORREO +
        "INSERT INTO suscripciones (id,proveedor,estado,nivel,monto_centavos,moneda,frecuencia,"
        "donante_id,idioma,fuente_id,token,creada_en,ultimo_cobro_en) VALUES "
        "('%s','wompi','activa','retono',5000000,'COP','mensual',(SELECT id FROM donantes LIMIT 1),'%s',"
        "(SELECT id FROM fuentes_pago LIMIT 1),'cccccccccccccccccccccccccccccccc',"
        "datetime('now','-150 days'),datetime('now','-%d days'))" % (SUB, idioma, ultimo))


def aporte(guia, estado, dias, wompi=None):
    sql("INSERT INTO aportes (guia,estado,monto_centavos,moneda,modo,frecuencia,idioma,token,"
        "proveedor,suscripcion,donante_id,wompi_estado,creada_en) VALUES "
        "('%s','%s',5000000,'COP','fondo','mensual','es','t-%s','wompi','%s',"
        "(SELECT id FROM donantes LIMIT 1),%s,datetime('now','-%d days'))"
        % (guia, estado, guia, SUB, ("'" + wompi + "'") if wompi else "NULL", dias))


def filas():
    return uno("SELECT COUNT(*) n FROM aportes WHERE suscripcion='%s'" % SUB, "n")


# ---- el correo y el reloj, para seguir un rechazo hasta el día del reintento ----
BUZON = []


class Resend(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        b = json.loads(self.rfile.read(int(self.headers.get("content-length") or 0)) or b"{}")
        BUZON.append({"para": (b.get("to") or [""])[0], "texto": b.get("text") or "", "html": b.get("html") or ""})
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'{"id":"prueba"}')

    def log_message(self, *a):
        pass


threading.Thread(target=http.server.ThreadingHTTPServer(
    ("127.0.0.1", int(os.environ["PUERTO_RESEND"])), Resend).serve_forever, daemon=True).start()


def secreto():
    v = os.environ.get("WOMPI_EVENTS_SECRET")
    if v:
        return v.strip()
    for l in open(os.path.join(RAIZ, ".dev.vars")):
        if l.strip().startswith("WOMPI_EVENTS_SECRET="):
            return l.split("=", 1)[1].strip()
    sys.exit("No encontré WOMPI_EVENTS_SECRET (ver ops/dev-vars-ejemplo.txt).")


def avisa(guia, como):
    """El webhook de la pasarela, firmado como de verdad."""
    tx, ts = "tx-" + RUN + "-" + guia, int(time.time())
    firma = hashlib.sha256((tx + como + "5000000" + str(ts) + secreto()).encode()).hexdigest()
    t = {"id": tx, "status": como, "amount_in_cents": 5000000, "currency": "COP", "reference": guia,
         "payment_method_type": "CARD", "customer_email": CORREO}
    urllib.request.urlopen(urllib.request.Request(
        BASE + "/api/wompi/eventos", method="POST",
        headers={"content-type": "application/json", "user-agent": "Mozilla/5.0 Chrome/140.0"},
        data=json.dumps({"event": "transaction.updated", "data": {"transaction": t}, "timestamp": ts,
                         "environment": "test", "signature": {"checksum": firma, "properties": [
                             "transaction.id", "transaction.status", "transaction.amount_in_cents"]}}).encode()), timeout=30).read()


def rechaza(guia):
    """El cobro de hoy, rechazado. Devuelve el texto del correo que le salió al
    donante."""
    aporte(guia, "pendiente", 0)
    antes = len(BUZON)
    avisa(guia, "DECLINED")
    for _ in range(20):
        mios = [c for c in BUZON[antes:] if c["para"] == CORREO]
        if mios:
            return mios[0]["texto"]
        time.sleep(0.5)
    return ""


def pasan(dias):
    """Corre el reloj: todo lo sembrado queda `dias` días más atrás."""
    m = "'-%d days'" % dias
    sql("UPDATE aportes SET creada_en = datetime(creada_en,%s);" % m +
        "UPDATE fuentes_pago SET creada_en = datetime(creada_en,%s);" % m +
        "UPDATE suscripciones SET ultimo_cobro_en = datetime(ultimo_cobro_en,%s), "
        "reintento_en = datetime(reintento_en,%s)" % (m, m))


MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
         "septiembre", "octubre", "noviembre", "diciembre"]


def dia_co(mas=0):
    """La fecha de hoy en Colombia, más `mas` días."""
    return (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5)).date() + datetime.timedelta(days=mas)


def larga(d):
    return "%d de %s de %d" % (d.day, MESES[d.month - 1], d.year)


def mes_de(d, k, dia):
    """El día `dia` del mes que está `k` meses después del de `d`, o el último si no existe."""
    a, m = divmod(d.year * 12 + d.month - 1 + k, 12)
    return datetime.date(a, m + 1, min(dia, calendar.monthrange(a, m + 1)[1]))


def siguiente(alta, ultimo):
    """Cuándo toca el cobro que sigue. Escrito aparte del Worker, para compararlos."""
    d = next(x for x in (mes_de(ultimo, 0, alta.day), mes_de(ultimo, 1, alta.day)) if x > ultimo)
    return max(d, ultimo + datetime.timedelta(days=20))


def estado():
    return uno("SELECT estado FROM suscripciones WHERE id='%s'" % SUB, "estado")


print("== cada membresía, el día del mes en que empezó ==")
# Todas de una vez: una siembra, un cobro y una consulta. Las horas de «último
# cobro» y de reintento son las 23:59 de Colombia, más tarde que cualquier
# corrida: comparando segundos, a ninguna le tocaría hoy.
hoy, TARDE = dia_co(), " 04:59:00"
utc = lambda d: (d + datetime.timedelta(days=1)).isoformat() + TARDE   # las 23:59 de ese día en Colombia
alta = lambda d: datetime.date(hoy.year - 1, 8, d.day)                 # agosto: tiene los 31 días
manana = dia_co(1)
CASOS = [  # id, alta, último cobro, reintento
    ("w-hoy", alta(hoy), mes_de(hoy, -1, hoy.day), None),
    ("w-manana", alta(manana), mes_de(manana, -1, manana.day), None),
    ("w-reintento", alta(dia_co(-3)), dia_co(-3), hoy),
    ("w-otro-mes", alta(hoy), dia_co(-24), None),
]
sql("INSERT INTO donantes (nombre,email) VALUES ('Prueba Cobro','%s');" % CORREO +
    "INSERT INTO fuentes_pago (proveedor,fuente_ref,tipo,estado,email) VALUES ('wompi','999999','CARD','AVAILABLE','%s');" % CORREO +
    "".join("INSERT INTO suscripciones (id,proveedor,estado,nivel,monto_centavos,moneda,frecuencia,donante_id,"
            "fuente_id,token,creada_en,ultimo_cobro_en,reintento_en) VALUES ('%s','wompi','activa','retono',5000000,'COP',"
            "'mensual',(SELECT id FROM donantes LIMIT 1),(SELECT id FROM fuentes_pago LIMIT 1),'%s','%s','%s',%s);"
            % (i, hashlib.md5(i.encode()).hexdigest(), utc(a), utc(u), "'%s'" % utc(r) if r else "NULL") for i, a, u, r in CASOS) +
    # Un reintento de hace 24 días, ya aprobado, es del mes pasado: no tapa el cobro de hoy.
    "INSERT INTO aportes (guia,estado,monto_centavos,moneda,modo,frecuencia,idioma,token,proveedor,suscripcion,creada_en) "
    "VALUES ('GG-2026-000890','aprobada',5000000,'COP','fondo','mensual','es','t-890','wompi','w-otro-mes','%s')" % utc(dia_co(-24)))
for i, a, u, r in CASOS:
    h = urllib.request.urlopen(urllib.request.Request(
        BASE + "/pago/listo?ok=1&sub=1&t=" + hashlib.md5(i.encode()).hexdigest(),
        headers={"user-agent": "Mozilla/5.0 Chrome/140.0"})).read().decode()
    f = larga(r or siguiente(a, u))
    linea("Hacia el " + f + "," in h, "%s: la página anuncia el %s" % (i, f))
urllib.request.urlopen(BASE + "/cdn-cgi/handler/scheduled").read()
for _ in range(4):
    time.sleep(3)
    n = {x["s"]: x["n"] for x in sql("SELECT suscripcion s, COUNT(*) n FROM aportes WHERE guia <> 'GG-2026-000890' GROUP BY 1")}
    if len(n) >= 3:
        break
linea(n.get("w-hoy") == 1, "a la que le toca hoy se le cobra hoy, no mañana")
linea("w-manana" not in n, "y a la de mañana todavía no")
linea(n.get("w-reintento") == 1, "el reintento prometido para hoy sale hoy")
linea(n.get("w-otro-mes") == 1, "un cobro aprobado hace 24 días no se confunde con el de este mes")

print("\n== un intento SIN RESOLVER del día anterior ==")
print("   (el fetch reventó; Wompi pudo haber creado la transacción o no)")
base()
aporte("GG-2026-000900", "intencion", 1, "sin_respuesta")
cron()
linea(filas() == 1,
      "NO se crea un segundo aporte: el cobro se reintenta, no se duplica (filas=%s)" % filas())
linea(uno("SELECT COUNT(DISTINCT guia) n FROM aportes WHERE suscripcion='%s'" % SUB, "n") == 1
      and uno("SELECT guia FROM aportes WHERE suscripcion='%s' LIMIT 1" % SUB, "guia") == "GG-2026-000900",
      "el reintento reusa la MISMA guía, que es lo que hace imposible el doble cobro")

print("\n== un cobro YA APROBADO de este periodo ==")
print("   (el webhook lo aprobó, pero la suscripción se quedó sin fecha)")
base()
aporte("GG-2026-000910", "aprobada", 3)
cron()
linea(filas() == 1, "no se vuelve a cobrar algo que ya se cobró (filas=%s)" % filas())
linea(uno("SELECT ultimo_cobro_en FROM suscripciones WHERE id='%s'" % SUB, "ultimo_cobro_en") is not None
      and uno("SELECT julianday('now')-julianday(ultimo_cobro_en) d FROM suscripciones WHERE id='%s'" % SUB, "d") < 1,
      "y la suscripción se pone al día sola, para no volver a intentarlo mañana")

print("\n== una tarjeta RECHAZADA sí se reintenta ==")
base()
aporte("GG-2026-000920", "rechazada", 3)
cron()
linea(filas() == 2, "se crea un cobro nuevo, con guía nueva (filas=%s)" % filas())

print("\n== tres rechazos, vengan de donde vengan ==")
print("   (los pone el webhook, así que el código viejo nunca los contaba)")
base()
aporte("GG-2026-000801", "rechazada", 70)
aporte("GG-2026-000802", "rechazada", 40)
aporte("GG-2026-000803", "rechazada", 10)
antes = len(BUZON)
cron()
linea(uno("SELECT estado FROM suscripciones WHERE id='%s'" % SUB, "estado") == "suspendida",
      "la suscripción queda suspendida")
linea(uno("SELECT cancelada_motivo FROM suscripciones WHERE id='%s'" % SUB, "cancelada_motivo")
      == "tres cobros rechazados",
      "y queda anotado por qué")
pausa = [c["texto"] for c in BUZON[antes:] if c["para"] == CORREO]
linea(len(pausa) == 1 and "Pausamos tu membresía" in pausa[0] and "No te vamos a cobrar más" in pausa[0]
      and "/membresias" in pausa[0], "y se le avisa una vez, con cómo empezar de nuevo (%s)" % len(pausa))
linea(filas() == 3, "y NO se intenta un cuarto cobro (filas=%s)" % filas())

print("\n== el tercer rechazo: el correo avisa y la MISMA tarjeta no se vuelve a cobrar ==")
base(ultimo=0)
aporte("GG-2026-000811", "rechazada", 34)
aporte("GG-2026-000812", "rechazada", 31)
t = rechaza("GG-2026-000813")
print("   | " + "\n   | ".join(l for l in t.split("\n")[:5] if l))
linea("Es el tercer rechazo con esta tarjeta." in t, "el correo dice que es el tercero con esta tarjeta")
linea(re.search(r"Si registras otra antes del \d+ de [a-z]+ de \d{4}, haremos el cobro con ella\.", t),
      "que si registra otra antes de esa fecha, se cobra con ella")
linea("tu membresía se pausa y no te cobramos más" in t and "empiézala de nuevo en" in t,
      "y que si no, se pausa, no se le cobra más y cómo retomarla")
linea("una vez más" not in t and "sigue activa" not in t, "sin prometer un intento que no va a pasar")
pasan(3)
cron()
linea(estado() == "suspendida" and filas() == 3,
      "el día del reintento se suspende sin un cuarto cobro (estado=%s, filas=%s)" % (estado(), filas()))

print("\n== lo mismo, pero registra OTRA tarjeta antes del reintento ==")
print("   (antes: se suspendía sin probarla y sin avisar)")
base("en", ultimo=0)
aporte("GG-2026-000821", "rechazada", 34)
aporte("GG-2026-000822", "rechazada", 31)
t = rechaza("GG-2026-000823")
print("   | " + "\n   | ".join(l for l in t.split("\n")[:5] if l))
linea("This is the third decline with this card." in t
      and re.search(r"before [A-Z][a-z]+ \d+, \d{4}, we will charge that one\.", t)
      and "will be paused and we will not charge you again" in t and "start again at" in t and "/pago/metodo?lang=en" in t and "once more" not in t and "$50.000" not in t,
      "el correo en inglés dice lo mismo que el español")
pasan(1)
# Lo que hace /pago/metodo sin monto: guarda la fuente y le ata la membresía.
sql("INSERT INTO fuentes_pago (proveedor,fuente_ref,tipo,estado,email,marca,ultimos_cuatro) "
    "VALUES ('wompi','888888','CARD','AVAILABLE','%s','VISA','1111');" % CORREO +
    "UPDATE suscripciones SET fuente_id = (SELECT id FROM fuentes_pago WHERE fuente_ref='888888')")
pasan(2)
cron()
linea(estado() == "activa" and filas() == 4,
      "el día del reintento SÍ se cobra con la nueva (estado=%s, filas=%s)" % (estado(), filas()))

print("\n== el tercero cae en el reintento: este mes ya no hay otro ==")
base(ultimo=0)
aporte("GG-2026-000831", "rechazada", 34)
aporte("GG-2026-000832", "rechazada", 3)
t = rechaza("GG-2026-000833")
prox = larga(siguiente(dia_co(-150), dia_co()))
linea("Es el tercer rechazo con esta tarjeta." in t and "antes del próximo cobro, el " + prox + "," in t
      and "sigue activa" not in t, "el correo dice la fecha del próximo cobro (%s) y no promete de más" % prox)

print("\n== el primer cobro rechazado: «otra tarjeta» conserva el programa y el idioma ==")
base("en", ultimo=0)
sql("UPDATE suscripciones SET estado='pendiente', destino='ndf-plato'")
t = rechaza("GG-2026-000835")
linea("/pago/metodo?monto=50000&destino=ndf-plato&lang=en" in t and estado() == "fallida",
      "el botón vuelve al mismo programa, en inglés (estado=%s)" % estado())

print("\n== un rechazo que ya cumple cien días el día del reintento ==")
print("   (el correo y el cobro tienen que contar igual, aunque los separen tres días)")
base(ultimo=0)
aporte("GG-2026-000841", "rechazada", 99)
aporte("GG-2026-000842", "rechazada", 40)
t = rechaza("GG-2026-000843")
linea("Lo intentaremos una vez más" in t and "se pausa" not in t, "el correo promete el intento que sí va a hacerse")
pasan(3)
cron()
linea(estado() == "activa" and filas() == 4, "y se hace (estado=%s, filas=%s)" % (estado(), filas()))

print("\n== una suscripción cancelada no se cobra ==")
base()
sql("UPDATE suscripciones SET estado='cancelada' WHERE id='%s'" % SUB)
cron()
linea(filas() == 0, "cero intentos sobre una membresía dada de baja (filas=%s)" % filas())

print("\n== el panel cuenta lo cobrado, no lo intentado ==")
base(ultimo=0)
aporte("GG-2026-000844", "aprobada", 31)
rechaza("GG-2026-000845")
sql("UPDATE suscripciones SET cobros = 2")
s = [x for x in json.load(urllib.request.urlopen(BASE + "/api/admin/suscripciones"))["suscripciones"] if x["id"] == SUB][0]
linea(s["cobros"] == 1 and s["rechazos"] == 1, "un cobro y un rechazo, aunque los intentos fueron dos (%s, %s)" % (s["cobros"], s["rechazos"]))
linea(s["reintenta"] is True and s["proximo"] == str(dia_co(3)), "y la fecha del reintento (%s)" % s["proximo"])

print("\n== el primer cobro se confirma tarde, cuando la persona ya empezó otra ==")
# Va de último: la aprobación emite un carnet, y con él `base` ya no puede borrar.
base(ultimo=0)
sql("INSERT INTO suscripciones (id,proveedor,estado,nivel,monto_centavos,moneda,frecuencia,donante_id,token,ultimo_cobro_en) "
    "SELECT 'w-segunda',proveedor,estado,nivel,monto_centavos,moneda,frecuencia,donante_id,'%s',datetime('now') FROM suscripciones;"
    "UPDATE suscripciones SET estado='pendiente' WHERE id='%s'" % ("d" * 32, SUB))
aporte("GG-2026-000851", "pendiente", 2)
avisa("GG-2026-000851", "APPROVED")
n = sql("SELECT (SELECT COUNT(*) FROM suscripciones WHERE estado='activa') a, (SELECT estado FROM aportes WHERE guia='GG-2026-000851') e, "
        "(SELECT COUNT(*) FROM incidentes WHERE origen='membresia-doble') i")[0]
linea(n["a"] == 1 and estado() == "cancelada" and n["e"] == "aprobada" and n["i"] == 1,
      "queda una sola activa y el cobro de más se avisa en el panel (%s, %s)" % (estado(), n))

print("\n== resumen ==")
print("%d ok · %d fallos" % (okc, failc))
sys.exit(1 if failc else 0)
