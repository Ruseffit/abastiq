?-- =============================================================================
-- ABASTIQ â?? ARCHIVO 3 DE 3: DATOS TRANSACCIONALES + VISTAS
-- Carga datos para: usuarios, solicitudes_acceso, movimientos_stock,
--                   pedidos, detalle_pedidos, solicitudes_medicas,
--                   alertas, refresh_tokens, auditoria_sistema
-- â?? Ejecutar DESPUÃ?S del Archivo 2 (datos BI):
--   psql -U postgres -d abastiq_db -f abastiq_3_dataset_transaccional.sql
-- =============================================================================

\connect abastiq_db

BEGIN;

-- ============================================================
-- 1. USUARIOS (8 registros)
-- ============================================================
INSERT INTO usuarios (id, nombre, correo, password_hash, rol, area, estado, fecha_creacion, ultimo_acceso)
VALUES
(1, 'Carlos Mendoza Quispe',
    'cmendoza@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'admin', 'Sistemas e InformÃ?tica', 'activo',
    '2026-01-15 08:00:00-05', '2026-11-22 09:14:33-05'),

(2, 'Luisa Paredes Villanueva',
    'lparedes@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'farmaceutico', 'Farmacia Central', 'activo',
    '2026-02-01 09:00:00-05', '2026-11-22 10:05:12-05'),

(3, 'Roberto Huanca Flores',
    'rhuanca@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'farmaceutico', 'AlmacÃ?n Especializado', 'activo',
    '2026-02-15 09:00:00-05', '2026-11-21 16:45:00-05'),

(4, 'Ana SofÃ?a RamÃ?rez Torres',
    'aramirez@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'medico', 'Medicina Interna', 'activo',
    '2026-03-01 08:30:00-05', '2026-11-22 08:50:00-05'),

(5, 'Jorge Luis Ccopa Mamani',
    'jccopa@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'medico', 'PediatrÃ?a', 'activo',
    '2026-03-10 08:30:00-05', '2026-11-20 14:22:00-05'),

(6, 'MarÃ?a Elena SuÃ?rez Llanos',
    'msuarez@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'medico', 'GinecologÃ?a', 'activo',
    '2026-04-01 09:00:00-05', NULL),

(7, 'Distribuidora Farma Andina SAC',
    'pedidos@farmaandina.com.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'proveedor', NULL, 'activo',
    '2026-04-10 10:00:00-05', '2026-11-18 11:30:00-05'),

(8, 'Pedro Neyra Salcedo',
    'pneyra@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'farmaceutico', 'Farmacia SatÃ?lite Piso 2', 'inactivo',
    '2026-05-01 09:00:00-05', '2026-10-30 17:00:00-05');

SELECT setval('usuarios_id_seq', (SELECT MAX(id) FROM usuarios));

-- ============================================================
-- 2. SOLICITUDES_ACCESO (5 registros)
-- ============================================================
INSERT INTO solicitudes_acceso (id, nombre, correo, rol_solicitado, area, mensaje, estado, fecha_solicitud, revisado_por, fecha_revision)
VALUES
(1, 'Carmen Rosa Delgado', 'cdelgado@hndm.minsa.gob.pe',
    'farmaceutico', 'Farmacia de Emergencias',
    'Solicito acceso para registrar salidas de medicamentos en turno noche.',
    'aprobado', '2026-10-15 09:00:00-05', 1, '2026-10-16 10:30:00-05'),

(2, 'Miguel Ã?ngel Soto', 'msoto@hndm.minsa.gob.pe',
    'medico', 'CirugÃ?a General',
    'Necesito gestionar solicitudes de medicamentos para mis pacientes post-operatorios.',
    'aprobado', '2026-10-20 11:00:00-05', 1, '2026-10-21 08:45:00-05'),

