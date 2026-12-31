#!/usr/bin/env python3
"""Pruebas: certificados hechos en Drive y el consecutivo de tres dígitos (0073, 14 dic 2026).

Uso:   node ops/probar-dinero.mjs certificados-drive

QUÉ VIGILA. Desde el 30 nov 2026 hay un solo consecutivo de certificados,
CD-AAAA-NNN, y su registro vive en Drive. Varios se hicieron allá a mano y el
panel no lo sabía: su numerador seguía en 1, así que el próximo certificado del
panel habría repetido un número ya entregado, y le habría ofrecido otro a un
aporte que ya tenía el suyo. Ahora:
  1. El panel reparte el consecutivo: el número de un certificado que se hará
     en Drive se reserva antes, y queda gastado.
  1b. Registrar un número viejo de Drive sube el numerador (con confirmación si
     salta), y nunca lo baja.
  2. Un aporte con certificado de Drive no queda «por emitir» y no se le emite otro.
  3. El panel emite con tres dígitos, después del último de Drive.
  4. Quitar la marca no devuelve el número.
  5. Ningún certificado sale por correo sin las dos firmas.

Y de paso, la misma regla en los egresos: el número lleva el año del pago, no el
del día en que se anota (24 dic 2026).
"""
import datetime, json, os, re, subprocess, sys, urllib.error, urllib.request

BASE = os.environ.get("BASE", "http://localhost:8797")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-cert-drive")
DB = os.environ.get("DB", "givegrow-privado")
CWD = os.environ.get("CWD", os.getcwd())
WRANGLER = os.environ.get("WRANGLER", "npx wrangler").split()
okc = failc = 0
G1, G2 = "GG-2026-009901", "GG-2026-009902"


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


def certs():
    st, d = pedir("/api/admin/aportes")
    return d.get("certs") or {}


# --- siembra: dos aportes aprobados en pesos que piden certificado, con donante completo
for i, g in enumerate([G1, G2]):
    sql("INSERT INTO donantes (email, nombre, doc_tipo, doc_numero, ciudad) VALUES "
        "('cert%d@example.com', 'Donante Prueba %d', 'CC', '10000000%d', 'Medellín')" % (i, i, i))
    sql("INSERT INTO aportes (guia, estado, monto_centavos, moneda, modo, quiere_certificado, donante_id, "
        "confirmacion, referencia_pago, metodo_pago, fecha_pago, creada_en, aprobada_en) VALUES "
        "('%s', 'aprobada', 10000000, 'COP', 'fondo', 1, (SELECT id FROM donantes WHERE email = 'cert%d@example.com'), "
        "'manual', '00000%d', 'TRANSFERENCIA', '2026-12-01', datetime('now','-2 days'), datetime('now','-1 days'))" % (g, i, i))

def proximo(c, anio=2026):
    return next((x.get("numero") for x in c.get("proximos") or [] if x.get("anio") == anio), None)


c = certs()
linea(c.get("por_emitir") == 2, "antes: 2 por emitir (%s)" % c.get("por_emitir"))
linea(proximo(c) == "CD-2026-011", "la 0073 deja el próximo en CD-2026-011, después del registro de Drive (%s)" % c.get("proximos"))

# --- 1. registrar un número viejo de Drive para el primer aporte, escrito «a mano»
st, d = pedir("/api/admin/certificados/drive", {"numero": "cd-2026-7", "guia": G1})
linea(st == 200 and d.get("numero") == "CD-2026-007", "registrar cd-2026-7 lo guarda como CD-2026-007 (%s %s)" % (st, d))
linea(d.get("proximo") == "CD-2026-011", "un número menor no mueve el próximo (%s)" % d.get("proximo"))
c = certs()
linea(c.get("por_emitir") == 1 and c.get("drive") == 1, "queda 1 por emitir y 1 hecho en Drive (%s, %s)" % (c.get("por_emitir"), c.get("drive")))

