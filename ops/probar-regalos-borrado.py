#!/usr/bin/env python3
"""Pruebas: el borrado de datos personales de Regalos, antes de usarlo (13 dic 2026).

Uso:   node ops/probar-dinero.mjs regalos-borrado

QUÉ VIGILA. Después del 24 dic la campaña se cierra a mano en /admin/regalos
y un botón borra, sin vuelta atrás, los datos de los niños, las cartas y los
videos. Una auditoría previa encontró cinco huecos, y esto los cierra:
  1. Con regalos financiados sin entregar, el botón frena y dice cuántos; se
     puede seguir solo a sabiendas (`con_pendientes`). Desde el 23 dic 2026
     también frena si a un donante le falta su correo de «llegaron», que lleva
     el nombre de cada niño: después del borrado ya no se puede mandar.
  2. El plazo de la política (seis meses) se cuenta desde la fecha del ACTA,
     en meses de calendario, y no desde el clic en «Entregado».
  3. La bitácora no guarda el motivo con el que se revisa una carta, y el
     borrado limpia el que quedó en filas viejas.
  4. Después del borrado no entra nada nuevo: ni carta del donante, ni ficha,
     foto o autorización, ni asignación de la bolsa.
  5. Un pago que llega a un pedido ANULADO no financia nada en silencio:
     deja un incidente.
"""
import json, os, re, subprocess, sys, urllib.error, urllib.request

BASE = os.environ.get("BASE", "http://localhost:8797")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-regalos-borrado")
DB = os.environ.get("DB", "givegrow-privado")
CWD = os.environ.get("CWD", os.getcwd())
WRANGLER = os.environ.get("WRANGLER", "npx wrangler").split()
okc = failc = 0
REF, REF2, TOK = "RG-2026-009811", "RG-2026-009812", "a" * 32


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


def pedir(ruta, cuerpo=None, crudo=None):
    cab = {"content-type": "application/json", "Origin": BASE}
    datos = crudo if crudo is not None else (json.dumps(cuerpo).encode() if cuerpo is not None else None)
    if crudo is not None:
        cab["content-type"] = "image/jpeg"
    req = urllib.request.Request(BASE + ruta, data=datos, headers=cab)
    try:
        r = urllib.request.urlopen(req)
        return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"{}")
        except Exception:
            return e.code, {}


def campana():
    st, d = pedir("/api/admin/regalos")
    return st, (d.get("campana") or {})


# --- siembra: un niño con su regalo FINANCIADO por un pedido pagado, con carta
sql("UPDATE regalo_categorias SET valor_cop = 60000, valor_usd = 20 WHERE id = 'juguete'")
sql("INSERT INTO regalo_ninos (id, campana_id, zona_id, codigo, nombre, nombre_publico, edad, genero, acudiente_nombre, autoriza_datos, autoriza_foto) "
    "VALUES (9811, 'navidad-2026', 'leticia', 'LET-9811', 'Niño Prueba Borrado', 'Leo', 8, 'nino', 'Acudiente Prueba', 1, 1)")
sql("INSERT INTO regalo_pedidos (ref, campana_id, token, via, estado, total_usd, nombre, email, pagado_en) "
    "VALUES ('%s', 'navidad-2026', '%s', 'usd', 'pagado', 20, 'Donante Prueba', 'donante@example.com', datetime('now'))" % (REF, TOK))
sql("INSERT INTO regalos (id, nino_id, campana_id, zona_id, codigo, categoria_id, deseo_es, talla, estado, pedido_ref, via, financiado_en) "
    "VALUES (9811, 9811, 'navidad-2026', 'leticia', 'LET-9811', 'juguete', 'Un balón azul', NULL, 'financiado', '%s', 'usd', datetime('now'))" % REF)
sql("INSERT INTO regalo_mensajes (pedido_ref, carta, firma) VALUES ('%s', 'Querido Leo, feliz navidad', 'Familia Prueba')" % REF)
# Una fila de bitácora del formato viejo, con el motivo citando la carta.
sql("INSERT INTO consentimientos (sujeto, tipo, detalle) VALUES ('equipo@example.com', 'auditoria', "
    "'regalos · carta/video de %s → rechazado · Quita «Querido Leo»')" % REF)
