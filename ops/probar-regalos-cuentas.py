#!/usr/bin/env python3
"""Pruebas: los aportes de Regalos en las cuentas, con su destino (24 dic 2026).

Uso:   node ops/probar-dinero.mjs regalos-cuentas

QUÉ VIGILA. Los pagos de la campaña se guardan con modo «fondo» y sin
destino_id, y las cuentas los daban por «Fondo general»: también el numeral 6
del certificado, que se firma bajo juramento. Ahora:
  1. El certificado y el recibo dicen la campaña, y el panel lo enseña antes de
     emitir. Un certificado ya emitido conserva lo que decía.
  2. aportes.csv, el Resumen, los reportes, el filtro de Aportes y el aviso
     interno dicen «Regalos de diciembre 2026».
  3. «La Guajira» solo se dice cuando es seguro: la bolsa fue común a las tres
     zonas hasta el 18 dic 2026.
  4. Los euros no se suman a los pesos ni se descartan en silencio.
  5. El recorrido trae la moneda, lo que se pagó, el egreso y cuántos regalos
     lo comparten.
  6. Lo de la bolsa ya asignado a una ficha cuenta como entregado o por
     entregar; lo demás solo se dice.
  7. Nada de esto cambia el modo ni el destino_id guardados.
"""
import csv, io, json, os, re, subprocess, sys, urllib.error, urllib.parse, urllib.request, zlib

BASE = os.environ.get("BASE", "http://localhost:8797")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-regalos-cuentas")
DB = os.environ.get("DB", "givegrow-privado")
CWD = os.environ.get("CWD", os.getcwd())
WRANGLER = os.environ.get("WRANGLER", "npx wrangler").split()
okc = failc = 0
REG, FONDO = "Regalos de diciembre 2026", "Regalos de diciembre 2026 · fondo de La Guajira"
FRASE = "la campaña Regalos de diciembre 2026, de regalos de Navidad para niñas y niños de Leticia, Uribia y Medellín"
# Las guías: G = fondo general, D = dirigido, R1 = dos regalos entregados, R2 =
# un regalo sin entregar, B1 = bolsa del 18 dic (usada en parte), B2 = bolsa del
# 19 sin usar, B3 = bolsa del 19 usada en una ficha, E = euros, U = dólares.
G, D, R1, R2, B1, B2, B3, E, U = ["GG-2026-99010%d" % i for i in range(1, 10)]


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


def crudo(ruta, cuerpo=None):
    cab = {"content-type": "application/json", "Origin": BASE}
    req = urllib.request.Request(BASE + ruta, data=json.dumps(cuerpo).encode() if cuerpo is not None else None, headers=cab)
    try:
        r = urllib.request.urlopen(req)
        return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()


def pedir(ruta, cuerpo=None):
    st, b = crudo(ruta, cuerpo)
    try:
        return st, json.loads(b or b"{}")
    except Exception:
        return st, {}


def tabla(ruta):
    st, b = crudo(ruta)
    return st, list(csv.reader(io.StringIO(b.decode("utf-8-sig")), delimiter=";"))


def texto_pdf(b):
    """El texto de un PDF de pdf-lib: las cadenas hexadecimales de sus flujos."""
    t = ""
    for m in re.finditer(rb"stream\r?\n(.*?)\r?\nendstream", b, re.S):
        try:
            f = zlib.decompress(m.group(1))
        except zlib.error:
            continue
        t += " ".join(bytes.fromhex(h.decode()).decode("cp1252", "replace") for h in re.findall(rb"<([0-9A-Fa-f]+)>\s*Tj", f)) + " "
    return re.sub(r"\s+", " ", t)


def informe(tipo):
    return pedir("/api/admin/reporte?tipo=%s&anio=2026" % tipo)[1]


def seccion(d, titulo):
    return next((s for s in d.get("secciones") or [] if titulo in (s.get("titulo") or "")), {"filas": [], "columnas": [], "total": {}})