# --- 2. a ese aporte no se le emite otro, ni se le reserva otro
st, d = pedir("/api/admin/certificado/" + G1, {})
linea(st == 409 and d.get("error") == "certificado_en_drive" and d.get("numero") == "CD-2026-007",
      "emitir sobre el aporte con certificado de Drive: 409 certificado_en_drive (%s %s)" % (st, d.get("error")))
linea(sql("SELECT COUNT(*) AS n FROM certificados")[0]["n"] == 0, "y no se escribió ningún certificado")
st, d = pedir("/api/admin/certificados/drive", {"reservar": True, "guia": G1})
linea(st == 409 and d.get("error") == "ya_tiene_drive", "reservar otro para el mismo aporte: 409 (%s)" % d.get("error"))

# --- un salto grande pide confirmar (un dedazo quemaría un tramo)
st, d = pedir("/api/admin/certificados/drive", {"numero": "CD-2026-015"})
linea(st == 409 and d.get("error") == "salto" and d.get("proximo_resultante") == "CD-2026-016", "015 salta 4: pide confirmar (%s %s)" % (st, d.get("error")))
linea(proximo(certs()) == "CD-2026-011", "sin confirmar no movió nada")
st, d = pedir("/api/admin/certificados/drive", {"numero": "CD-2026-015", "confirmar": True})
linea(st == 200 and d.get("proximo") == "CD-2026-016", "confirmado: el próximo pasa a CD-2026-016 (%s)" % d.get("proximo"))
st, d = pedir("/api/admin/certificados/drive", {"numero": "CD-2026-005"})
linea(st == 200 and d.get("proximo") == "CD-2026-016", "uno menor (005) no baja el numerador (%s)" % d.get("proximo"))
st, d = pedir("/api/admin/certificados/drive", {"numero": "CD-2026-015"})
linea(st == 409 and d.get("error") == "ya_registrado", "repetido: 409 ya_registrado (%s)" % d.get("error"))
st, d = pedir("/api/admin/certificados/drive", {"numero": "CD-2026-012", "guia": "GG-2026-999999"})
linea(st == 404, "aporte que no existe: 404 (%s)" % st)
st, d = pedir("/api/admin/certificados/drive", {"numero": "2026-12"})
linea(st == 400 and d.get("error") == "numero_invalido", "número mal escrito: 400 (%s)" % d.get("error"))

# --- 3. reservar: el panel da el número
st, d = pedir("/api/admin/certificados/drive", {"reservar": True, "anio": 2026})
linea(st == 200 and d.get("numero") == "CD-2026-016" and d.get("proximo") == "CD-2026-017", "reservar sin aporte da CD-2026-016 (%s %s)" % (st, d))
st, d = pedir("/api/admin/certificados/drive", {"reservar": True, "anio": 2024})
linea(st == 400 and d.get("error") == "anio_invalido", "año fuera de rango: 400 (%s)" % d.get("error"))
c = certs()
linea(set(c.get("drive_sueltos") or []) == {"CD-2026-005", "CD-2026-015", "CD-2026-016"}, "la franja lista los números sin aporte (%s)" % c.get("drive_sueltos"))

# --- 4. el panel emite con tres dígitos, después de lo reservado
st, d = pedir("/api/admin/certificado/" + G2, {})
num = sql("SELECT numero FROM certificados WHERE guia = '%s'" % G2)
linea(st in (200, 201) and num and num[0]["numero"] == "CD-2026-017",
      "el panel emite CD-2026-017, con tres dígitos (%s %s %s)" % (st, d.get("error"), num))
try:
    with urllib.request.urlopen(BASE + "/api/admin/certificado/CD-2026-017.pdf") as r:
        st, cuerpo = r.status, r.read()
except urllib.error.HTTPError as e:
    st, cuerpo = e.code, b""