(3, 'Inversiones MedGroup PerÃ?', 'contacto@medgroupperu.com',
    'proveedor', NULL,
    'Empresa distribuidora de medicamentos DIGEMID-registrada, deseamos ser proveedores.',
    'pendiente', '2026-11-10 14:00:00-05', NULL, NULL),

(4, 'Silvia Natividad Ramos', 'sramos@cs.comas.minsa.gob.pe',
    'farmaceutico', 'Farmacia C.S. Comas',
    'Acceso para el Centro de Salud de Comas reciÃ?n incorporado al sistema.',
    'pendiente', '2026-11-18 10:00:00-05', NULL, NULL),

(5, 'Gustavo AlarcÃ?n Pizarro', 'galarcon@test.com',
    'admin', 'Externo',
    'Solicito acceso admin para auditorÃ?as.',
    'rechazado', '2026-11-01 08:00:00-05', 1, '2026-11-01 09:15:00-05');

SELECT setval('solicitudes_acceso_id_seq', (SELECT MAX(id) FROM solicitudes_acceso));

-- ============================================================
-- 3. MOVIMIENTOS_STOCK (8 registros)
-- ============================================================
INSERT INTO movimientos_stock (id, medicamento_id, tipo, cantidad, stock_resultante, lote, proveedor, area_destino, responsable_id, observaciones, fecha)
VALUES
(1, 'DIG-001', 'entrada', 500, 902,
    'LOTE-2026-A001', 'Distribuidora Farma Andina SAC', 'Farmacia Central',
    2, 'RecepciÃ?n pedido PED-2026-001. Verificado por QA.', '2026-10-05 09:30:00-05'),

(2, 'DIG-004', 'entrada', 120, 320,
    'LOTE-INS-2026-B04', 'Eli Lilly PerÃ?', 'AlmacÃ?n Cadena de FrÃ?o',
    3, 'Insulina NPH recibida con temperatura controlada (2-8Â?C). Cadena de frÃ?o OK.', '2026-10-08 08:00:00-05'),

(3, 'DIG-045', 'entrada', 200, 350,
    'LOTE-CEF-2026-C45', 'Distribuidora Farma Andina SAC', 'Farmacia Central',
    2, 'Ceftriaxona 1g inyectable. Control microbiolÃ?gico aprobado.', '2026-10-12 10:00:00-05'),

(4, 'DIG-001', 'salida', 80, 822,
    'LOTE-2026-A001', NULL, 'Medicina Interna',
    2, 'DispensaciÃ?n semanal programada para Medicina Interna.', '2026-10-15 11:00:00-05'),

(5, 'DIG-004', 'salida', 15, 305,
    'LOTE-INS-2026-B04', NULL, 'EndocrinologÃ?a',
    3, 'Insulina para pacientes diabÃ?ticos hospitalizados. Recibe: Enf. PÃ?rez.', '2026-10-18 07:30:00-05'),

(6, 'DIG-003', 'salida', 50, 180,
    'LOTE-ENA-2025-Z03', NULL, 'CardiologÃ?a',
    2, 'Enalapril 10mg para pacientes hipertensos crÃ?nicos.', '2026-10-20 09:00:00-05'),

(7, 'DIG-002', 'entrada', 20, 140,
    'LOTE-MET-2026-D02', NULL, 'Farmacia Central',
    3, 'DevoluciÃ?n de Metformina de Medicina Interna â?? paciente dado de alta.', '2026-11-03 14:00:00-05'),

(8, 'DIG-045', 'salida', 10, 340,
    'LOTE-CEF-2026-C45', NULL, 'UCI Neonatal',
    2, 'Entrega urgente por sepsis neonatal â?? solicitud SM-004.', '2026-11-10 03:15:00-05');

SELECT setval('movimientos_stock_id_seq', (SELECT MAX(id) FROM movimientos_stock));