def fila(s, nombre):
    return next((f for f in s.get("filas") or [] if f.get("concepto") == nombre), {})


# --- siembra
sql("INSERT INTO donantes (id, email, nombre, doc_tipo, doc_numero, ciudad) VALUES "
    "(9901, 'cuentas@example.com', 'Donante Prueba', 'CC', '100000001', 'Medellín')")
filas = [(G, 1000000, "COP", "fondo", None, None, "es"), (D, 2000000, "COP", "dirigida", "alex", "Fundación Prueba", "es"),
         (R1, 12000000, "COP", "fondo", None, "Regalos de diciembre · RG-2026-990003", "es"),
         (R2, 6000000, "COP", "fondo", None, "December gifts · RG-2026-990004", "en"),
         (B1, 5000000, "COP", "fondo", None, "Regalos de diciembre · bolsa común · RG-2026-990005", "es"),
         (B2, 4000000, "COP", "fondo", None, "Regalos de diciembre · bolsa común · RG-2026-990006", "es"),
         (B3, 3000000, "COP", "fondo", None, "Regalos de diciembre · bolsa común · RG-2026-990007", "es"),
         (E, 2500, "EUR", "fondo", None, "Regalos de diciembre · RG-2026-990008", "es"),
         (U, 3000, "USD", "fondo", None, "Regalos de diciembre · RG-2026-990009", "es")]
txt = lambda v: "NULL" if v is None else "'%s'" % v
sql("INSERT INTO aportes (guia, estado, monto_centavos, moneda, modo, destino_id, proyecto, idioma, quiere_certificado, donante_id, "
    "confirmacion, referencia_pago, metodo_pago, fecha_pago, token, creada_en, aprobada_en) VALUES " +
    ", ".join("('%s', 'aprobada', %d, '%s', '%s', %s, %s, '%s', 1, 9901, 'manual', '00%d', 'TRANSFERENCIA', '2026-12-10', '%s', '2026-12-10 15:00:00', '2026-12-10 16:00:00')"
              % (g, m, mon, modo, txt(d), txt(p), idi, i, "%032x" % (i + 1)) for i, (g, m, mon, modo, d, p, idi) in enumerate(filas)))
sql("INSERT INTO regalo_ninos (id, campana_id, zona_id, codigo, nombre, nombre_publico, edad, genero, acudiente_nombre, autoriza_datos) VALUES " +
    ", ".join("(%d, 'navidad-2026', 'leticia', 'LET-%d', 'Niña Inventada', 'Ana', 7, 'nina', 'Acudiente Inventado', 1)" % (i, i) for i in range(9901, 9908)))
sql("INSERT INTO egresos (numero, fecha, concepto, total_centavos, neto_centavos, centro, anulado_en) VALUES "
    "('EG-2026-990001', '2026-12-11', 'Compra de prueba', 15000000, 15000000, 'navidad-2026', NULL), "
    "('EG-2026-990002', '2026-12-11', 'Compra anulada', 7000000, 7000000, 'navidad-2026', '2026-12-12 10:00:00')")
sql("INSERT INTO entregas (numero, destino_id, sector, fecha, familias, resumen, creada_por, publicada_en) VALUES "
    "('AE-2026-990001', 'navidad-2026', 'Leticia', '2026-12-15', 2, 'Regalos de prueba', 'prueba@local.test', '2026-12-16 10:00:00')")
