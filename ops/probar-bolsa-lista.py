#!/usr/bin/env python3
"""Pruebas de la lista de aportes de la bolsa común en /admin/regalos (0072).

Uso:   node ops/probar-dinero.mjs bolsa-lista

QUÉ VIGILA. El recuadro «Bolsa común» daba solo totales por moneda: para saber
quién aportó había que buscar en la tabla de Pedidos la marca «bolsa común».
Ahora GET /api/admin/regalos trae `bolsa.aportes`, uno por aporte PAGADO, del
más viejo al más nuevo (el orden en que la bolsa los gasta), con lo usado, lo
disponible y los niños a los que llegó su dinero. Lo pendiente no cuenta, y un
pedido que compró un regalo directo no es un aporte a la bolsa.

Y EL SEGUIMIENTO DE QUIEN APORTÓ AL FONDO (24 dic 2026). Un aporte sin niño ve
las actas publicadas de la campaña en Uribia o La Guajira, de un día posterior
al de su pago, y ninguna otra.
"""
import json, os, re, subprocess, sys, urllib.error, urllib.request

BASE = os.environ.get("BASE", "http://localhost:8797")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-bolsa-lista")
DB = os.environ.get("DB", "givegrow-privado")
CWD = os.environ.get("CWD", os.getcwd())
WRANGLER = os.environ.get("WRANGLER", "npx wrangler").split()
okc = failc = 0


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
    return json.loads(m.group(0))[0]["results"]


def pedir(ruta, cuerpo=None):
    cab = {"content-type": "application/json", "Origin": BASE}
    req = urllib.request.Request(BASE + ruta, data=json.dumps(cuerpo).encode() if cuerpo is not None else None, headers=cab)
    try:
        r = urllib.request.urlopen(req)
        return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"{}")
        except Exception:
            return e.code, {}


def pagina(ruta):
    try:
        with urllib.request.urlopen(BASE + ruta) as r:
            return r.status, r.read().decode("utf-8")
    except urllib.error.HTTPError as e:
        return e.code, ""


def bolsa():
    st, d = pedir("/api/admin/regalos")
    return st, (d.get("bolsa") or {})


# --- siembra: un juguete de 60.000 pesos, un niño publicado y cinco pedidos
sql("UPDATE regalo_categorias SET valor_cop = 60000 WHERE id = 'juguete'")
sql("INSERT INTO regalo_ninos (id, campana_id, zona_id, codigo, nombre, nombre_publico, edad, genero, acudiente_nombre, autoriza_datos) "
    "VALUES (9901, 'navidad-2026', 'leticia', 'LET-9901', 'Niña Prueba Bolsa', 'Ana', 7, 'nina', 'Acudiente Prueba', 1)")
sql("INSERT INTO regalos (id, nino_id, campana_id, zona_id, codigo, categoria_id, deseo_es, estado, publicado_en) "
    "VALUES (9901, 9901, 'navidad-2026', 'leticia', 'LET-9901', 'juguete', 'Una pelota', 'publicado', datetime('now'))")
sql("INSERT INTO regalo_pedidos (ref, campana_id, token, via, canal, moneda, estado, total_cop, total_eur, guia, nombre, email, pagado_en, bolsa) VALUES "
    "('RG-2026-990002', 'navidad-2026', 't2', 'cop', NULL, 'COP', 'pagado', 50000, NULL, 'GG-2026-990002', 'Segunda Aportante', 'b2@example.com', '2026-11-21 15:00:00', 1), "
    "('RG-2026-990001', 'navidad-2026', 't1', 'cop', NULL, 'COP', 'pagado', 40000, NULL, 'GG-2026-990001', 'Primera <b>Aportante</b>', 'b1@example.com', '2026-11-20 15:00:00', 1), "
    "('RG-2026-990003', 'navidad-2026', 't3', 'cop', NULL, 'COP', 'pendiente', 30000, NULL, NULL, 'Pendiente Aportante', 'b3@example.com', NULL, 1), "
    "('RG-2026-990004', 'navidad-2026', 't4', 'usd', 'banco', 'EUR', 'pagado', NULL, 25, NULL, 'Aportante Euros', 'b4@example.com', '2026-11-22 15:00:00', 1), "
    "('RG-2026-990005', 'navidad-2026', 't5', 'cop', NULL, 'COP', 'pagado', 60000, NULL, 'GG-2026-990005', 'Compra Directa', 'b5@example.com', '2026-11-19 15:00:00', 0)")

