#!/usr/bin/env python3
"""Pruebas del latido del respaldo de la Mac en la Salud del panel (2 dic 2026).

Uso:   node ops/probar-dinero.mjs respaldo-latido

QUÉ VIGILA. ops/respaldo.mjs deja una fila «respaldo-mac» en `latidos` cada
vez que corre. La Salud (/api/admin/salud › operacion.respaldo) dice si está
instalado, cuándo salió bien la última vez y si pasaron más de 8 días; la
alerta diaria solo insiste cuando YA estaba instalado y dejó de correr. Aquí
se prueba la lectura y la pantalla; el correo comparte la misma decisión
(`hallazgosOperacion` lee `operacion.respaldo.vencido` y `configurado`).
"""
import json, os, re, subprocess, sys, urllib.error, urllib.request

BASE = os.environ.get("BASE", "http://localhost:8797")
PERSIST = os.environ.get("PERSIST", "/tmp/gg-respaldo-latido")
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


def salud():
    try:
        with urllib.request.urlopen(BASE + "/api/admin/salud") as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, {}


def respaldo():
    st, d = salud()
    return st, ((d.get("operacion") or {}).get("respaldo") or {})


def pagina(ruta):
    try:
        with urllib.request.urlopen(BASE + ruta) as r:
            return r.status, r.read().decode("utf-8")
    except urllib.error.HTTPError as e:
        return e.code, ""


# --- 1. sin instalar: ninguna fila
st, r = respaldo()
linea(st == 200, "GET /api/admin/salud responde 200 (%s)" % st)
linea(r.get("configurado") is False, "sin latidos: el respaldo sale «sin instalar» (configurado=false)")
linea(r.get("vencido") is True and r.get("ultimo_ok") is None, "sin latidos: vencido y sin último éxito (%s)" % r)

# --- 2. instalado pero detenido: el último éxito fue hace 10 días
sql("INSERT INTO latidos (trabajo, ok, detalle, en) VALUES ('respaldo-mac', 1, '40 tablas, 900 filas; R2 3 nuevos de 50', datetime('now','-10 days'))")
st, r = respaldo()
linea(r.get("configurado") is True and r.get("vencido") is True, "éxito hace 10 días: configurado y VENCIDO (%s)" % r)
linea(9.5 <= (r.get("dias_desde_ok") or 0) <= 10.5, "cuenta los días desde el último éxito: %s" % r.get("dias_desde_ok"))
linea(r.get("ok") is True and "900 filas" in (r.get("detalle") or ""), "trae el resumen en números del último latido")

# --- 3. corre otra vez y sale bien: deja de estar vencido
sql("INSERT INTO latidos (trabajo, ok, detalle, en) VALUES ('respaldo-mac', 1, '40 tablas, 950 filas; R2 omitido (sin token)', datetime('now','-1 hours'))")
st, r = respaldo()
linea(r.get("vencido") is False and r.get("ok") is True, "éxito hace una hora: al día (%s)" % r)

# --- 4. el intento más reciente falla: se ve el fallo, pero el último éxito sigue vigente
sql("INSERT INTO latidos (trabajo, ok, detalle, en) VALUES ('respaldo-mac', 0, 'falló: wrangler d1 export falló: not logged in', datetime('now','-5 minutes'))")
st, r = respaldo()
linea(r.get("ok") is False and "not logged in" in (r.get("detalle") or ""), "el último intento fallido se ve con su motivo")
linea(r.get("vencido") is False, "un fallo aislado no vence: el último éxito fue hace una hora")

# --- 5. el respaldo no se mezcla con las tareas del cron
st, d = salud()
trabajos = [t.get("trabajo") for t in ((d.get("operacion") or {}).get("trabajos") or [])]
linea("respaldo-mac" not in trabajos, "«respaldo-mac» no aparece entre las tareas diarias del cron (%s)" % trabajos)

# --- 6. la pantalla del panel lo pinta
st, js = pagina("/admin.js")
linea(st == 200 and "Respaldo fuera de Cloudflare" in js and "rs.configurado" in js, "el panel pinta la línea del respaldo")

print("\n%d ok, %d fallas" % (okc, failc))
sys.exit(1 if failc else 0)