# 9901 y 9902 los pagó R1 (9902 reemplazó al 9905, que ya estaba tomado); 9903, R2;
# 9904, la bolsa con B3 (entregado); 9905, euros; 9906, un egreso anulado;
# 9907, la bolsa con una parte de B1 (sin entregar).
sql("INSERT INTO regalos (id, nino_id, campana_id, zona_id, codigo, categoria_id, deseo_es, estado, pedido_ref, via, financiado_por, egreso, entrega) VALUES "
    "(9901, 9901, 'navidad-2026', 'leticia', 'LET-9901', 'juguete', 'Una pelota', 'entregado', 'RG-2026-990003', 'cop', NULL, 'EG-2026-990001', 'AE-2026-990001'), "
    "(9902, 9902, 'navidad-2026', 'leticia', 'LET-9902', 'juguete', 'Un carro', 'entregado', 'RG-2026-990003', 'cop', NULL, 'EG-2026-990001', 'AE-2026-990001'), "
    "(9903, 9903, 'navidad-2026', 'leticia', 'LET-9903', 'juguete', 'Una muñeca', 'comprado', 'RG-2026-990004', 'cop', NULL, 'EG-2026-990001', NULL), "
    "(9904, 9904, 'navidad-2026', 'leticia', 'LET-9904', 'juguete', 'Un balón', 'entregado', NULL, 'fondo', 'bolsa', NULL, NULL), "
    "(9905, 9905, 'navidad-2026', 'leticia', 'LET-9905', 'juguete', 'Un libro', 'financiado', 'RG-2026-990008', 'usd', NULL, NULL, NULL), "
    "(9906, 9906, 'navidad-2026', 'leticia', 'LET-9906', 'juguete', 'Un oso', 'comprado', NULL, 'empresa', 'Empresa Prueba', 'EG-2026-990002', NULL), "
    "(9907, 9907, 'navidad-2026', 'leticia', 'LET-9907', 'juguete', 'Una cometa', 'comprado', NULL, 'fondo', 'bolsa', NULL, NULL)")
ped = [("990003", "cop", "COP", 120000, None, None, R1, 0, 0, "2026-12-10 15:00:00"),
       ("990004", "cop", "COP", 60000, None, None, R2, 0, 0, "2026-12-10 15:00:00"),
       # 19 dic 03:00 UTC es todavía 18 en Colombia; 05:00 UTC ya es 19.
       ("990005", "cop", "COP", 50000, None, None, B1, 1, 20000, "2026-12-19 03:00:00"),
       ("990006", "cop", "COP", 40000, None, None, B2, 1, 0, "2026-12-19 05:00:00"),
       ("990007", "cop", "COP", 30000, None, None, B3, 1, 30000, "2026-12-20 15:00:00"),
       ("990008", "usd", "EUR", None, None, 25, E, 0, 0, "2026-12-10 15:00:00"),
       ("990009", "usd", "USD", None, 30, None, U, 0, 0, "2026-12-10 15:00:00")]
nn = lambda v: "NULL" if v is None else str(v)
sql("INSERT INTO regalo_pedidos (ref, campana_id, token, via, moneda, estado, total_cop, total_usd, total_eur, guia, nombre, email, bolsa, bolsa_usado, creado_en) VALUES " +
    ", ".join("('RG-2026-%s', 'navidad-2026', 't%s', '%s', '%s', 'pagado', %s, %s, %s, '%s', 'Donante Prueba', 'cuentas@example.com', %d, %d, '%s')"
              % (r, r, v, m, nn(c), nn(u), nn(e), g, b, bu, cr) for r, v, m, c, u, e, g, b, bu, cr in ped))
sql("INSERT INTO regalo_pedido_items (pedido_ref, regalo_id, valor_cop, valor_usd, valor_eur, sustituto_id, resultado) VALUES "
    "('RG-2026-990003', 9901, 70000, NULL, NULL, NULL, 'financiado'), ('RG-2026-990003', 9905, 50000, NULL, NULL, 9902, 'sustituido'), "
    "('RG-2026-990004', 9903, 60000, NULL, NULL, NULL, 'financiado'), ('RG-2026-990008', 9905, NULL, 28, 25, NULL, 'financiado')")
sql("INSERT INTO regalo_bolsa_usos (regalo_id, pedido_ref, moneda, monto) VALUES (9904, 'RG-2026-990007', 'COP', 30000), "
    "(9907, 'RG-2026-990005', 'COP', 20000)")
antes = sql("SELECT guia, modo, destino_id, proyecto, estado FROM aportes ORDER BY guia")

