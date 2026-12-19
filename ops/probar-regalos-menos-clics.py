#!/usr/bin/env python3
"""Pruebas de «menos clics» en /admin/regalos (18 dic 2026).

Uso:   BASE=http://localhost:8814 PERSIST=<estado> CWD=<carpeta del banco> python3 ops/probar-regalos-menos-clics.py
       (contra un Worker local con Access simulado y la base migrada; ver
       ops/probar-dinero.mjs para armar uno. Siembra datos FICTICIOS.)

QUÉ VIGILA.
· GET /api/admin/regalos trae las actas y los egresos recientes, con cuántos
  regalos usa cada uno, para escogerlos de una lista y no copiarlos a mano.
· La lista de compras acepta ?zona= y rechaza con 400 una zona que no existe
  (bajar la campaña entera creyendo que es una zona es el error a evitar).
· El recorrido para el informe (recorrido.csv) NO lleva ningún dato de un
  niño: ni nombre, ni deseo, ni acudiente, ni comunidad.
· Las tres colas de Regalos en «Hoy»: cartas por revisar (solo de pedidos
  vivos), campaña abierta pasado su cierre, y eliminar los datos antes del
  plazo de la Política (la misma cuenta que seisMesesDespues, también cuando
  el día no existe en el mes del plazo). Ninguna fila lleva datos de un niño.
· El lote sigue validando cada código en el servidor y dice por qué no pasó.
"""
import json, os, re, subprocess, sys, urllib.error, urllib.request

BASE = os.environ.get("BASE", "http://localhost:8814")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-regalos-menos-clics")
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


def texto(ruta):
    try:
        with urllib.request.urlopen(BASE + ruta) as r:
            return r.status, r.read().decode("utf-8")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")


def colas():
    st, d = pedir("/api/admin/salud?items=1")
    return {c["clave"]: c for c in (d.get("cola") or []) if c["clave"].startswith("regalos_")}


# --- siembra ficticia: dos niños, un acta de Leticia, un egreso, dos cartas
sql("UPDATE regalo_categorias SET valor_cop = 60000, valor_usd = 20")
sql("INSERT INTO regalo_ninos (id, campana_id, zona_id, codigo, nombre, nombre_publico, edad, genero, comunidad, acudiente_nombre, autoriza_datos, autoriza_foto) VALUES "
    "(9801, 'navidad-2026', 'leticia', 'LET-9801', 'Nombre Secreto Uno', 'Ana', 7, 'nina', 'Comunidad Secreta', 'Acudiente Secreto', 1, 1), "
    "(9802, 'navidad-2026', 'medellin', 'MED-9802', 'Nombre Secreto Dos', 'Leo', 8, 'nino', 'Barrio Secreto', 'Acudiente Dos', 1, 1)")
sql("INSERT INTO regalos (id, nino_id, campana_id, zona_id, codigo, categoria_id, deseo_es, estado, financiado_en, comprado_en) VALUES "
    "(9801, 9801, 'navidad-2026', 'leticia', 'LET-9801', 'juguete', 'Deseo secreto', 'comprado', datetime('now','-3 days'), datetime('now','-2 days')), "
    "(9802, 9802, 'navidad-2026', 'medellin', 'MED-9802', 'ropa', 'Otro deseo', 'financiado', datetime('now','-3 days'), NULL)")
sql("INSERT INTO entregas (numero, destino_id, sector, lugar, fecha, resumen, creada_por) VALUES "
    "('AE-2026-009801', 'regalos-2026', 'Leticia', 'Puerto de prueba', '2026-12-08', 'Regalos de prueba', 'prueba@local.test')")
sql("INSERT INTO egresos (numero, fecha, concepto, total_centavos, neto_centavos) VALUES "
    "('EG-2026-009801', '2026-12-03', 'Compra de prueba', 50000000, 50000000)")
sql("INSERT INTO regalo_pedidos (ref, campana_id, token, via, estado, total_cop, nombre, email) VALUES "
    "('RG-2026-009801', 'navidad-2026', 'tk1', 'cop', 'pagado', 60000, 'Donante Ficticio', 'd1@example.invalid'), "
    "('RG-2026-009802', 'navidad-2026', 'tk2', 'cop', 'vencido', 60000, 'Pedido Vencido', 'd2@example.invalid')")
sql("INSERT INTO regalo_mensajes (pedido_ref, carta, estado) VALUES "
    "('RG-2026-009801', 'Hola, de prueba', 'pendiente'), ('RG-2026-009802', 'Carta que no viaja', 'pendiente')")