sql("UPDATE regalo_campanas SET estado = 'cerrada' WHERE id = 'navidad-2026'")

# --- 1. con un regalo financiado sin entregar, el botón frena
st, c = campana()
linea(st == 200 and c.get("por_entregar") == 1, "el panel cuenta 1 regalo por entregar (%s)" % c.get("por_entregar"))
linea(c.get("borrar_antes_de") is None, "sin entregas, no inventa un plazo (%s)" % c.get("borrar_antes_de"))
st, d = pedir("/api/admin/regalos/eliminar-datos", {"confirmacion": "ELIMINAR"})
linea(st == 409 and d.get("error") == "entregas_pendientes" and d.get("regalos") == 1,
      "borrar con un regalo sin entregar: 409 entregas_pendientes (%s %s)" % (st, d.get("error")))
linea(sql("SELECT nombre FROM regalo_ninos WHERE id = 9811")[0]["nombre"] == "Niño Prueba Borrado", "y no borró nada")

# --- 2. entregado con acta del 31 de agosto: el plazo sale del acta, en meses de calendario
sql("INSERT INTO entregas (numero, destino_id, sector, fecha, resumen, creada_por) "
    "VALUES ('AE-2026-009811', 'navidad-2026', 'Leticia', '2026-08-31', 'Regalos', 'prueba')")
sql("UPDATE regalos SET estado = 'entregado', entregado_en = datetime('now'), entrega = 'AE-2026-009811' WHERE id = 9811")
st, c = campana()
linea(c.get("ultima_entrega") == "2026-08-31", "la última entrega es la fecha del acta (%s)" % c.get("ultima_entrega"))
linea(c.get("borrar_antes_de") == "2027-02-28", "31 ago + 6 meses = 28 feb, nunca después (%s)" % c.get("borrar_antes_de"))
linea(not c.get("por_entregar"), "ya no queda nada por entregar")

# --- 3. revisar la carta: la bitácora nueva no guarda el motivo
st, d = pedir("/api/admin/regalos/mensaje", {"ref": REF, "estado": "rechazado", "motivo": "Quita el nombre del barrio"})
linea(st == 200, "rechazar la carta con motivo responde 200 (%s)" % st)
ult = sql("SELECT detalle FROM consentimientos WHERE tipo = 'auditoria' AND detalle LIKE 'regalos · carta/video de %%' ORDER BY id DESC LIMIT 1")
linea(ult and ult[0]["detalle"] == "regalos · carta/video de %s → rechazado" % REF,
      "la bitácora nueva dice solo el estado (%s)" % (ult and ult[0]["detalle"]))

# --- 4. borrar: todavía no, falta escribirle al donante; después sí
st, d = pedir("/api/admin/regalos/eliminar-datos", {"confirmacion": "ELIMINAR"})
linea(st == 409 and d.get("error") == "entregas_pendientes" and d.get("regalos") == 0 and d.get("donantes") == 1
      and "1 donante(s) sin su correo" in (d.get("ayuda") or ""), "entregado y sin avisarle al donante: 409, y lo dice (%s %s)" % (st, d.get("donantes")))
st, d = pedir("/api/admin/regalos/correos", {"paso": "entregado"})
linea(d.get("correos") == 0 and d.get("correos_simulados") == 1, "aquí no hay llave de correo: no dice que salió, lo cuenta aparte (%s)" % d)
st, d = pedir("/api/admin/regalos/eliminar-datos", {"confirmacion": "ELIMINAR"})
linea(st == 200 and d.get("ok"), "con todo entregado y avisado, el borrado corre (%s %s)" % (st, d))
n = sql("SELECT nombre, acudiente_nombre FROM regalo_ninos WHERE id = 9811")[0]
linea(n["nombre"] == "—" and n["acudiente_nombre"] == "—", "nombres borrados")
m = sql("SELECT carta, firma, motivo FROM regalo_mensajes WHERE pedido_ref = '%s'" % REF)[0]
linea(m["carta"] is None and m["firma"] is None and m["motivo"] is None, "carta, firma y motivo borrados")
viejas = sql("SELECT detalle FROM consentimientos WHERE detalle LIKE 'regalos · carta/video de %%·%%·%%'")
linea(viejas == [], "ninguna fila de la bitácora conserva un motivo (%s)" % viejas)