# --- 1. la lista y el cajón de emisión
st, d = pedir("/api/admin/aportes?meta=1")
F = {a["guia"]: a for a in d.get("aportes") or []}
linea(st == 200 and len(F) == 9, "la lista de Aportes trae los nueve (%s, %d)" % (st, len(F)))
nom = {g: F.get(g, {}).get("destino_nombre") for g in (G, D, R1, R2, B1, B2, B3, E, U)}
linea(all(nom[g] == REG for g in (R1, R2, E, U)), "los de Regalos dicen «%s» (%s)" % (REG, nom[R1]))
linea(nom[B1] == REG, "bolsa del 18 dic (hora colombiana): la campaña, no La Guajira (%s)" % nom[B1])
linea(nom[B2] == FONDO, "bolsa del 19 dic: el fondo de La Guajira (%s)" % nom[B2])
linea(nom[B3] == REG, "bolsa del 19 ya usada en una ficha de otra zona: la campaña (%s)" % nom[B3])
linea(nom[G] is None and nom[D] is None, "los demás aportes no cambian")
pre = {g: (F[g].get("cert_pre") or {}).get("destinacion") for g in F}
linea(all(pre[g] == FRASE for g in (R1, R2, B1, B2, B3, E, U)), "el cajón enseña la frase de la campaña antes de emitir (%s)" % pre[R2])
linea("Regalos" not in (pre[G] or "") and pre[G] and "Fundación Prueba" in (pre[D] or ""), "y la de siempre en los demás (%s | %s)" % (pre[G], pre[D]))
st, h = crudo("/admin/app.js")
h = h.decode("utf-8")
linea("Destinación</dt>" in h and "numeral 6 del certificado" in h, "el cajón del panel trae el renglón «Destinación»")

# --- 2. el certificado y el recibo
emitido = {}
for g in (R2, G):
    st, d = pedir("/api/admin/certificado/" + g, {"nombre": "Donante Prueba", "doc_tipo": "CC", "doc_numero": "100000001", "ciudad": "Medellín", "enviar": False})
    r = sql("SELECT numero, datos FROM certificados WHERE guia = '%s'" % g)
    emitido[g] = (r[0]["numero"], json.loads(r[0]["datos"])) if r else (None, {})
    linea(st == 200 and bool(r), "se emite el certificado de %s (%s %s)" % (g, st, d.get("error") or ""))
linea(emitido[R2][1].get("destinacion") == FRASE, "el de Regalos queda con la campaña (%s)" % emitido[R2][1].get("destinacion"))
linea(emitido[G][1].get("destinacion") == pre[G], "el del fondo general queda como siempre")
st, b = crudo("/api/admin/certificado/%s.pdf" % emitido[R2][0])
t = texto_pdf(b)
linea(st == 200 and "consistente en la campaña Regalos de diciembre 2026" in t and "RG-2026" not in t and "December" not in t,
      "el PDF lo dice en el numeral 6, sin el número del pedido ni inglés (%s)" % st)
st, b = crudo("/api/recibo/%s.pdf?t=%032x" % (R2, 4))
t = texto_pdf(b)
linea(st == 200 and "La campaña Regalos de diciembre 2026" in t and "Fondo general" not in t, "el recibo dice la campaña (%s)" % st)
st, b = crudo("/api/recibo/%s.pdf?t=%032x" % (G, 1))
t = texto_pdf(b)
linea(st == 200 and "Fondo general" in t and "Regalos" not in t, "el recibo del fondo general no cambia (%s)" % st)
st, b = crudo("/api/recibo/%s.pdf?t=%032x" % (E, 8))
t = texto_pdf(b)
linea(st == 200 and "EUR 25.00" in t and "COP" not in t, "un recibo en euros dice euros (%s)" % st)
# Un certificado viejo, con lo que decía: los datos congelados mandan.
sql("UPDATE certificados SET datos = json_set(datos, '$.destinacion', 'lo que decía antes') WHERE numero = '%s'" % emitido[R2][0])
st, b = crudo("/api/admin/certificado/%s.pdf" % emitido[R2][0])
linea(st == 200 and "consistente en lo que decía antes" in texto_pdf(b), "un certificado ya emitido conserva su texto (%s)" % st)

