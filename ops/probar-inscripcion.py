#!/usr/bin/env python3
"""Pruebas de /api/inscripcion (las seis puertas y su freno).

Uso:   node ops/probar-dinero.mjs inscripcion
"""
import json, os, sys, urllib.request, urllib.error
BASE = os.environ.get("BASE", "http://localhost:8802")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/140.0 Safari/537.36"
H = {"content-type": "application/json", "user-agent": UA}

def post(cuerpo, ruta="/api/inscripcion"):
    r = urllib.request.Request(BASE + ruta, data=json.dumps(cuerpo).encode(), headers=H, method="POST")
    try:
        with urllib.request.urlopen(r, timeout=20) as x: return x.status, json.loads(x.read())
    except urllib.error.HTTPError as e:
        try: return e.code, json.loads(e.read())
        except Exception: return e.code, {}

def linea(t, ok, extra=""):
    # `bool(ok)` y no `ok` a secas: varias llamadas pasan expresiones que al ser
    # verdaderas devuelven el VALOR, no True — p. ej. `... and d.get("id")`
    # devuelve el id. Sumando eso, el marcador final decia "23/20 en verde", que
    # es imposible y hacia inutil el numero justo cuando mas se mira.
    print(("  ✓ " if ok else "  ✗ ") + t + (("  " + extra) if extra else "")); return bool(ok)

# El celular es obligatorio en las seis puertas desde el 29 sep 2026. Esta
# batería no lo llevaba y por eso 16 de sus 20 pruebas fallaban sin que nadie
# lo viera: además salía con código 0.
base = {"tipo":"voluntario","nombre":"Ana Prueba","email":"ana@example.com","telefono":"3001234567",
        "nivel":"estructura","oficio":"Contabilidad","autoriza_datos":True}
todo = []

c = dict(base); c.pop("telefono")
st, d = post(c)
todo.append(linea("sin celular no se guarda", st == 400 and d.get("error") == "telefono_requerido",
                  f"http={st} {d.get('error')}"))

# El registro de voluntarios (Decreto 4290 de 2005): a un mayor de edad se le
# piden documento y escolaridad, y sin ellos no entra.
c = dict(base, mayor_edad=True, email="mayor-sin-doc@example.com")
st, d = post(c)
todo.append(linea("mayor de edad sin documento rechazado", st == 400 and d.get("error") == "documento_requerido",
                  f"http={st} {d.get('error')}"))
c = dict(base, mayor_edad=True, email="mayor-sin-esc@example.com", doc_tipo="CC", doc_numero="1234567890")
st, d = post(c)
todo.append(linea("mayor de edad sin escolaridad rechazado", st == 400 and d.get("error") == "escolaridad_requerida",
                  f"http={st} {d.get('error')}"))
c = dict(c, email="mayor-completo@example.com", escolaridad="profesional")
st, d = post(c)
todo.append(linea("mayor de edad con documento y escolaridad se guarda", st == 200 and d.get("ok"),
                  f"http={st} {d.get('error')}"))

st, d = post(base)
todo.append(linea("inscripción válida se guarda", st == 200 and d.get("ok") and d.get("id"), f"http={st} id={d.get('id')}"))

# La página de Contacto (24 dic 2026): se guarda en la misma bandeja.
msj = {"tipo":"contacto","nombre":"Eva Prueba","email":"eva-contacto@example.com","telefono":"3001234567",
       "mensaje":"Hola, quiero saber cómo ayudar.","autoriza_datos":True}
for quita, err in [("mensaje","mensaje_requerido"), ("email","email_invalido"), ("telefono","telefono_requerido"), ("autoriza_datos","autorizacion_requerida")]:
    c = dict(msj); c.pop(quita)
    st, d = post(c)
    todo.append(linea(f"contacto sin {quita} rechazado", st == 400 and d.get("error") == err, f"http={st} {d.get('error')}"))
st, d = post(msj)
todo.append(linea("mensaje de contacto se guarda", st == 200 and d.get("ok") and d.get("id"), f"http={st} id={d.get('id')}"))
c = dict(msj, email="sin-nombre-contacto@example.com"); c.pop("nombre")
st, d = post(c)
todo.append(linea("contacto sin nombre también se guarda", st == 200 and d.get("ok") and d.get("id"), f"http={st}"))