# --- antes de financiar nada
st, B = bolsa()
A = B.get("aportes") or []
refs = [a.get("ref") for a in A]
linea(st == 200, "GET /api/admin/regalos responde 200 (%s)" % st)
linea(refs == ["RG-2026-990001", "RG-2026-990002", "RG-2026-990004"],
      "solo los aportes PAGADOS a la bolsa, del más viejo al más nuevo: %s" % refs)
linea("RG-2026-990003" not in refs, "el aporte pendiente no aparece")
linea("RG-2026-990005" not in refs, "la compra directa de un regalo no es un aporte a la bolsa")
por = {a["ref"]: a for a in A}
a1 = por.get("RG-2026-990001", {})
linea(a1.get("nombre") == "Primera <b>Aportante</b>" and a1.get("guia") == "GG-2026-990001",
      "trae el nombre tal cual (el escape es del cliente) y la guía")
linea(a1.get("moneda") == "COP" and a1.get("aportado") == 40000 and a1.get("usado") == 0 and a1.get("ninos") == [],
      "antes de financiar: aportó 40.000, usado 0, a ningún niño (%s)" % a1)
linea(a1.get("canal") == "Wompi" and por.get("RG-2026-990004", {}).get("canal") == "al banco",
      "el canal: Wompi para pesos, «al banco» para el giro en euros")
a4 = por.get("RG-2026-990004", {})
linea(a4.get("moneda") == "EUR" and a4.get("aportado") == 25, "el aporte en euros sale en euros (%s)" % a4)
linea(bool(a1.get("pagado_en")) and a1["pagado_en"].startswith("2026-11-20"), "trae la fecha de pago en hora de Colombia (%s)" % a1.get("pagado_en"))
linea(all("email" not in a for a in A), "la lista no lleva correos: para eso está la tabla de Pedidos")
linea((B.get("monedas") or {}).get("COP", {}).get("aportado") == 90000, "el resumen por moneda sigue igual: 90.000 en pesos")

# --- financiar LET-9901 (60.000) desde la bolsa en pesos: toma 40.000 del más viejo y 20.000 del siguiente
st, d = pedir("/api/admin/regalos/bolsa-asignar", {"codigo": "LET-9901", "moneda": "COP"})
linea(st == 200, "financiar LET-9901 desde la bolsa responde 200 (%s %s)" % (st, d))
st, B = bolsa()
por = {a["ref"]: a for a in (B.get("aportes") or [])}
a1, a2 = por.get("RG-2026-990001", {}), por.get("RG-2026-990002", {})
linea(a1.get("usado") == 40000 and a1.get("ninos") == ["LET-9901"], "el más viejo quedó usado entero y llegó a LET-9901 (%s)" % a1)
linea(a2.get("usado") == 20000 and a2.get("ninos") == ["LET-9901"], "el siguiente puso los 20.000 que faltaban (%s)" % a2)
linea(por.get("RG-2026-990004", {}).get("ninos") == [], "el de euros no se tocó")
linea(B.get("regalos") == 1, "regalos financiados desde la bolsa: 1")
disp = sum(a["aportado"] - a["usado"] for a in por.values() if a["moneda"] == "COP")
c = (B.get("monedas") or {}).get("COP", {})
linea(disp == c.get("aportado", 0) - c.get("usado", 0) == 30000, "lo disponible de la lista cuadra con el saldo del resumen: 30.000")

# --- la página: la tabla existe y el nombre pasa por esc()
st, html = pagina("/admin/regalos")
linea(st == 200 and 'id="tb-bolsa"' in html, "la página trae la tabla de aportes de la bolsa")
cab = re.search(r'<tbody id="tb-bolsa">', html) and re.findall(r"<th>([^<]*)</th>", html.split('id="bolsa-saldos"')[1].split('id="tb-bolsa"')[0])
linea(cab == ["Aporte", "Aportante", "Aportó", "Usado", "Disponible", "Llegó a", "Pagado"], "columnas: %s" % cab)
st, js = pagina("/admin/regalos.js")
linea(st == 200 and "esc(a.nombre)" in js and "a.ninos.map(esc)" in js, "el nombre y los códigos se escapan al pintar (/admin/regalos.js)")