# --- 3. aportes.csv y el filtro
st, T = tabla("/api/admin/aportes.csv")
ig, idd = T[0].index("Guia"), T[0].index("Destino")
C = {x[ig]: x[idd] for x in T[1:] if len(x) > idd}
linea(C.get(R1) == REG and C.get(R2) == REG and C.get(B1) == REG and C.get(B2) == FONDO, "aportes.csv: el destino de Regalos (%s | %s)" % (C.get(R2), C.get(B2)))
linea(C.get(G) == "Fondo general" and C.get(D) == "Fundación Prueba", "aportes.csv: los demás, igual (%s | %s)" % (C.get(G), C.get(D)))
guias = lambda q: {a["guia"] for a in pedir("/api/admin/aportes?" + q)[1].get("aportes") or []}
linea(guias("destino=fondo") == {G}, "filtro «Fondo general»: solo el que de verdad lo es")
linea(guias("destino=navidad-2026") == {R1, R2, B1, B2, B3, E, U}, "filtro de la campaña: todos los de Regalos")
linea(guias("destino=navidad-2026-guajira") == {B2}, "filtro del fondo de La Guajira: solo el seguro")
linea(guias("destino=alex") == {D}, "filtro por fundación, igual")
op = pedir("/api/admin/aportes?meta=1")[1].get("opciones") or {}
linea([x["id"] for x in op.get("destinos_regalos") or []] == ["navidad-2026", "navidad-2026-guajira"] and
      not [x for x in op.get("destinos") or [] if "navidad" in str(x.get("id"))],
      "las opciones van aparte de los destinos de las actas (%s)" % op.get("destinos_regalos"))
st, d = pedir("/api/admin/aportes?orden=destino&dir=asc")
linea(st == 200 and len(d.get("aportes") or []) == 9, "ordenar por destino funciona (%s)" % st)
sql("UPDATE aportes SET proyecto = 'Sonrisas Prueba' WHERE guia = '%s'" % D)
o = [a["guia"] for a in pedir("/api/admin/aportes?orden=destino&dir=asc")[1].get("aportes") or []]
linea(o and o[0] == G and o[-1] == D and o[-2] == B2, "y ordena por el nombre que se ve: Regalos, su fondo y después Sonrisas (%s)" % o)
sql("UPDATE aportes SET proyecto = 'Fundación Prueba' WHERE guia = '%s'" % D)

# --- 4. el Resumen
st, d = pedir("/api/admin/finanzas?anio=2026&mes=0")
PD = {(x["nombre"], x["moneda"]): x["centavos"] for x in (d.get("ingresos") or {}).get("por_destino") or []}
linea(PD.get((REG, "COP")) == 26000000 and PD.get((FONDO, "COP")) == 4000000 and PD.get(("Fondo general", "COP")) == 1000000,
      "Resumen por destino: Regalos, su fondo y el fondo general, aparte (%s)" % PD)
linea(PD.get((REG, "EUR")) == 2500 and PD.get((REG, "USD")) == 3000, "y cada moneda en su fila")
dic = next((m for m in d.get("serie") or [] if (m.get("ingresos") or {}).get("EUR")), {})
linea((dic.get("ingresos") or {}).get("COP") == 33000000 and dic["ingresos"]["EUR"] == 2500, "mes a mes: los euros, en su moneda (%s)" % dic.get("ingresos"))
linea('EUR: "euros"' in h, "la tabla del mes a mes tiene columna de euros")
# Las tarjetas de Aportes: la función del panel, corrida con node.
js = ('var caja = {}, document = { getElementById: function(k){ return k === "resumen" ? caja : null; } }, APROBADOS = ["aprobada", "en_distribucion", "entregada"], esc = String,'
      'pesos = function(c){ return "$" + c / 100; }, dinero = function(c, m){ return m + " " + c / 100; }, AP_CIFRAS = {}, pintarChipsAportes = function(){}, contarPorEntregar = function(){};'
      + h[h.index("function pintarResumen(d){"):h.index("/* LAS CIFRAS QUE FILTRAN")] +
      "pintarResumen(%s); console.log(caja.innerHTML);" % json.dumps(pedir("/api/admin/resumen")[1]))