-- ============================================================
-- 4. PEDIDOS (5 registros)
-- ============================================================
INSERT INTO pedidos (id, proveedor_id, estado, fecha_pedido, fecha_estimada, fecha_entrega, responsable_id, observaciones, total)
VALUES
(1, 7, 'entregado',
    '2026-09-28 10:00:00-05', '2026-10-05', '2026-10-05 09:00:00-05',
    2, 'Pedido trimestral Q4-2026. Reabastecimiento antibiÃ?ticos y antidiabÃ?ticos.', 3850.00),

(2, 7, 'en_transito',
    '2026-11-01 09:00:00-05', '2026-11-25', NULL,
    2, 'Pedido urgente â?? insulinas y medicamentos cadena de frÃ?o.', 8640.00),

(3, 7, 'confirmado',
    '2026-11-10 11:00:00-05', '2026-12-01', NULL,
    3, 'Reabastecimiento general para diciembre. OC aprobada por jefatura.', 12450.00),

(4, 7, 'borrador',
    '2026-11-20 15:00:00-05', '2026-12-15', NULL,
    2, 'Pedido exploratorio para primer trimestre 2027 â?? pendiente aprobaciÃ?n.', 0.00),

(5, 7, 'cancelado',
    '2026-10-01 08:00:00-05', '2026-10-20', NULL,
    3, 'Cancelado por cambio de proveedor â?? incumplimiento de especificaciones DIGEMID.', 0.00);

SELECT setval('pedidos_id_seq', (SELECT MAX(id) FROM pedidos));

-- ============================================================
-- 5. DETALLE_PEDIDOS (10 registros â?? subtotal es columna GENERATED)
-- ============================================================
INSERT INTO detalle_pedidos (id, pedido_id, medicamento_id, cantidad, precio_unitario)
VALUES
(1,  1, 'DIG-001', 1000,  0.45),
(2,  1, 'DIG-002',  800,  0.38),
(3,  1, 'DIG-003',  600,  0.52),
(4,  1, 'DIG-047', 1500,  0.55),
(5,  2, 'DIG-004',  200, 28.50),
(6,  2, 'DIG-044',  100,  3.50),
(7,  3, 'DIG-045',  500,  6.80),
(8,  3, 'DIG-035',  800,  0.90),
(9,  3, 'DIG-012', 1200,  0.42),
(10, 3, 'DIG-022',  600,  1.45);

SELECT setval('detalle_pedidos_id_seq', (SELECT MAX(id) FROM detalle_pedidos));

-- ============================================================
-- 6. SOLICITUDES_MEDICAS (7 registros)
-- ============================================================
INSERT INTO solicitudes_medicas (id, medico_id, medicamento_id, cantidad, urgencia, diagnostico, observaciones, estado, revisado_por, fecha_solicitud, fecha_revision)
VALUES
(1, 4, 'DIG-003', 30, 'normal',
    'HipertensiÃ?n arterial esencial â?? CIE-10: I10',
    'Paciente crÃ?nico en control. Receta mensual.',
    'entregada', 2, '2026-11-01 09:00:00-05', '2026-11-01 11:00:00-05'),

(2, 4, 'DIG-002', 60, 'normal',
    'Diabetes mellitus tipo 2 â?? CIE-10: E11',
    'Paciente con HbA1c 8.5%. Mantener tratamiento.',
    'entregada', 2, '2026-11-03 10:30:00-05', '2026-11-03 14:00:00-05'),

(3, 5, 'DIG-001', 20, 'urgente',
    'NeumonÃ?a adquirida en comunidad â?? CIE-10: J18.9',
    'Paciente pediÃ?trico 4 aÃ?os, 18 kg. Dosis ajustada por peso.',
    'aprobada', 2, '2026-11-08 07:45:00-05', '2026-11-08 08:30:00-05'),

(4, 4, 'DIG-045', 10, 'critica',
    'Sepsis neonatal â?? CIE-10: P36.9',
    'Paciente neonato en UCI. Requiere Ceftriaxona IV inmediata.',
    'entregada', 2, '2026-11-10 03:00:00-05', '2026-11-10 03:10:00-05'),

