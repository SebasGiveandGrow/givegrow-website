#!/usr/bin/env python3
"""Pruebas: la fecha de cierre de Regalos también cierra lo público (3 dic 2026).

Uso:   node ops/probar-dinero.mjs regalos-cierre

QUÉ VIGILA. La autorización del acudiente dice que al terminar la campaña la
ficha y la foto del niño salen de la página. Antes eso pasaba solo cuando
alguien ponía la campaña en «cerrada» en /admin; pasado `cierre`, /regalos
dejaba de recibir pero seguía mostrando a los niños y sirviendo sus fotos.
Ahora, para el público, una campaña abierta con el cierre vencido se comporta
como cerrada: /api/regalos no trae niños y la foto responde 404. En la base
sigue «abierta» (de eso depende el borrado de datos en /admin, que no cambia).
"""
import json, os, re, subprocess, sys, tempfile, urllib.error, urllib.request
from datetime import datetime, timedelta, timezone

BASE = os.environ.get("BASE", "http://localhost:8797")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-regalos-cierre")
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


def get(ruta):
    try:
        with urllib.request.urlopen(BASE + ruta) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, b""


def lista():
    st, b = get("/api/regalos")
    return st, (json.loads(b or b"{}") if st == 200 else {})


hoy = (datetime.now(timezone.utc) - timedelta(hours=5)).date()
manana, ayer = (hoy + timedelta(days=1)).isoformat(), (hoy - timedelta(days=1)).isoformat()

# --- siembra: campaña abierta, un niño publicado con foto autorizada (y su foto en R2 local)
sql("UPDATE regalo_categorias SET valor_cop = 60000, valor_usd = 20 WHERE id = 'juguete'")
sql("INSERT INTO regalo_ninos (id, campana_id, zona_id, codigo, nombre, nombre_publico, edad, genero, acudiente_nombre, autoriza_datos, autoriza_foto, foto_key) "
    "VALUES (9801, 'navidad-2026', 'leticia', 'LET-9801', 'Niña Prueba Cierre', 'Ana', 7, 'nina', 'Acudiente Prueba', 1, 1, 'regalos/fotos/LET-9801.jpg')")
sql("INSERT INTO regalos (id, nino_id, campana_id, zona_id, codigo, categoria_id, deseo_es, estado, publicado_en) "
    "VALUES (9801, 9801, 'navidad-2026', 'leticia', 'LET-9801', 'juguete', 'Una pelota', 'publicado', datetime('now'))")
with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as f:
    f.write(b"\xff\xd8\xff\xe0prueba\xff\xd9"); foto = f.name
r2 = subprocess.run(WRANGLER + ["r2", "object", "put", "givegrow-media/regalos/fotos/LET-9801.jpg", "--local", "--persist-to", PERSIST,
                                "--file", foto, "--content-type", "image/jpeg"], cwd=CWD, capture_output=True, text=True)
linea(r2.returncode == 0, "la foto de prueba quedó en el R2 local (%s)" % (r2.stderr or "")[-120:].strip())

# --- 1. abierta y con el cierre MAÑANA: todo público
sql("UPDATE regalo_campanas SET estado = 'abierta', cierre = '%s' WHERE id = 'navidad-2026'" % manana)
st, d = lista()
c = d.get("campana") or {}
linea(st == 200 and c.get("estado") == "abierta" and c.get("recibe") is True, "cierre mañana: abierta y recibe (%s)" % c.get("estado"))
linea([x.get("codigo") for x in d.get("regalos") or []] == ["LET-9801"], "cierre mañana: la ficha del niño se ve")
st, _ = get("/api/regalos/foto/LET-9801")
linea(st == 200, "cierre mañana: la foto se sirve (%s)" % st)

# --- 2. abierta en la base pero con el cierre AYER: para el público, cerrada
sql("UPDATE regalo_campanas SET cierre = '%s' WHERE id = 'navidad-2026'" % ayer)
st, d = lista()
c = d.get("campana") or {}
linea(c.get("estado") == "cerrada" and c.get("recibe") is False, "cierre vencido: el público la ve «cerrada» y no recibe (%s)" % c)
linea((d.get("regalos") or []) == [], "cierre vencido: no viaja ninguna ficha de niño")
linea(bool(d.get("zonas")), "cierre vencido: los árboles (zonas) siguen")
st, _ = get("/api/regalos/foto/LET-9801")
linea(st == 404, "cierre vencido: la foto ya no se sirve (%s)" % st)
linea(sql("SELECT estado FROM regalo_campanas WHERE id = 'navidad-2026'")[0]["estado"] == "abierta",
      "en la base sigue «abierta»: el cierre manual de /admin (y el borrado de datos) no cambian")

# --- 3. el resumen de /proyectos sigue respondiendo
st, b = get("/api/regalos?resumen=1")
r = json.loads(b or b"{}")
linea(st == 200 and (r.get("campana") or {}).get("estado") == "cerrada" and r.get("zonas"), "?resumen=1 coincide: cerrada, con zonas")

# --- 4. cerrada en /admin: igual que antes
sql("UPDATE regalo_campanas SET estado = 'cerrada', cierre = '%s' WHERE id = 'navidad-2026'" % manana)
st, d = lista()
linea((d.get("campana") or {}).get("estado") == "cerrada" and (d.get("regalos") or []) == [], "cerrada en /admin: sin fichas, como antes")
st, _ = get("/api/regalos/foto/LET-9801")
linea(st == 404, "cerrada en /admin: sin foto, como antes")

print("\n%d ok, %d fallas" % (okc, failc))
sys.exit(1 if failc else 0)