t = subprocess.run(["node", "-e", js], capture_output=True, text=True).stdout
linea("<b>EUR 25</b>" in t and "<b>USD 30</b>" in t and "<b>$330000</b>" in t, "las tarjetas de Aportes dan una cifra por moneda (%s)" % t[:200])

# --- 5. los reportes
d = informe("donaciones")
s = seccion(d, "destino")
linea(fila(s, REG).get("cop") == 26000000 and fila(s, FONDO).get("cop") == 4000000 and fila(s, "Fondo general").get("cop") == 1000000,
      "«Por destino»: Regalos fuera del fondo general (%s)" % [(f.get("concepto"), f.get("cop")) for f in s["filas"]])
linea(fila(s, REG).get("otras") == "EUR 25,00 (1 pago)" and any(c["k"] == "otras" for c in s["columnas"]), "y sus euros, en «Otras monedas» (%s)" % fila(s, REG).get("otras"))
linea((s.get("total") or {}).get("cop") == 33000000 and s["total"].get("otras") == "EUR 25,00 (1 pago)", "el total en pesos no los suma (%s)" % s.get("total"))
linea(any(c.get("valor") == "EUR 25,00 (1 pago)" for c in d.get("cifras") or []), "y salen arriba, en su propia cifra")
d = informe("donantes")
s = (d.get("secciones") or [{}])[0]
linea(any(f.get("otras") == "EUR 25,00 (1 pago)" and f.get("cop") == 33000000 for f in s.get("filas") or []), "donantes: los euros de la persona, aparte")
d = informe("fundaciones")
s = next(x for x in d["secciones"] if fila(x, REG))
f = fila(s, REG)
linea(f.get("clase") == "Campaña" and f.get("cop") == 30000000, "«Donaciones por fundación»: una fila, como campaña, con su fondo adentro (%s, %s)" % (f.get("clase"), f.get("cop")))
# 120.000 de R1 + 30.000 de B3; 60.000 de R2 + 20.000 de B1; quedan 70.000 sin asignar.
linea(f.get("entregado") == 15000000 and f.get("por_entregar") == 8000000, "entregado y por entregar salen del estado de cada regalo, también lo asignado de la bolsa (%s, %s)" % (f.get("entregado"), f.get("por_entregar")))
nota = " ".join(d.get("notas") or [])
linea("Hay $70.000 de la bolsa sin asignar" in nota, "lo que la bolsa no ha asignado no se inventa: lo dice la nota")
linea("en Regalos, según el estado de cada regalo" in s.get("fuente", ""), "y la línea de la tabla lo explica igual")
sql("UPDATE regalo_pedidos SET bolsa_usado = total_cop WHERE ref IN ('RG-2026-990005', 'RG-2026-990006'); "
    "UPDATE regalo_bolsa_usos SET monto = 50000 WHERE regalo_id = 9907; "
    "INSERT INTO regalo_bolsa_usos (regalo_id, pedido_ref, moneda, monto) VALUES (9907, 'RG-2026-990006', 'COP', 40000)")