(5, 6, 'DIG-044', 5, 'urgente',
    'Hemorragia post-parto â?? CIE-10: O72',
    'Paciente puÃ?rpera con atonia uterina. Requiere Oxitocina IV.',
    'entregada', 3, '2026-11-12 22:30:00-05', '2026-11-12 22:45:00-05'),

(6, 5, 'DIG-023', 15, 'normal',
    'Anemia ferropÃ?nica â?? CIE-10: D50',
    'NiÃ?o 2 aÃ?os con Hb 9.2 g/dL. Tratamiento por 3 meses.',
    'pendiente', NULL, '2026-11-20 10:00:00-05', NULL),

(7, 4, 'DIG-034', 10, 'urgente',
    'Episodio psicÃ?tico agudo â?? CIE-10: F23',
    'Paciente adulto. Requiere antipsicÃ?tico controlado. Uso supervisado.',
    'pendiente', NULL, '2026-11-22 14:00:00-05', NULL);

SELECT setval('solicitudes_medicas_id_seq', (SELECT MAX(id) FROM solicitudes_medicas));

-- ============================================================
-- 7. ALERTAS (8 registros)
-- ============================================================
INSERT INTO alertas (id, tipo, medicamento_id, severidad, descripcion, estado, atendido_por, fecha_generacion, fecha_atencion)
VALUES
(1, 'stock_critico', 'DIG-004', 'critica',
    'Insulina NPH â?? stock disponible (305 viales) por debajo del mÃ?nimo establecido (350). Riesgo de desabastecimiento en 7 dÃ?as.',
    'activa', NULL, '2026-11-18 06:00:00-05', NULL),

(2, 'vencimiento', 'DIG-002', 'alta',
    'Metformina 850mg â?? lote LOTE-MET-2025-X02 vence el 2026-12-19. Quedan 27 dÃ?as.',
    'activa', NULL, '2026-11-22 06:00:00-05', NULL),

(3, 'vencimiento', 'DIG-039', 'alta',
    'Nifedipino 10mg â?? lote LOTE-NIF-2024-Y39 vence el 2026-06-14. VENCIDO â?? retirar de circulaciÃ?n.',
    'atendida', 3, '2026-06-10 06:00:00-05', '2026-06-10 10:30:00-05'),

(4, 'desabastecimiento', 'DIG-003', 'alta',
    'Enalapril 10mg â?? cobertura de stock insuficiente para demanda proyectada del mes (< 15 dÃ?as cobertura).',
    'activa', NULL, '2026-11-20 06:00:00-05', NULL),

(5, 'stock_critico', 'DIG-034', 'critica',
    'Clorpromazina 100mg (psicotrÃ?pico) â?? stock en mÃ?nimos crÃ?ticos. Requiere reposiciÃ?n urgente con trÃ?mite DIGEMID.',
    'activa', NULL, '2026-11-21 06:00:00-05', NULL),

(6, 'pedido_retrasado', NULL, 'media',
    'Pedido PED-2026-002 en trÃ?nsito desde 2026-11-01. Han transcurrido 21 dÃ?as; fecha estimada 2026-11-25. Monitorear.',
    'activa', NULL, '2026-11-22 06:00:00-05', NULL),

(7, 'stock_critico', 'DIG-044', 'critica',
    'Oxitocina (Cadena FrÃ?o) â?? stock crÃ?tico post-emergencia obstetricia. Coordinar reabastecimiento inmediato.',
    'atendida', 2, '2026-11-13 06:00:00-05', '2026-11-13 08:00:00-05'),

(8, 'vencimiento', 'DIG-046', 'media',
    'Albendazol 400mg â?? lote LOTE-ALB-2024-V46 vence el 2026-10-09. VENCIDO â?? pendiente destrucciÃ?n documentada.',
    'atendida', 3, '2026-10-05 06:00:00-05', '2026-10-07 11:00:00-05');