# --- el seguimiento de un aporte al fondo, sin niño: qué actas ve
T6, T7 = "a" * 32, "b" * 32
# RG-990006 pagó el 20 de diciembre a las 11:30 p. m. en Colombia (ya 21 en UTC), por la aliada: no tiene guía
sql("INSERT INTO regalo_pedidos (ref, campana_id, token, via, moneda, estado, total_usd, nombre, email, creado_en, pagado_en, bolsa) VALUES "
    "('RG-2026-990006', 'navidad-2026', '%s', 'usd', 'USD', 'pagado', 20, 'Aportante Fondo', 'b6@example.com', '2026-12-21 04:00:00', '2026-12-21 04:30:00', 1), "
    "('RG-2026-990007', 'navidad-2026', '%s', 'usd', 'USD', 'pendiente', 20, 'Sin Pagar', 'b7@example.com', '2026-12-21 04:00:00', NULL, 1)" % (T6, T7))


def seg(ref, token):
    st, d = pedir("/api/regalos/pedido/%s?t=%s" % (ref, token))
    return st, (d.get("bolsa") or {})


st, b = seg("RG-2026-990006", T6)
linea(st == 200 and b.get("usos") == [] and b.get("actas") == [], "aporte al fondo sin actas: listas vacías (%s %s)" % (st, b))
FOTO = '[{"k":"1-abcd1234.jpg","alt":"Acta firmada"}]'
sql("INSERT INTO entregas (numero, destino_id, sector, lugar, fecha, resumen, fotos, creada_por, publicada_en, anulada_en) VALUES " + ", ".join(
    "('%s', '%s', '%s', %s, '%s', 'Regalos ficticios', '%s', 'prueba', %s, %s)" % (n, d, s, l, f, FOTO, p, a) for n, d, s, l, f, p, a in [
        ("AE-2027-009901", "Navidad-2026", "URIBIA", "NULL", "2027-01-18", "datetime('now')", "NULL"),
        ("AE-2026-009902", "navidad-2026", "Alta Guajira", "'Escuela ficticia'", "2026-12-21", "datetime('now')", "NULL"),
        ("AE-2027-009903", "navidad-2026", "Rancherías", "'Zona rural de Uribia'", "2027-01-19", "datetime('now')", "NULL"),
        ("AE-2026-009904", "navidad-2026", "Uribia", "NULL", "2026-12-20", "datetime('now')", "NULL"),          # el mismo día del pago
        ("AE-2027-009905", "navidad-2026", "Uribia", "NULL", "2027-01-20", "NULL", "NULL"),                     # borrador
        ("AE-2027-009906", "navidad-2026", "Uribia", "NULL", "2027-01-20", "datetime('now')", "datetime('now')"),  # anulada
        ("AE-2027-009907", "navidad-2026", "Leticia", "NULL", "2027-01-20", "datetime('now')", "NULL"),         # otra zona
        ("AE-2027-009908", "brigada-prueba", "Uribia", "NULL", "2027-01-20", "datetime('now')", "NULL"),        # otro destino
    ]))
st, b = seg("RG-2026-990006", T6)
nums = [a.get("numero") for a in b.get("actas") or []]
linea(nums == ["AE-2027-009903", "AE-2027-009901", "AE-2026-009902"],
      "ve las tres publicadas de La Guajira posteriores a su pago, y ninguna otra: %s" % nums)
a0 = (b.get("actas") or [{}])[0]
linea(a0.get("fecha") == "2027-01-19" and a0.get("fotos") == [{"url": "/evidencia/AE-2027-009903/1-abcd1234.jpg", "alt": "Acta firmada"}],
      "cada acta trae su fecha y el enlace a su foto (%s)" % a0)
linea("creada_por" not in a0, "el acta no lleva quién la registró")
st, b = seg("RG-2026-990007", T7)
linea(st == 200 and b.get("actas") == [], "un aporte sin pagar no ve ninguna (%s)" % b)
sql("UPDATE regalo_pedidos SET token = '%s' WHERE ref = 'RG-2026-990001'" % ("c" * 32))
st, b = seg("RG-2026-990001", "c" * 32)
linea(len(b.get("usos") or []) == 1 and b.get("actas") == [], "quien ya tiene un niño asignado sigue viendo a ese niño, sin actas sueltas (%s)" % b)

print("\n%d ok, %d fallas" % (okc, failc))
sys.exit(1 if failc else 0)