# --- 5. después del borrado no entra nada nuevo
st, d = pedir("/api/regalos/pedido/%s/mensaje?t=%s" % (REF, TOK), {"carta": "Otra carta", "firma": "Yo"})
linea(st == 409, "el donante ya no puede escribir otra carta (%s %s)" % (st, d.get("error")))
linea(sql("SELECT carta FROM regalo_mensajes WHERE pedido_ref = '%s'" % REF)[0]["carta"] is None, "y la carta sigue vacía")
st, d = pedir("/api/regalos/pedido/%s?t=%s" % (REF, TOK))
linea(st == 200 and d.get("mensaje_editable") is False, "el seguimiento ya no ofrece el formulario (%s)" % d.get("mensaje_editable"))
st, d = pedir("/api/admin/regalos/nino", {"codigo": "LET-9811", "nombre": "Otro", "edad": 8, "genero": "nino", "categoria": "juguete"})
linea(st == 409 and d.get("error") == "datos_eliminados", "editar la ficha: 409 datos_eliminados (%s %s)" % (st, d.get("error")))
st, d = pedir("/api/admin/regalos/foto/LET-9811", crudo=b"\xff\xd8\xff\xe0prueba\xff\xd9")
linea(st == 409 and d.get("error") == "datos_eliminados", "subir una foto: 409 datos_eliminados (%s %s)" % (st, d.get("error")))
st, d = pedir("/api/admin/regalos/bolsa-asignar", {"codigo": "LET-9811", "moneda": "COP"})
linea(st == 409 and d.get("error") == "datos_eliminados", "asignar la bolsa: 409 datos_eliminados (%s %s)" % (st, d.get("error")))
st, d = pedir("/api/admin/regalos/eliminar-datos", {"confirmacion": "ELIMINAR"})
linea(st == 409 and d.get("error") == "ya_eliminados", "no se corre dos veces (%s)" % d.get("error"))
sql("DELETE FROM correos")
st, d = pedir("/api/admin/regalos")
a = (d.get("avisos") or {}).get("entregado") or {}
st, d = pedir("/api/admin/regalos/correos", {"paso": "entregado"})
linea(a.get("listos") == 0 and st == 200 and not d.get("correos") and not d.get("correos_simulados"),
      "ni se ofrece ni sale un correo que diría «—» en vez del nombre (%s, %s)" % (a.get("listos"), d.get("correos_simulados")))

# --- 6. un pago que llega a un pedido ANULADO deja un incidente
sql("INSERT INTO regalo_pedidos (ref, campana_id, token, via, estado, total_usd, nombre, email) "
    "VALUES ('%s', 'navidad-2026', '%s', 'usd', 'anulado', 20, 'Donante Tarde', 'tarde@example.com')" % (REF2, "b" * 32))
st, d = pedir("/api/admin/regalos/pedido-confirmar", {"ref": REF2})
linea(st == 200 and (d.get("resultado") or {}).get("anulado") is True, "confirmar un pago de un pedido anulado lo dice (%s %s)" % (st, d))
inc = sql("SELECT origen FROM incidentes WHERE origen = 'regalos-pago-anulado'")
linea(len(inc) == 1, "y queda un incidente para que alguien lo vea (%d)" % len(inc))
linea(sql("SELECT estado FROM regalo_pedidos WHERE ref = '%s'" % REF2)[0]["estado"] == "anulado", "el pedido sigue anulado: no financió nada")

print("\n%d ok, %d fallas" % (okc, failc))
sys.exit(1 if failc else 0)