SELECT setval('alertas_id_seq', (SELECT MAX(id) FROM alertas));

-- ============================================================
-- 8. REFRESH_TOKENS (5 registros)
-- ============================================================
INSERT INTO refresh_tokens (id, usuario_id, token_hash, expires_at, revocado, fecha_creacion)
VALUES
(1, 1, 'a3f1c2d4e5b6a7f8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
    '2026-12-22 09:14:33-05', FALSE, '2026-11-22 09:14:33-05'),
(2, 2, 'b4e2d3f5c6b7c8e9d0f1a2b3c4d5e6f7c8d9e0f1b2c3d4e5f6a7b8c9d0e1f2a3',
    '2026-12-22 10:05:12-05', FALSE, '2026-11-22 10:05:12-05'),
(3, 3, 'c5f3e4d6e7c8d9f0e1a2c3d4e5f6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4',
    '2026-12-21 16:45:00-05', FALSE, '2026-11-21 16:45:00-05'),
(4, 4, 'd6a4f5b6c7d8e9a0f1b2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4',
    '2026-12-22 08:50:00-05', FALSE, '2026-11-22 08:50:00-05'),
(5, 5, 'e7b5a6c7d8e9b0f1a2c3e4f5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5',
    '2026-11-25 14:22:00-05', TRUE,  '2026-11-20 14:22:00-05');

SELECT setval('refresh_tokens_id_seq', (SELECT MAX(id) FROM refresh_tokens));

-- ============================================================
-- 9. AUDITORIA_SISTEMA (10 registros)
-- ============================================================
INSERT INTO auditoria_sistema (id, usuario_id, accion, modulo, ip, resultado, detalle, fecha)
VALUES
(1, 1, 'LOGIN', 'autenticacion', '192.168.1.10', 'exito',
    '{"user_agent":"Mozilla/5.0 Chrome/130","metodo":"credenciales"}',
    '2026-11-22 09:14:00-05'),

(2, 2, 'LOGIN', 'autenticacion', '192.168.1.25', 'exito',
    '{"user_agent":"Mozilla/5.0 Chrome/130","metodo":"credenciales"}',
    '2026-11-22 10:04:50-05'),

(3, 2, 'APROBAR_SOLICITUD_ACCESO', 'solicitudes_acceso', '192.168.1.25', 'exito',
    '{"solicitud_id":1,"accion":"aprobado","correo_solicitante":"cdelgado@hndm.minsa.gob.pe"}',
    '2026-10-16 10:30:00-05'),

(4, 2, 'REGISTRAR_ENTRADA_STOCK', 'movimientos_stock', '192.168.1.25', 'exito',
    '{"movimiento_id":1,"medicamento":"DIG-001","cantidad":500,"lote":"LOTE-2026-A001"}',
    '2026-10-05 09:31:00-05'),

(5, 3, 'REGISTRAR_ENTRADA_STOCK', 'movimientos_stock', '192.168.1.30', 'exito',
    '{"movimiento_id":2,"medicamento":"DIG-004","cantidad":120,"cadena_frio":true}',
    '2026-10-08 08:01:00-05'),

(6, 2, 'APROBAR_SOLICITUD_MEDICA', 'solicitudes_medicas', '192.168.1.25', 'exito',
    '{"solicitud_id":4,"medicamento":"DIG-045","urgencia":"critica","medico_id":4}',
    '2026-11-10 03:10:00-05'),

(7, 2, 'ATENDER_ALERTA', 'alertas', '192.168.1.25', 'exito',
    '{"alerta_id":7,"tipo":"stock_critico","medicamento":"DIG-044","accion":"reabastecimiento_coordinado"}',
    '2026-11-13 08:00:00-05'),