d2 = informe("fundaciones")
f2 = fila(next(x for x in d2["secciones"] if fila(x, REG)), REG)
linea(f2.get("por_entregar") == 15000000 and "sin asignar" not in " ".join(d2.get("notas") or []), "con todo asignado, la nota no habla de saldo (%s)" % f2.get("por_entregar"))
sql("DELETE FROM regalo_bolsa_usos WHERE pedido_ref = 'RG-2026-990006'; "
    "UPDATE regalo_bolsa_usos SET monto = 20000 WHERE regalo_id = 9907; "
    "UPDATE regalo_pedidos SET bolsa_usado = CASE ref WHEN 'RG-2026-990005' THEN 20000 ELSE 0 END WHERE ref IN ('RG-2026-990005', 'RG-2026-990006')")
linea(f.get("egresos") == 15000000 and f.get("actas") == 1, "sus egresos y su acta caen en la misma fila (%s, %s)" % (f.get("egresos"), f.get("actas")))
linea(f.get("otras") == "EUR 25,00 (1 pago)" and f.get("usd") == 3000, "los euros no se suman a los pesos (%s)" % f.get("otras"))
linea(sum(1 for x in s["filas"] if x.get("clave", "").startswith("navidad")) == 1, "y no hay una segunda fila de la campaña")
g0 = fila(s, "Fondo general")
linea(g0.get("cop") == 1000000, "el fondo general queda solo con lo suyo (%s)" % g0.get("cop"))
for tipo in ("donaciones", "donantes", "fundaciones"):
    st, T = tabla("/api/admin/reporte.csv?tipo=%s&anio=2026" % tipo)
    linea(st == 200 and any("EUR 25,00 (1 pago)" in x for x in T), "el CSV de %s trae los euros (%s)" % (tipo, st))

# --- 6. el aviso interno, visto sin enviarlo
sql("UPDATE aportes SET estado = 'pendiente', aprobada_en = NULL WHERE guia IN ('%s', '%s')" % (R1, E))
st, d = pedir("/api/admin/previa", {"accion": "conciliar", "guia": R1})
t = json.dumps(d, ensure_ascii=False)
linea(st == 200 and REG in t and "Fondo general" not in t, "el aviso interno dice la campaña (%s)" % st)
st, d = pedir("/api/admin/previa", {"accion": "conciliar", "guia": E})
t = json.dumps(d, ensure_ascii=False)
linea(st == 200 and "EUR 25.00" in t and "$25 COP" not in t, "y los euros no salen como pesos (%s)" % st)
sql("UPDATE aportes SET estado = 'aprobada', aprobada_en = '2026-12-10 16:00:00' WHERE guia IN ('%s', '%s')" % (R1, E))

# --- 7. Transferencias, la ficha de la persona y «Banco y panel»
sql("UPDATE regalo_pedidos SET canal = 'banco' WHERE guia = '%s'; "
    "UPDATE aportes SET estado = 'reportada', aprobada_en = NULL WHERE guia IN ('%s', '%s')" % (R1, R1, D))
P = {a["guia"]: a for a in pedir("/api/admin/reportadas")[1].get("reportadas") or []}
linea(P.get(R1, {}).get("destino_nombre") == REG and "destino_nombre" not in P.get(D, {"destino_nombre": 1}), "Transferencias dice la campaña, y las demás igual (%s)" % P.get(R1, {}).get("destino_nombre"))
# Se devuelven a su sitio y entra el extracto: 25 euros conciliados en $110.000
# y 30 dólares en $120.000. Lo que queda en «otras» son los $330.000 en pesos
# del panel, que no están en ese extracto.
sql("UPDATE aportes SET estado = 'aprobada', aprobada_en = '2026-12-10 16:00:00' WHERE guia IN ('%s', '%s'); "
    "INSERT INTO lotes_banco (id, cuenta, periodo_desde, periodo_hasta) VALUES (99, 'Cuenta Prueba', '2026-01-01', '2026-12-31'); "
    "INSERT INTO movimientos_banco (id, cuenta, fecha, descripcion, valor_centavos, hash, lote_id, estado) VALUES "
    "(9901, 'Cuenta Prueba', '2026-12-12', 'PAYPAL', 11000000, 'h9901', 99, 'conciliado'), (9902, 'Cuenta Prueba', '2026-12-13', 'PAYPAL', 12000000, 'h9902', 99, 'conciliado'); "
    "INSERT INTO conciliaciones (movimiento_id, tipo, ref, monto_centavos, moneda_origen, monto_origen_centavos) VALUES "
    "(9901, 'aporte', '%s', 11000000, 'EUR', 2500), (9902, 'aporte', '%s', 12000000, 'USD', 3000)" % (R1, D, E, U))