linea(st == 200 and cuerpo[:5] == b"%PDF-", "su PDF se sirve con el número de tres dígitos (%s)" % st)
st, d = pedir("/api/admin/certificados/drive", {"numero": "CD-2026-17"})
linea(st == 409 and d.get("error") == "numero_del_panel", "Drive no puede reclamar un número del panel: 409 (%s)" % d.get("error"))
st, d = pedir("/api/admin/certificado/CD-2026-017/anular", {"motivo": "prueba"})
linea(st == 200, "anular el CD-2026-017 del panel (%s)" % st)
st, d = pedir("/api/admin/certificados/drive", {"numero": "CD-2026-017"})
linea(st == 409 and d.get("error") == "numero_del_panel", "anulado también queda gastado: 409 (%s)" % d.get("error"))
st, d = pedir("/api/admin/certificados/drive", {"reservar": True, "guia": G2})
linea(st == 200 and d.get("numero") == "CD-2026-018", "reservar con aporte usa el año de la donación: CD-2026-018 (%s %s)" % (st, d.get("numero")))
c = certs()
linea(c.get("por_emitir") == 0 and proximo(c) == "CD-2026-019", "nada por emitir y el próximo es CD-2026-019 (%s, %s)" % (c.get("por_emitir"), proximo(c)))

# --- 5. el buscador y el informe de donantes ven lo de Drive
st, d = pedir("/api/admin/buscar?q=CD-2026-007")
texto = json.dumps(d, ensure_ascii=False)
linea(st == 200 and G1 in texto and "(Drive)" in texto, "el buscador encuentra CD-2026-007 en su aporte (%s)" % st)
st, d = pedir("/api/admin/reporte?tipo=donantes&anio=2026")
texto = json.dumps(d, ensure_ascii=False)
linea(st == 200 and "SIN EMITIR" not in texto and "hecho(s) en Drive" in texto, "el informe de donantes no los marca «SIN EMITIR» (%s)" % st)

# --- 6. quitar la marca: el aporte vuelve a «por emitir», el número no vuelve
st, d = pedir("/api/admin/certificados/drive/quitar", {"numero": "CD-2026-007"})
linea(st == 400 and d.get("error") == "motivo_requerido", "quitar sin motivo: 400 (%s)" % d.get("error"))
st, d = pedir("/api/admin/certificados/drive/quitar", {"numero": "CD-2026-007", "motivo": "prueba"})
linea(st == 200, "quitar con motivo: 200 (%s)" % st)
c = certs()
linea(c.get("por_emitir") == 1 and proximo(c) == "CD-2026-019", "vuelve a estar por emitir y el próximo sigue en CD-2026-019 (%s, %s)" % (c.get("por_emitir"), proximo(c)))
aud = sql("SELECT COUNT(*) AS n FROM consentimientos WHERE tipo = 'auditoria' AND instr(detalle, 'Drive') > 0 AND substr(detalle, 1, 12) = 'certificado '")
linea(aud[0]["n"] >= 6, "todo queda en la bitácora (%s)" % aud[0]["n"])

# --- 7. el egreso se numera con el año del PAGO. Las fechas salen del reloj, para
#        que la prueba diga lo mismo en diciembre y en enero.
hoy = datetime.date.today()
este, pasado = hoy.year, hoy.year - 1
st, d = pedir("/api/admin/proveedores", {"nombre": "Proveedor de prueba", "tipo_doc": "NINGUNO"})
prov = d.get("id")
linea(st == 200 and prov, "proveedor ficticio creado (%s)" % st)


def egreso(fecha):
    return pedir("/api/admin/egresos", {"proveedor_id": prov, "fecha": fecha, "concepto": "Compra de prueba",
                 "base_centavos": 100000, "total_centavos": 100000, "neto_centavos": 100000})


st, d = egreso("%d-12-20" % pasado)
linea(st == 200 and d.get("numero") == "EG-%d-000001" % pasado,
      "un pago del 20 dic %d anotado en %d es EG-%d-000001 (%s %s)" % (pasado, este, pasado, st, d.get("numero")))
st, d = egreso(hoy.isoformat())
linea(st == 200 and d.get("numero") == "EG-%d-000001" % este, "uno de hoy abre la serie de %d (%s)" % (este, d.get("numero")))
st, d = egreso("%d-12-31" % pasado)
linea(st == 200 and d.get("numero") == "EG-%d-000002" % pasado, "y otro de %d sigue la suya (%s)" % (pasado, d.get("numero")))
for mala in ("0026-12-20", "2016-12-20", "2024-12-31", "%d-02-30" % pasado, ""):
    st, d = egreso(mala)
    linea(st == 400 and d.get("error") == "fecha_invalida", "«%s» no gasta número: 400 (%s)" % (mala, d.get("error")))
