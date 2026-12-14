-- 0073 · Certificados de donación hechos FUERA del panel (en Drive), 14 dic 2026
--
-- POR QUÉ. Desde el 30 nov 2026 hay un solo consecutivo de certificados,
-- CD-AAAA-NNN, y su registro es la hoja «Registro de certificados de donación»
-- de Drive. Varios certificados se hicieron allá, a mano (transferencias que no
-- entraron por el sitio, o antes de que el panel emitiera). El panel no lo
-- sabía: su numerador seguía en 1, así que el próximo certificado del panel
-- habría repetido un número ya entregado, y le habría ofrecido un segundo
-- certificado a un aporte que ya tenía el suyo.
--
-- Esta tabla es solo la MARCA: «este número ya se usó en Drive», y si el aporte
-- está en el panel, cuál es. No guarda datos del donante (esos viven en el
-- papel y en la hoja) ni reemplaza a `certificados`: el panel no firma, no
-- envía ni dibuja el PDF de lo que hizo otro.
--
-- Registrar un número sube el numerador del año al menos hasta él, nunca lo
-- baja: el siguiente certificado del panel sale después del último de Drive.
CREATE TABLE IF NOT EXISTS certificados_drive (
  numero         TEXT PRIMARY KEY,               -- CD-2026-007, como quedó en el registro
  guia           TEXT REFERENCES aportes(guia),  -- NULL si el aporte no está en el panel
  registrado_por TEXT NOT NULL,                  -- correo de Access
  registrado_en  TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Un aporte, a lo sumo un certificado de Drive.
CREATE UNIQUE INDEX IF NOT EXISTS ux_certificados_drive_guia
  ON certificados_drive(guia) WHERE guia IS NOT NULL;

-- EL REGISTRO DE DRIVE IBA EN CD-2026-010 el 14 dic 2026. Sin esto, entre el
-- despliegue y el primer registro el panel emitiría CD-2026-002, que ya existe
-- en Drive para otro donante. Solo sube el numerador (MAX): nunca lo baja, y
-- reaplicarla no cambia nada. Los números 001–010 se registran después en el
-- panel con su aporte, si lo tienen; no se siembran aquí porque una marca sin
-- aporte ya no se podría vincular («ya_registrado»).
INSERT INTO numerador_cert (anio, ultimo) VALUES (2026, 10)
  ON CONFLICT(anio) DO UPDATE SET ultimo = MAX(ultimo, excluded.ultimo);