(8, NULL, 'LOGIN', 'autenticacion', '181.65.44.112', 'error',
    '{"correo":"intruso@externo.com","motivo":"credenciales_invalidas","intentos":3}',
    '2026-11-19 03:22:00-05'),

(9, 1, 'CREAR_PEDIDO', 'pedidos', '192.168.1.10', 'exito',
    '{"pedido_id":3,"proveedor_id":7,"total_estimado":12450.00,"medicamentos":4}',
    '2026-11-10 11:01:00-05'),

(10, 3, 'ATENDER_ALERTA', 'alertas', '192.168.1.30', 'exito',
    '{"alerta_id":8,"tipo":"vencimiento","medicamento":"DIG-046","accion":"retiro_y_destruccion_programada"}',
    '2026-10-07 11:00:00-05');

SELECT setval('auditoria_sistema_id_seq', (SELECT MAX(id) FROM auditoria_sistema));

COMMIT;

-- ============================================================
-- VISTAS DE UTILIDAD
-- ============================================================

CREATE OR REPLACE VIEW v_alertas_activas AS
SELECT
    a.id,
    a.tipo,
    a.severidad,
    a.descripcion,
    a.fecha_generacion,
    m.nombre_generico   AS medicamento,
    m.concentracion,
    m.grupo_terapeutico AS grupo
FROM alertas a
LEFT JOIN Dim_Medicamento m ON a.medicamento_id = m.medicamento_id
WHERE a.estado = 'activa'
ORDER BY
    CASE a.severidad WHEN 'critica' THEN 1 WHEN 'alta' THEN 2 ELSE 3 END,
    a.fecha_generacion DESC;

COMMENT ON VIEW v_alertas_activas IS 'Alertas vigentes ordenadas por severidad descendente â?? uso en dashboard principal.';

CREATE OR REPLACE VIEW v_solicitudes_medicas_pendientes AS
SELECT
    sm.id,
    sm.urgencia,
    sm.diagnostico,
    sm.cantidad,
    sm.fecha_solicitud,
    u.nombre            AS medico,
    u.area              AS area_medico,
    m.nombre_generico   AS medicamento,
    m.concentracion,
    m.es_controlado
FROM solicitudes_medicas sm
JOIN usuarios u ON sm.medico_id = u.id
JOIN Dim_Medicamento m ON sm.medicamento_id = m.medicamento_id
WHERE sm.estado = 'pendiente'
ORDER BY
    CASE sm.urgencia WHEN 'critica' THEN 1 WHEN 'urgente' THEN 2 ELSE 3 END,
    sm.fecha_solicitud;

COMMENT ON VIEW v_solicitudes_medicas_pendientes IS 'Cola de solicitudes mÃ?dicas sin revisar, priorizadas por urgencia.';

CREATE OR REPLACE VIEW v_movimientos_mes_actual AS
SELECT
    ms.tipo,
    m.nombre_generico   AS medicamento,
    m.concentracion,
    SUM(ms.cantidad)    AS total_unidades,
    COUNT(*)            AS num_movimientos,
    MIN(ms.fecha)       AS primer_movimiento,
    MAX(ms.fecha)       AS ultimo_movimiento
FROM movimientos_stock ms
JOIN Dim_Medicamento m ON ms.medicamento_id = m.medicamento_id
WHERE DATE_TRUNC('month', ms.fecha) = DATE_TRUNC('month', NOW())
GROUP BY ms.tipo, m.nombre_generico, m.concentracion
ORDER BY total_unidades DESC;

COMMENT ON VIEW v_movimientos_mes_actual IS 'Resumen de entradas y salidas del mes corriente por medicamento.';

-- =============================================================================
-- FIN ARCHIVO 3 â?? Verificar con:
--   psql -U postgres -d abastiq_db -f abastiq_verificacion.sql
-- Debe mostrar todas las tablas con datos y 0 huÃ?rfanos.
-- =============================================================================