k = next((c["clave"] for c in pedir("/api/admin/contactos")[1].get("contactos") or [] if c.get("email") == "cuentas@example.com"), "")
P = {a["guia"]: a.get("destino_nombre") for a in pedir("/api/admin/contacto?k=" + urllib.parse.quote(k))[1].get("aportes") or []}
linea(len(P) == 9 and P[R1] == REG and P[B2] == FONDO and P[G] is None, "la ficha de la persona también (%s | %s)" % (P.get(R1), P.get(G)))
linea("valor: destinoAporte" in h and '" · " + destinoAporte(a)' in h, "y las dos pantallas lo pintan con la misma función")
en = ((pedir("/api/admin/finanzas?anio=2026&mes=0")[1].get("banco") or {}).get("entradas")) or {}
pp = en.get("paypal") or {}
linea(pp.get("cop") == 12000000 and pp.get("usd") == 3000 and pp.get("otras") == [{"moneda": "EUR", "n": 1, "cop": 11000000, "origen": 2500}],
      "«Según el banco»: los euros conciliados van aparte de los dólares (%s)" % pp)
linea(en.get("otras") == -33000000, "y no caen en «fechas de corte» (%s)" % en.get("otras"))
s = seccion(informe("banco"), "diferencia de los abonos")
linea(fila(s, "PayPal en pesos según el banco").get("cop") == 12000000 and
      fila(s, "PayPal en pesos según el banco · EUR 25,00 (1 pago)").get("cop") == 11000000, "el informe «Banco y panel» también (%s)" % [x.get("concepto") for x in s["filas"]][6:8])

# --- 8. el recorrido
st, T = tabla("/api/admin/regalos/recorrido.csv")
R = {x[0]: dict(zip(T[0], x)) for x in T[1:] if x}
val = lambda c: tuple(R.get(c, {}).get(k) for k in ("moneda", "valor_pagado", "total_egreso", "regalos_en_ese_egreso"))
linea(T[0][-4:] == ["moneda", "valor_pagado", "total_egreso", "regalos_en_ese_egreso"] and T[0][0] == "codigo", "el recorrido suma cuatro columnas al final")
linea(len(T) - 1 == 7, "una fila por regalo, sin repetir (%d)" % (len(T) - 1))
linea(val("LET-9901") == ("COP", "70000", "150000", "3"), "lo pagado, el egreso y cuántos lo comparten (%s)" % (val("LET-9901"),))
linea(val("LET-9902") == ("COP", "50000", "150000", "3"), "el que reemplazó a otro lleva lo que se pagó por él (%s)" % (val("LET-9902"),))
linea(val("LET-9904") == ("COP", "30000", "", ""), "el de la bolsa, lo que tomó de ella (%s)" % (val("LET-9904"),))
linea(val("LET-9905") == ("EUR", "25", "", ""), "el de euros, en euros (%s)" % (val("LET-9905"),))
linea(val("LET-9906") == ("", "", "", "1"), "un egreso anulado no pone total (%s)" % (val("LET-9906"),))
t = json.dumps(T, ensure_ascii=False)
linea("Inventad" not in t and "Donante Prueba" not in t and "example.com" not in t, "sin nombres ni correos")

# --- 9. lo guardado no cambió
linea(sql("SELECT guia, modo, destino_id, proyecto, estado FROM aportes ORDER BY guia") == antes, "el modo y el destino guardados siguen igual")

print("\n%d ok, %d fallas" % (okc, failc))
sys.exit(1 if failc else 0)