# Cada validación debe rechazar ANTES de escribir.
for campo, valor, err in [("nombre","", "nombre_requerido"), ("email","no-es-correo","email_invalido"),
                          ("nivel","","nivel_requerido"), ("oficio","","oficio_requerido")]:
    c = dict(base); c[campo] = valor
    st, d = post(c)
    todo.append(linea(f"{campo} inválido rechazado", st == 400 and d.get("error") == err, f"http={st} {d.get('error')}"))

c = dict(base); c.pop("autoriza_datos")
st, d = post(c)
todo.append(linea("SIN autorización de datos no se guarda", st == 400 and d.get("error") == "autorizacion_requerida",
                  f"http={st} {d.get('error')}"))

c = dict(base); c["nivel"] = "inventado"
st, d = post(c)
todo.append(linea("nivel fuera de la lista rechazado", st == 400, f"http={st} {d.get('error')}"))

# Honeypot: responde ok pero NO debe crear fila (se comprueba por el id ausente).
c = dict(base); c["web2"] = "soy-un-bot"
st, d = post(c)
todo.append(linea("honeypot: finge éxito y no guarda", st == 200 and d.get("ok") and not d.get("id"),
                  f"http={st} id={d.get('id')}"))

c = dict(base); c["tipo"] = "otra_cosa"
st, d = post(c)
todo.append(linea("tipo no soportado rechazado", st == 400, f"http={st} {d.get('error')}"))

# Los protocolos se derivan del nivel y de la cámara, de forma independiente.
for nivel, captura, cuidado, imagen in [("hub",False,True,False), ("estructura",True,False,True),
                                        ("mixto",True,True,True), ("estructura",False,False,False)]:
    c = dict(base); c["nivel"] = nivel; c["captura"] = captura; c["email"] = f"{nivel}{captura}@example.com"
    st, d = post(c)
    todo.append(linea(f"nivel={nivel} captura={captura} → se acepta", st == 200, f"http={st}"))

# EL FRENO TIENE QUE ALCANZAR A LAS SEIS PUERTAS, no solo a voluntario.
# `/api/inscripcion` despacha a seis manejadores, y cinco salen por `return`
# antes de llegar al cuerpo de voluntario. El 17 sep 2026 el freno nacio DEBAJO
# de ese despacho: protegia un sexto del endpoint mientras el commit decia que
# lo cubria entero. Esta prueba existe para que eso no vuelva a colarse.
freno = "freno-seis-puertas@example.com"
for i in range(3):
    post(dict(base, email=freno, nombre=f"Freno {i}"))
for t in ["especie", "ingeniero", "apadrinamiento", "empresa", "fundacion", "voluntario"]:
    st, d = post({"tipo": t, "nombre": "Freno", "email": freno, "telefono": "3001234567", "autoriza_datos": True})
    todo.append(linea(f"freno alcanza la puerta «{t}»", st == 429,
                      f"http={st} {d.get('error')}"))

# Y NO puede arrastrar a un correo distinto: se frena por identidad, no en bloque.
st, d = post({"tipo": "fundacion", "nombre": "Libre", "email": "libre-del-freno@example.com",
              "telefono": "3001234567", "autoriza_datos": True})
todo.append(linea("otro correo NO queda frenado", st == 400 and d.get("error") != "demasiadas_inscripciones",
                  f"http={st} {d.get('error')}"))

# MIRA MI CASA CERRADO (26 dic 2026): con los datos completos, las tres puertas
# responden 410 y no guardan nada. Las demás puertas siguen abiertas (arriba).
lleno = {"nombre": "Prueba Cerrado", "email": "cerrado@example.com", "telefono": "3001234567", "tel": "3001234567",
         "sector": "Prueba", "ciudad": "Medellín", "consent_eval": True, "autoriza_datos": True, "matricula": "05202-000000",
         "especialidad": "civil", "acepta_triaje": True, "acepta_concepto": True, "aporte": "materiales", "detalle": "Cemento"}
for nombre, ruta, extra in [("registrar una casa", "/api/caso", {}), ("postularse como ingeniero", "/api/inscripcion", {"tipo": "ingeniero"}),
                            ("ofrecer materiales", "/api/inscripcion", {"tipo": "apadrinamiento"})]:
    st, d = post(dict(lleno, **extra), ruta)
    todo.append(linea(f"cerrado: {nombre}", st == 410 and d.get("error") == "registro_cerrado", f"http={st} {d.get('error')}"))

print()
print(f"  {sum(todo)}/{len(todo)} pruebas en verde")
sys.exit(0 if all(todo) else 1)