num = sql("SELECT anio, ultimo FROM numerador_egreso ORDER BY anio")
linea([(x["anio"], x["ultimo"]) for x in num] == [(pasado, 2), (este, 1)], "los dos consecutivos quedan donde deben (%s)" % num)

# --- 8. ningún certificado sale sin las dos firmas, tampoco con el flujo apagado
#        (31 dic 2026): salía con sello de borrador y una carta que decía «está firmado».
G3 = "GG-2026-009903"
sql("INSERT INTO aportes (guia, estado, monto_centavos, moneda, modo, quiere_certificado, donante_id, "
    "confirmacion, referencia_pago, metodo_pago, fecha_pago, creada_en, aprobada_en) VALUES "
    "('%s', 'aprobada', 10000000, 'COP', 'fondo', 1, (SELECT id FROM donantes WHERE email = 'cert0@example.com'), "
    "'manual', '000009', 'TRANSFERENCIA', '2026-12-01', datetime('now','-2 days'), datetime('now','-1 days'))" % G3)


def cartas():
    return sql("SELECT COUNT(*) AS n FROM correos WHERE etiqueta = 'certificado' AND guia = '%s'" % G3)[0]["n"]


st, d = pedir("/api/admin/certificado/" + G3, {"enviar": True})
num3 = d.get("numero")
linea(st == 200 and num3 and d.get("enviado") is False, "emitir pidiendo enviarlo no lo manda (%s enviado=%s)" % (num3, d.get("enviado")))
for cuerpo, texto in (({}, "enviarlo"), ({"reenviar": True}, "reenviarlo")):
    st, d = pedir("/api/admin/certificado/%s/enviar" % num3, cuerpo)
    linea(st == 409 and d.get("error") == "faltan_firmas", "%s sin firmas: 409 faltan_firmas (%s %s)" % (texto, st, d.get("error")))
sql("UPDATE certificados SET firma_rl_en = datetime('now') WHERE numero = '%s'" % num3)
st, d = pedir("/api/admin/certificado/%s/enviar" % num3, {})
linea(st == 409 and cartas() == 0, "con una sola firma tampoco, y no salió ninguna carta (%s, %s)" % (st, cartas()))
sql("UPDATE certificados SET firma_rf_en = datetime('now') WHERE numero = '%s'" % num3)
st, d = pedir("/api/admin/certificado/%s/enviar" % num3, {})
linea(st == 200 and d.get("enviado") is True and cartas() == 1, "con las dos firmas sí sale, una vez (%s %s, %s)" % (st, d, cartas()))
st, d = pedir("/api/admin/certificado/%s/enviar" % num3, {"reenviar": True})
linea(st == 200 and d.get("enviado") is True and cartas() == 2, "y se puede reenviar (%s, %s)" % (st, cartas()))
idc = sql("SELECT id FROM correos WHERE etiqueta = 'certificado' AND guia = '%s' ORDER BY id LIMIT 1" % G3)[0]["id"]
# solo se reenvía lo que falló: se marca así la primera carta
sql("UPDATE correos SET resultado = 'fallo' WHERE id = %s" % idc)
st, d = pedir("/api/admin/correo/%s/reenviar" % idc, {})
linea(st == 200 and cartas() == 3, "también desde Sistema › Correos (%s %s, %s)" % (st, d.get("error"), cartas()))
sql("UPDATE certificados SET firma_rf_en = NULL WHERE numero = '%s'" % num3)
sql("DELETE FROM correos_resueltos WHERE correo_id = %s" % idc)
st, d = pedir("/api/admin/correo/%s/reenviar" % idc, {})
linea(st >= 400 and cartas() == 3, "que sin las dos firmas tampoco lo manda, y dice por qué (%s %s, %s)" % (st, d.get("ayuda"), cartas()))

print("\n%d ok, %d fallas" % (okc, failc))
sys.exit(1 if failc else 0)