sql("UPDATE regalo_campanas SET estado = 'abierta', cierre = '2099-12-24', datos_eliminados_en = NULL WHERE id = 'navidad-2026'")

# --- actas y egresos en la lista
st, d = pedir("/api/admin/regalos")
linea(st == 200, "GET /api/admin/regalos responde 200 (%s)" % st)
acta = next((a for a in d.get("actas") or [] if a["numero"] == "AE-2026-009801"), None)
linea(acta is not None and acta.get("sector") == "Leticia" and acta.get("regalos") == 0, "trae el acta con su sector y 0 regalos (%s)" % acta)
eg = next((g for g in d.get("egresos") or [] if g["numero"] == "EG-2026-009801"), None)
linea(eg is not None and eg.get("total_centavos") == 50000000, "trae el egreso con su total (%s)" % eg)

# --- entregar con el acta de la lista: pasa; un código en otro estado no, con su motivo
st, r = pedir("/api/admin/regalos/estado", {"paso": "entregado", "codigos": ["LET-9801", "MED-9802"], "entrega": "AE-2026-009801"})
linea(st == 200 and r.get("movidos") == 1, "entregado con el acta: 1 movido (%s %s)" % (st, r))
linea("financiado" in (r.get("rechazados") or {}).get("MED-9802", ""), "MED-9802 no pasa y dice por qué (%s)" % r.get("rechazados"))
st, d = pedir("/api/admin/regalos")
acta = next((a for a in d.get("actas") or [] if a["numero"] == "AE-2026-009801"), {})
linea(acta.get("regalos") == 1, "el acta ya cuenta 1 regalo (%s)" % acta.get("regalos"))
st, r = pedir("/api/admin/regalos/estado", {"paso": "entregado", "codigos": ["MED-9802"], "entrega": "AE-2026-999999"})
linea(st == 404 and r.get("error") == "acta_no_encontrada", "un acta que no existe sigue siendo 404 (%s %s)" % (st, r.get("error")))

# --- la lista de compras por zona
st, csv = texto("/api/admin/regalos/compras.csv?zona=medellin")
linea(st == 200 and "MED-9802" in csv and "LET-" not in csv, "compras.csv?zona=medellin trae solo Medellín (%s)" % st)
st, csv = texto("/api/admin/regalos/compras.csv?zona=narnia")
linea(st == 400 and "zona_desconocida" in csv, "una zona que no existe es 400, no la lista entera (%s)" % st)
st, csv = texto("/api/admin/regalos/compras.csv")
linea(st == 200 and "MED-9802" in csv, "sin zona, la de siempre")

# --- el recorrido para el informe, sin datos de niños
st, csv = texto("/api/admin/regalos/recorrido.csv")
linea(st == 200 and "LET-9801" in csv and "AE-2026-009801" in csv and "2026-12-08" in csv, "recorrido.csv trae código, acta y fecha del acta")
fuga = [x for x in ["Nombre Secreto", "Deseo secreto", "Acudiente", "Comunidad Secreta", "Barrio Secreto", "Ana"] if x in csv]
linea(not fuga, "y ningún dato de un niño (%s)" % fuga)

# --- las colas de «Hoy»
C = colas()
c = C.get("regalos_cartas_por_revisar", {})
linea(c.get("n") == 1, "cartas por revisar: 1, la del pedido vencido no cuenta (%s)" % c.get("n"))
linea([i.get("id") for i in c.get("items") or []] == ["RG-2026-009801"] and (c.get("items") or [{}])[0].get("titulo") == "Donante Ficticio",
      "su fila es el pedido RG y el donante (%s)" % c.get("items"))
linea(c.get("destino") == "/admin/regalos#cartas" and c.get("banda") == "hoy", "lleva a #cartas y va en «Hoy» (%s %s)" % (c.get("destino"), c.get("banda")))
linea(C.get("regalos_campana_sin_cerrar", {}).get("n") == 0, "campaña abierta antes de su cierre: no sale")
sql("UPDATE regalo_campanas SET cierre = '2026-01-10' WHERE id = 'navidad-2026'")
c = colas().get("regalos_campana_sin_cerrar", {})
linea(c.get("n") == 1 and c.get("banda") == "semana" and c.get("destino") == "/admin/regalos#ajustes",
      "abierta pasado su cierre: sale en «Esta semana» hacia #ajustes (%s)" % c)
linea(colas().get("regalos_datos_por_eliminar", {}).get("n") == 0, "sin cerrar, el borrado no se recuerda todavía")

# cerrada, última entrega (fecha del acta) hace casi seis meses: dentro de los 30 días
sql("UPDATE regalo_campanas SET estado = 'cerrada' WHERE id = 'navidad-2026'")
linea(colas().get("regalos_campana_sin_cerrar", {}).get("n") == 0, "al cerrarla, esa cola se apaga sola")
hoy = sql("SELECT date('now', '-5 hours') AS d")[0]["d"]
ultima = sql("SELECT date('%s', '-6 months', '+10 days') AS d" % hoy)[0]["d"]
sql("UPDATE entregas SET fecha = '%s' WHERE numero = 'AE-2026-009801'" % ultima)
st, d = pedir("/api/admin/regalos")
antes = (d.get("campana") or {}).get("borrar_antes_de")
c = colas().get("regalos_datos_por_eliminar", {})
linea(c.get("n") == 1 and not c.get("vencida") and c.get("banda") == "semana",
      "a ~10 días del plazo: sale, sin vencer, en «Esta semana» (%s)" % {k: c.get(k) for k in ("n", "vencida", "banda", "dias")})
det = ((c.get("items") or [{}])[0]).get("detalle", "")
linea(antes and det.endswith(antes), "la fila dice la misma fecha que «Campaña y valores» (%s / %s)" % (det, antes))

# el día que no existe: 31 de mayo + 6 meses = 30 de noviembre (no 1 de diciembre), y ya pasó
sql("UPDATE entregas SET fecha = '2025-05-31' WHERE numero = 'AE-2026-009801'")
st, d = pedir("/api/admin/regalos")
antes = (d.get("campana") or {}).get("borrar_antes_de")
c = colas().get("regalos_datos_por_eliminar", {})
det = ((c.get("items") or [{}])[0]).get("detalle", "")
linea(antes == "2025-11-30" and det.endswith("2025-11-30"), "31 de mayo → 30 de noviembre, igual en los dos lados (%s / %s)" % (antes, det))
linea(c.get("vencida") and c.get("banda") == "urgente", "pasado el plazo: vencida y Urgente (%s %s)" % (c.get("vencida"), c.get("banda")))

# borrar los datos apaga la cola
sql("UPDATE regalo_campanas SET datos_eliminados_en = datetime('now') WHERE id = 'navidad-2026'")
linea(colas().get("regalos_datos_por_eliminar", {}).get("n") == 0, "con los datos eliminados, se apaga sola")

# ninguna fila de las colas lleva datos de un niño
sql("UPDATE regalo_campanas SET datos_eliminados_en = NULL WHERE id = 'navidad-2026'")
todo = json.dumps(colas(), ensure_ascii=False)
fuga = [x for x in ["Nombre Secreto", "Deseo secreto", "Acudiente", "Comunidad Secreta", "LET-9801", "MED-9802", "Ana"] if x in todo]
linea(not fuga, "las colas de Regalos no llevan datos de niños (%s)" % fuga)

# --- la página y su JS
st, html = texto("/admin/regalos")
linea(st == 200 and 'href="/admin"' in html and 'id="sigue"' in html and 'id="f-comunidad"' in html and 'id="soltar"' in html,
      "la página trae el enlace al panel, «Lo que sigue», el filtro de comunidad y la zona para soltar")
st, js = texto("/admin/regalos.js")
linea(st == 200 and "\\" not in js and "`" not in js, "el JS de la página no tiene barras ni comillas invertidas")
linea("localStorage" not in js, "nada se guarda en localStorage")
# Revisión del 19 dic: lo que el navegador decide solo (no se prueba con curl,
# se vigila que siga escrito así).
m = re.search(r"var ADELANTE = \[([^\]]*)\]", js)
linea(bool(m) and "financiar" not in m.group(1),
      "marcar casillas nunca escoge «financiar» solo (decidir de quién es el dinero es a propósito)")
linea(js.count("limpiarDocumentos()") >= 4,
      "el acta, el egreso, la guía y el «quién» se limpian al ir a otra tanda, al cambiar de comunidad y al aplicar")
linea("comunidadComun()" in js and "OJO: el acta es de otro lugar" in js,
      "el acta sugerida es la de la comunidad, y el confirm avisa si el acta es de otro lugar")
linea("fallo[d.cod] = true" in js and "pintarListos(ok || [])" in js,
      "«Publicar los que quedaron listos» solo cuenta a los niños cuyo lote subió sin errores")

sql("UPDATE regalo_campanas SET estado = 'abierta', cierre = '2026-12-24' WHERE id = 'navidad-2026'")
print("\n%d ok, %d fallas" % (okc, failc))
sys.exit(1 if failc else 0)
