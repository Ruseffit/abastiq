-- =============================================================================
-- ABASTIQ — MÓDULO TRANSACCIONAL v1.0
-- Sistema BI de Gestión Farmacéutica Hospitalaria — Sector Salud Público Peruano
-- Base de datos: PostgreSQL 14
-- Generado: 2026-11-23
-- Tablas: usuarios, solicitudes_acceso, movimientos_stock, pedidos,
--         detalle_pedidos, solicitudes_medicas, alertas,
--         refresh_tokens, auditoria_sistema
-- Dependencias: Dim_Medicamento (medicamento_id), auditoria_medicamento
-- Nota: ejecutar DESPUÉS de los scripts BI (abastiq_dataset.sql /
--       abastiq_dataset_inicial.sql) para respetar FK a Dim_Medicamento.
-- =============================================================================

BEGIN;

-- =============================================================================
-- 0. TIPOS ENUM
-- =============================================================================

DO $$ BEGIN
    CREATE TYPE rol_usuario       AS ENUM ('admin','farmaceutico','medico','proveedor');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE estado_usuario    AS ENUM ('activo','inactivo');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE estado_solicitud_acceso AS ENUM ('pendiente','aprobado','rechazado');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE tipo_movimiento   AS ENUM ('entrada','salida');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE estado_pedido     AS ENUM ('borrador','enviado','confirmado','en_transito','entregado','cancelado');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE nivel_urgencia    AS ENUM ('normal','urgente','critica');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE estado_solicitud_medica AS ENUM ('pendiente','aprobada','rechazada','entregada');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE tipo_alerta       AS ENUM ('stock_critico','vencimiento','desabastecimiento','pedido_retrasado');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE severidad_alerta  AS ENUM ('media','alta','critica');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE estado_alerta     AS ENUM ('activa','atendida');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE resultado_auditoria AS ENUM ('exito','error');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- =============================================================================
-- 1. USUARIOS
-- Tabla central de identidad del sistema. Referenciada por casi todas las
-- demás tablas como "responsable", "medico_id", "revisado_por", etc.
-- password_hash: BCrypt $2b$ con 12 rondas (gestionado por Spring Boot).
-- =============================================================================

CREATE TABLE IF NOT EXISTS usuarios (
    id              BIGSERIAL       PRIMARY KEY,
    nombre          VARCHAR(120)    NOT NULL,
    correo          VARCHAR(180)    NOT NULL,
    password_hash   VARCHAR(255)    NOT NULL,
    rol             rol_usuario     NOT NULL,
    area            VARCHAR(100),
    estado          estado_usuario  NOT NULL DEFAULT 'activo',
    fecha_creacion  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    ultimo_acceso   TIMESTAMPTZ,
    CONSTRAINT uq_usuarios_correo UNIQUE (correo)
);

COMMENT ON TABLE  usuarios IS 'Usuarios del sistema Abastiq con roles diferenciados (RBAC).';
COMMENT ON COLUMN usuarios.password_hash IS 'Hash BCrypt generado por Spring Security — nunca texto plano.';
COMMENT ON COLUMN usuarios.area IS 'Área o servicio hospitalario asignado (Farmacia, Medicina Interna, etc.).';

-- Índices de búsqueda frecuente
CREATE INDEX IF NOT EXISTS idx_usuarios_correo  ON usuarios (correo);
CREATE INDEX IF NOT EXISTS idx_usuarios_rol     ON usuarios (rol);
CREATE INDEX IF NOT EXISTS idx_usuarios_estado  ON usuarios (estado);


-- =============================================================================
-- 2. SOLICITUDES_ACCESO
-- Registro de peticiones de nuevas cuentas desde el formulario público.
-- revisado_por referencia usuarios(id); puede ser NULL hasta que sea revisada.
-- =============================================================================

CREATE TABLE IF NOT EXISTS solicitudes_acceso (
    id               BIGSERIAL                   PRIMARY KEY,
    nombre           VARCHAR(120)                NOT NULL,
    correo           VARCHAR(180)                NOT NULL,
    rol_solicitado   rol_usuario                 NOT NULL,
    area             VARCHAR(100),
    mensaje          TEXT,
    estado           estado_solicitud_acceso      NOT NULL DEFAULT 'pendiente',
    fecha_solicitud  TIMESTAMPTZ                 NOT NULL DEFAULT NOW(),
    revisado_por     BIGINT                      REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_revision   TIMESTAMPTZ,
    CONSTRAINT chk_sa_revision CHECK (
        (estado = 'pendiente' AND revisado_por IS NULL AND fecha_revision IS NULL)
        OR
        (estado <> 'pendiente' AND revisado_por IS NOT NULL AND fecha_revision IS NOT NULL)
    )
);

COMMENT ON TABLE solicitudes_acceso IS 'Peticiones de acceso desde el portal público; aprobadas por un admin.';

CREATE INDEX IF NOT EXISTS idx_sa_estado          ON solicitudes_acceso (estado);
CREATE INDEX IF NOT EXISTS idx_sa_fecha_solicitud ON solicitudes_acceso (fecha_solicitud DESC);
CREATE INDEX IF NOT EXISTS idx_sa_correo          ON solicitudes_acceso (correo);


-- =============================================================================
-- 3. MOVIMIENTOS_STOCK
-- Registro granular de cada entrada/salida de medicamentos.
-- medicamento_id referencia Dim_Medicamento.medicamento_id (tipo VARCHAR).
-- responsable_id referencia usuarios(id).
-- =============================================================================

CREATE TABLE IF NOT EXISTS movimientos_stock (
    id               BIGSERIAL       PRIMARY KEY,
    medicamento_id   VARCHAR(20)     NOT NULL
                     REFERENCES Dim_Medicamento(medicamento_id) ON DELETE RESTRICT,
    tipo             tipo_movimiento NOT NULL,
    cantidad         INTEGER         NOT NULL CHECK (cantidad > 0),
    stock_resultante INTEGER         NOT NULL CHECK (stock_resultante >= 0),
    lote             VARCHAR(60),
    proveedor        VARCHAR(150),
    area_destino     VARCHAR(100),
    responsable_id   BIGINT          NOT NULL
                     REFERENCES usuarios(id) ON DELETE RESTRICT,
    observaciones    TEXT,
    fecha            TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  movimientos_stock IS 'Trazabilidad completa de movimientos de inventario farmacéutico.';
COMMENT ON COLUMN movimientos_stock.stock_resultante IS 'Stock tras aplicar el movimiento — calculado por la capa de servicio.';
COMMENT ON COLUMN movimientos_stock.lote IS 'Número de lote del fabricante para trazabilidad DIGEMID.';

CREATE INDEX IF NOT EXISTS idx_ms_medicamento_id ON movimientos_stock (medicamento_id);
CREATE INDEX IF NOT EXISTS idx_ms_fecha          ON movimientos_stock (fecha DESC);
CREATE INDEX IF NOT EXISTS idx_ms_tipo           ON movimientos_stock (tipo);
CREATE INDEX IF NOT EXISTS idx_ms_responsable    ON movimientos_stock (responsable_id);
CREATE INDEX IF NOT EXISTS idx_ms_lote           ON movimientos_stock (lote) WHERE lote IS NOT NULL;


-- =============================================================================
-- 4. PEDIDOS
-- Órdenes de compra a proveedores.
-- proveedor_id y responsable_id referencian usuarios(id).
-- total en soles (PEN).
-- =============================================================================

CREATE TABLE IF NOT EXISTS pedidos (
    id                BIGSERIAL     PRIMARY KEY,
    proveedor_id      BIGINT        NOT NULL
                      REFERENCES usuarios(id) ON DELETE RESTRICT,
    estado            estado_pedido NOT NULL DEFAULT 'borrador',
    fecha_pedido      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    fecha_estimada    DATE,
    fecha_entrega     TIMESTAMPTZ,
    responsable_id    BIGINT        NOT NULL
                      REFERENCES usuarios(id) ON DELETE RESTRICT,
    observaciones     TEXT,
    total             NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total >= 0),
    CONSTRAINT chk_pedidos_proveedor_rol CHECK (
        proveedor_id <> responsable_id  -- proveedor y responsable deben ser personas distintas
    ),
    CONSTRAINT chk_pedidos_entrega CHECK (
        fecha_entrega IS NULL OR fecha_entrega >= fecha_pedido
    )
);

COMMENT ON TABLE  pedidos IS 'Órdenes de compra de medicamentos a proveedores externos.';
COMMENT ON COLUMN pedidos.total IS 'Total en soles (PEN) calculado como suma de detalle_pedidos.subtotal.';

CREATE INDEX IF NOT EXISTS idx_pedidos_estado          ON pedidos (estado);
CREATE INDEX IF NOT EXISTS idx_pedidos_proveedor       ON pedidos (proveedor_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_responsable     ON pedidos (responsable_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_fecha_pedido    ON pedidos (fecha_pedido DESC);
CREATE INDEX IF NOT EXISTS idx_pedidos_fecha_estimada  ON pedidos (fecha_estimada) WHERE fecha_estimada IS NOT NULL;


-- =============================================================================
-- 5. DETALLE_PEDIDOS
-- Líneas de cada pedido (medicamento × cantidad × precio).
-- subtotal = cantidad × precio_unitario (calculado por trigger).
-- =============================================================================

CREATE TABLE IF NOT EXISTS detalle_pedidos (
    id               BIGSERIAL       PRIMARY KEY,
    pedido_id        BIGINT          NOT NULL
                     REFERENCES pedidos(id) ON DELETE CASCADE,
    medicamento_id   VARCHAR(20)     NOT NULL
                     REFERENCES Dim_Medicamento(medicamento_id) ON DELETE RESTRICT,
    cantidad         INTEGER         NOT NULL CHECK (cantidad > 0),
    precio_unitario  NUMERIC(10,4)   NOT NULL CHECK (precio_unitario >= 0),
    subtotal         NUMERIC(12,2)   NOT NULL GENERATED ALWAYS AS (cantidad * precio_unitario) STORED,
    CONSTRAINT uq_detalle_pedido_med UNIQUE (pedido_id, medicamento_id)
);

COMMENT ON TABLE  detalle_pedidos IS 'Líneas de detalle de cada pedido de compra.';
COMMENT ON COLUMN detalle_pedidos.subtotal IS 'Columna generada: cantidad × precio_unitario.';

CREATE INDEX IF NOT EXISTS idx_dp_pedido_id      ON detalle_pedidos (pedido_id);
CREATE INDEX IF NOT EXISTS idx_dp_medicamento_id ON detalle_pedidos (medicamento_id);


-- Trigger: recalcula total del pedido padre cuando cambia detalle_pedidos
CREATE OR REPLACE FUNCTION fn_actualizar_total_pedido()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    UPDATE pedidos
    SET total = COALESCE((
        SELECT SUM(subtotal) FROM detalle_pedidos WHERE pedido_id = COALESCE(NEW.pedido_id, OLD.pedido_id)
    ), 0)
    WHERE id = COALESCE(NEW.pedido_id, OLD.pedido_id);
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_total_pedido ON detalle_pedidos;
CREATE TRIGGER trg_total_pedido
AFTER INSERT OR UPDATE OR DELETE ON detalle_pedidos
FOR EACH ROW EXECUTE FUNCTION fn_actualizar_total_pedido();


-- =============================================================================
-- 6. SOLICITUDES_MEDICAS
-- Requerimientos de medicamentos originados por médicos.
-- medico_id y revisado_por referencian usuarios(id).
-- medicamento_id referencia Dim_Medicamento.
-- =============================================================================

CREATE TABLE IF NOT EXISTS solicitudes_medicas (
    id               BIGSERIAL                   PRIMARY KEY,
    medico_id        BIGINT                      NOT NULL
                     REFERENCES usuarios(id) ON DELETE RESTRICT,
    medicamento_id   VARCHAR(20)                 NOT NULL
                     REFERENCES Dim_Medicamento(medicamento_id) ON DELETE RESTRICT,
    cantidad         INTEGER                     NOT NULL CHECK (cantidad > 0),
    urgencia         nivel_urgencia              NOT NULL DEFAULT 'normal',
    diagnostico      VARCHAR(255)                NOT NULL,
    observaciones    TEXT,
    estado           estado_solicitud_medica     NOT NULL DEFAULT 'pendiente',
    revisado_por     BIGINT                      REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_solicitud  TIMESTAMPTZ                 NOT NULL DEFAULT NOW(),
    fecha_revision   TIMESTAMPTZ,
    CONSTRAINT chk_sm_revision CHECK (
        (estado = 'pendiente' AND revisado_por IS NULL AND fecha_revision IS NULL)
        OR
        (estado <> 'pendiente' AND revisado_por IS NOT NULL AND fecha_revision IS NOT NULL)
    )
);

COMMENT ON TABLE solicitudes_medicas IS 'Pedidos de medicamentos generados por médicos para sus pacientes.';

CREATE INDEX IF NOT EXISTS idx_sm_medico_id      ON solicitudes_medicas (medico_id);
CREATE INDEX IF NOT EXISTS idx_sm_medicamento_id ON solicitudes_medicas (medicamento_id);
CREATE INDEX IF NOT EXISTS idx_sm_estado         ON solicitudes_medicas (estado);
CREATE INDEX IF NOT EXISTS idx_sm_urgencia       ON solicitudes_medicas (urgencia);
CREATE INDEX IF NOT EXISTS idx_sm_fecha          ON solicitudes_medicas (fecha_solicitud DESC);


-- =============================================================================
-- 7. ALERTAS
-- Notificaciones automáticas generadas por el sistema BI o por reglas de
-- negocio (stock crítico, vencimientos, desabastecimiento, pedidos retrasados).
-- medicamento_id puede ser NULL para alertas de tipo pedido_retrasado sin
-- medicamento específico. atendido_por referencia usuarios(id).
-- =============================================================================

CREATE TABLE IF NOT EXISTS alertas (
    id               BIGSERIAL        PRIMARY KEY,
    tipo             tipo_alerta      NOT NULL,
    medicamento_id   VARCHAR(20)      REFERENCES Dim_Medicamento(medicamento_id) ON DELETE SET NULL,
    severidad        severidad_alerta NOT NULL,
    descripcion      TEXT             NOT NULL,
    estado           estado_alerta    NOT NULL DEFAULT 'activa',
    atendido_por     BIGINT           REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_generacion TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
    fecha_atencion   TIMESTAMPTZ,
    CONSTRAINT chk_alertas_atencion CHECK (
        (estado = 'activa'   AND atendido_por IS NULL  AND fecha_atencion IS NULL)
        OR
        (estado = 'atendida' AND atendido_por IS NOT NULL AND fecha_atencion IS NOT NULL)
    )
);

COMMENT ON TABLE alertas IS 'Alertas automáticas y manuales del sistema sobre criticidad de stock y vencimientos.';

CREATE INDEX IF NOT EXISTS idx_alertas_estado        ON alertas (estado);
CREATE INDEX IF NOT EXISTS idx_alertas_tipo          ON alertas (tipo);
CREATE INDEX IF NOT EXISTS idx_alertas_severidad     ON alertas (severidad);
CREATE INDEX IF NOT EXISTS idx_alertas_medicamento   ON alertas (medicamento_id) WHERE medicamento_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_alertas_fecha_gen     ON alertas (fecha_generacion DESC);


-- =============================================================================
-- 8. REFRESH_TOKENS
-- Tokens de renovación JWT (Spring Boot Security + JWT).
-- token_hash: SHA-256 del token real — nunca el token en claro.
-- =============================================================================

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id             BIGSERIAL    PRIMARY KEY,
    usuario_id     BIGINT       NOT NULL
                   REFERENCES usuarios(id) ON DELETE CASCADE,
    token_hash     VARCHAR(64)  NOT NULL,
    expires_at     TIMESTAMPTZ  NOT NULL,
    revocado       BOOLEAN      NOT NULL DEFAULT FALSE,
    fecha_creacion TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_refresh_token UNIQUE (token_hash)
);

COMMENT ON TABLE  refresh_tokens IS 'Tokens de renovación JWT almacenados como hash SHA-256.';
COMMENT ON COLUMN refresh_tokens.token_hash IS 'SHA-256 hex del JWT refresh token; nunca el valor real.';

CREATE INDEX IF NOT EXISTS idx_rt_usuario_id ON refresh_tokens (usuario_id);
CREATE INDEX IF NOT EXISTS idx_rt_expires_at ON refresh_tokens (expires_at) WHERE revocado = FALSE;
-- Índice de expiración para limpieza automática (cron Spring)
CREATE INDEX IF NOT EXISTS idx_rt_revocado   ON refresh_tokens (revocado, expires_at);


-- =============================================================================
-- 9. AUDITORIA_SISTEMA
-- Log de acciones de usuarios (login, CRUD de medicamentos, aprobaciones, etc.)
-- Append-only: sin UPDATE ni DELETE permitidos por política (ver trigger).
-- =============================================================================

CREATE TABLE IF NOT EXISTS auditoria_sistema (
    id          BIGSERIAL           PRIMARY KEY,
    usuario_id  BIGINT              REFERENCES usuarios(id) ON DELETE SET NULL,
    accion      VARCHAR(80)         NOT NULL,
    modulo      VARCHAR(60)         NOT NULL,
    ip          INET,
    resultado   resultado_auditoria NOT NULL,
    detalle     JSONB,
    fecha       TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  auditoria_sistema IS 'Bitácora inmutable de todas las acciones de usuarios en el sistema.';
COMMENT ON COLUMN auditoria_sistema.detalle IS 'Payload JSON con contexto extra (endpoint, payload parcial, error message).';
COMMENT ON COLUMN auditoria_sistema.ip IS 'Dirección IP del cliente; soporta IPv4 e IPv6.';

CREATE INDEX IF NOT EXISTS idx_audit_usuario_id ON auditoria_sistema (usuario_id);
CREATE INDEX IF NOT EXISTS idx_audit_modulo     ON auditoria_sistema (modulo);
CREATE INDEX IF NOT EXISTS idx_audit_accion     ON auditoria_sistema (accion);
CREATE INDEX IF NOT EXISTS idx_audit_fecha      ON auditoria_sistema (fecha DESC);
CREATE INDEX IF NOT EXISTS idx_audit_resultado  ON auditoria_sistema (resultado);
-- Índice GIN para búsquedas dentro del payload JSON
CREATE INDEX IF NOT EXISTS idx_audit_detalle_gin ON auditoria_sistema USING GIN (detalle);

-- Trigger: impide UPDATE y DELETE sobre auditoria_sistema (append-only)
CREATE OR REPLACE FUNCTION fn_auditoria_immutable()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'auditoria_sistema es append-only: UPDATE/DELETE no permitidos (tabla: %, operación: %)',
        TG_TABLE_NAME, TG_OP;
END;
$$;

DROP TRIGGER IF EXISTS trg_auditoria_immutable ON auditoria_sistema;
CREATE TRIGGER trg_auditoria_immutable
BEFORE UPDATE OR DELETE ON auditoria_sistema
FOR EACH ROW EXECUTE FUNCTION fn_auditoria_immutable();


-- =============================================================================
-- TRIGGER DE AUDITORÍA AUTOMÁTICA
-- Registra en auditoria_sistema cualquier cambio en tablas críticas.
-- Los módulos se detectan por nombre de tabla.
-- =============================================================================

CREATE OR REPLACE FUNCTION fn_audit_cambio_tabla()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
    v_accion  TEXT;
    v_detalle JSONB;
BEGIN
    v_accion := TG_OP;  -- INSERT / UPDATE / DELETE

    IF TG_OP = 'DELETE' THEN
        v_detalle := jsonb_build_object('old', row_to_json(OLD));
    ELSIF TG_OP = 'INSERT' THEN
        v_detalle := jsonb_build_object('new', row_to_json(NEW));
    ELSE
        v_detalle := jsonb_build_object('old', row_to_json(OLD), 'new', row_to_json(NEW));
    END IF;

    INSERT INTO auditoria_sistema (usuario_id, accion, modulo, ip, resultado, detalle, fecha)
    VALUES (
        NULL,           -- usuario resuelto por la capa de aplicación vía session variable
        v_accion,
        TG_TABLE_NAME,
        NULL,           -- IP proviene del request HTTP, no disponible en PL/pgSQL
        'exito',
        v_detalle,
        NOW()
    );

    RETURN COALESCE(NEW, OLD);
END;
$$;

-- Adjuntar trigger de auditoría a tablas críticas
DROP TRIGGER IF EXISTS trg_audit_movimientos_stock ON movimientos_stock;
CREATE TRIGGER trg_audit_movimientos_stock
AFTER INSERT OR UPDATE OR DELETE ON movimientos_stock
FOR EACH ROW EXECUTE FUNCTION fn_audit_cambio_tabla();

DROP TRIGGER IF EXISTS trg_audit_pedidos ON pedidos;
CREATE TRIGGER trg_audit_pedidos
AFTER INSERT OR UPDATE OR DELETE ON pedidos
FOR EACH ROW EXECUTE FUNCTION fn_audit_cambio_tabla();

DROP TRIGGER IF EXISTS trg_audit_solicitudes_medicas ON solicitudes_medicas;
CREATE TRIGGER trg_audit_solicitudes_medicas
AFTER INSERT OR UPDATE OR DELETE ON solicitudes_medicas
FOR EACH ROW EXECUTE FUNCTION fn_audit_cambio_tabla();

DROP TRIGGER IF EXISTS trg_audit_alertas ON alertas;
CREATE TRIGGER trg_audit_alertas
AFTER INSERT OR UPDATE OR DELETE ON alertas
FOR EACH ROW EXECUTE FUNCTION fn_audit_cambio_tabla();

DROP TRIGGER IF EXISTS trg_audit_usuarios ON usuarios;
CREATE TRIGGER trg_audit_usuarios
AFTER INSERT OR UPDATE OR DELETE ON usuarios
FOR EACH ROW EXECUTE FUNCTION fn_audit_cambio_tabla();


-- =============================================================================
-- DATOS DE PRUEBA
-- Orden de inserción respeta dependencias de FK.
-- Todos los datos son simulados y coherentes con el contexto MINSA/Perú.
-- password_hash: BCrypt de "Abastiq2026!" (12 rondas) — solo para pruebas.
-- =============================================================================

-- -----------------------------------------------------------------------
-- 1. USUARIOS (8 registros)
-- -----------------------------------------------------------------------
INSERT INTO usuarios (id, nombre, correo, password_hash, rol, area, estado, fecha_creacion, ultimo_acceso)
VALUES
-- Admin del sistema
(1, 'Carlos Mendoza Quispe',
    'cmendoza@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'admin', 'Sistemas e Informática', 'activo',
    '2026-01-15 08:00:00-05', '2026-11-22 09:14:33-05'),

-- Farmacéuticos
(2, 'Luisa Paredes Villanueva',
    'lparedes@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'farmaceutico', 'Farmacia Central', 'activo',
    '2026-02-01 09:00:00-05', '2026-11-22 10:05:12-05'),

(3, 'Roberto Huanca Flores',
    'rhuanca@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'farmaceutico', 'Almacén Especializado', 'activo',
    '2026-02-15 09:00:00-05', '2026-11-21 16:45:00-05'),

-- Médicos
(4, 'Ana Sofía Ramírez Torres',
    'aramirez@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'medico', 'Medicina Interna', 'activo',
    '2026-03-01 08:30:00-05', '2026-11-22 08:50:00-05'),

(5, 'Jorge Luis Ccopa Mamani',
    'jccopa@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'medico', 'Pediatría', 'activo',
    '2026-03-10 08:30:00-05', '2026-11-20 14:22:00-05'),

(6, 'María Elena Suárez Llanos',
    'msuarez@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'medico', 'Ginecología', 'activo',
    '2026-04-01 09:00:00-05', NULL),

-- Proveedor
(7, 'Distribuidora Farma Andina SAC',
    'pedidos@farmaandina.com.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'proveedor', NULL, 'activo',
    '2026-04-10 10:00:00-05', '2026-11-18 11:30:00-05'),

-- Usuario inactivo (baja temporal)
(8, 'Pedro Neyra Salcedo',
    'pneyra@abastiq.minsa.gob.pe',
    '$2b$12$KIxA4v7xXwU3VqGzP2LtgO9bRkYmFhJnEsDcWuZpTqNrLvOaBx6ey',
    'farmaceutico', 'Farmacia Satélite Piso 2', 'inactivo',
    '2026-05-01 09:00:00-05', '2026-10-30 17:00:00-05')
;

-- Reiniciar secuencia para evitar conflictos al insertar más registros
SELECT setval('usuarios_id_seq', (SELECT MAX(id) FROM usuarios));


-- -----------------------------------------------------------------------
-- 2. SOLICITUDES_ACCESO (5 registros)
-- -----------------------------------------------------------------------
INSERT INTO solicitudes_acceso (id, nombre, correo, rol_solicitado, area, mensaje, estado, fecha_solicitud, revisado_por, fecha_revision)
VALUES
(1, 'Carmen Rosa Delgado',
    'cdelgado@hndm.minsa.gob.pe',
    'farmaceutico', 'Farmacia de Emergencias',
    'Solicito acceso para registrar salidas de medicamentos en turno noche.',
    'aprobado', '2026-10-15 09:00:00-05', 1, '2026-10-16 10:30:00-05'),

(2, 'Miguel Ángel Soto',
    'msoto@hndm.minsa.gob.pe',
    'medico', 'Cirugía General',
    'Necesito gestionar solicitudes de medicamentos para mis pacientes post-operatorios.',
    'aprobado', '2026-10-20 11:00:00-05', 1, '2026-10-21 08:45:00-05'),

(3, 'Inversiones MedGroup Perú',
    'contacto@medgroupperu.com',
    'proveedor', NULL,
    'Empresa distribuidora de medicamentos DIGEMID-registrada, deseamos ser proveedores.',
    'pendiente', '2026-11-10 14:00:00-05', NULL, NULL),

(4, 'Silvia Natividad Ramos',
    'sramos@cs.comas.minsa.gob.pe',
    'farmaceutico', 'Farmacia C.S. Comas',
    'Acceso para el Centro de Salud de Comas recién incorporado al sistema.',
    'pendiente', '2026-11-18 10:00:00-05', NULL, NULL),

(5, 'Gustavo Alarcón Pizarro',
    'galarcon@test.com',
    'admin', 'Externo',
    'Solicito acceso admin para auditorías.',
    'rechazado', '2026-11-01 08:00:00-05', 1, '2026-11-01 09:15:00-05')
;

SELECT setval('solicitudes_acceso_id_seq', (SELECT MAX(id) FROM solicitudes_acceso));


-- -----------------------------------------------------------------------
-- 3. MOVIMIENTOS_STOCK (8 registros)
-- medicamento_id referencia Dim_Medicamento.medicamento_id (DIG-001..DIG-050)
-- -----------------------------------------------------------------------
INSERT INTO movimientos_stock (id, medicamento_id, tipo, cantidad, stock_resultante, lote, proveedor, area_destino, responsable_id, observaciones, fecha)
VALUES
-- Entradas de reabastecimiento
(1, 'DIG-001', 'entrada', 500, 902,
    'LOTE-2026-A001', 'Distribuidora Farma Andina SAC', 'Farmacia Central',
    2, 'Recepción pedido PED-2026-001. Verificado por QA.', '2026-10-05 09:30:00-05'),

(2, 'DIG-004', 'entrada', 120, 320,
    'LOTE-INS-2026-B04', 'Eli Lilly Perú', 'Almacén Cadena de Frío',
    3, 'Insulina NPH recibida con temperatura controlada (2-8°C). Cadena de frío OK.', '2026-10-08 08:00:00-05'),

(3, 'DIG-045', 'entrada', 200, 350,
    'LOTE-CEF-2026-C45', 'Distribuidora Farma Andina SAC', 'Farmacia Central',
    2, 'Ceftriaxona 1g inyectable. Control microbiológico aprobado.', '2026-10-12 10:00:00-05'),

-- Salidas por dispensación a servicios
(4, 'DIG-001', 'salida', 80, 822,
    'LOTE-2026-A001', NULL, 'Medicina Interna',
    2, 'Dispensación semanal programada para Medicina Interna.', '2026-10-15 11:00:00-05'),

(5, 'DIG-004', 'salida', 15, 305,
    'LOTE-INS-2026-B04', NULL, 'Endocrinología',
    3, 'Insulina para pacientes diabéticos hospitalizados. Recibe: Enf. Pérez.', '2026-10-18 07:30:00-05'),

(6, 'DIG-003', 'salida', 50, 180,
    'LOTE-ENA-2025-Z03', NULL, 'Cardiología',
    2, 'Enalapril 10mg para pacientes hipertensos crónicos.', '2026-10-20 09:00:00-05'),

-- Entrada de devolución por medicamento no utilizado
(7, 'DIG-002', 'entrada', 20, 140,
    'LOTE-MET-2026-D02', NULL, 'Farmacia Central',
    3, 'Devolución de Metformina de Medicina Interna — paciente dado de alta.', '2026-11-03 14:00:00-05'),

-- Salida por urgencia crítica
(8, 'DIG-045', 'salida', 10, 340,
    'LOTE-CEF-2026-C45', NULL, 'UCI Neonatal',
    2, 'Entrega urgente por sepsis neonatal — solicitud SM-004.', '2026-11-10 03:15:00-05')
;

SELECT setval('movimientos_stock_id_seq', (SELECT MAX(id) FROM movimientos_stock));


-- -----------------------------------------------------------------------
-- 4. PEDIDOS (5 registros)
-- proveedor_id = 7 (Farma Andina SAC), responsable_id = 2 ó 3 (farmacéuticos)
-- -----------------------------------------------------------------------
INSERT INTO pedidos (id, proveedor_id, estado, fecha_pedido, fecha_estimada, fecha_entrega, responsable_id, observaciones, total)
VALUES
(1, 7, 'entregado',
    '2026-09-28 10:00:00-05', '2026-10-05', '2026-10-05 09:00:00-05',
    2, 'Pedido trimestral Q4-2026. Reabastecimiento antibióticos y antidiabéticos.',
    3850.00),

(2, 7, 'en_transito',
    '2026-11-01 09:00:00-05', '2026-11-25', NULL,
    2, 'Pedido urgente — insulinas y medicamentos cadena de frío.',
    8640.00),

(3, 7, 'confirmado',
    '2026-11-10 11:00:00-05', '2026-12-01', NULL,
    3, 'Reabastecimiento general para diciembre. OC aprobada por jefatura.',
    12450.00),

(4, 7, 'borrador',
    '2026-11-20 15:00:00-05', '2026-12-15', NULL,
    2, 'Pedido exploratorio para primer trimestre 2027 — pendiente aprobación.',
    0.00),

(5, 7, 'cancelado',
    '2026-10-01 08:00:00-05', '2026-10-20', NULL,
    3, 'Cancelado por cambio de proveedor — incumplimiento de especificaciones DIGEMID.',
    0.00)
;

SELECT setval('pedidos_id_seq', (SELECT MAX(id) FROM pedidos));


-- -----------------------------------------------------------------------
-- 5. DETALLE_PEDIDOS (10 registros)
-- Los subtotales se calculan automáticamente (columna GENERATED).
-- -----------------------------------------------------------------------
INSERT INTO detalle_pedidos (id, pedido_id, medicamento_id, cantidad, precio_unitario)
VALUES
-- Pedido 1 (entregado)
(1,  1, 'DIG-001', 1000,  0.45),   -- Amoxicilina 500mg
(2,  1, 'DIG-002',  800,  0.38),   -- Metformina 850mg
(3,  1, 'DIG-003',  600,  0.52),   -- Enalapril 10mg
(4,  1, 'DIG-047', 1500,  0.55),   -- Cotrimoxazol forte

-- Pedido 2 (en_transito)
(5,  2, 'DIG-004',  200, 28.50),   -- Insulina NPH (cadena fría)
(6,  2, 'DIG-044',  100,  3.50),   -- Oxitocina (cadena fría)

-- Pedido 3 (confirmado)
(7,  3, 'DIG-045',  500,  6.80),   -- Ceftriaxona 1g
(8,  3, 'DIG-035',  800,  0.90),   -- Aciclovir 200mg
(9,  3, 'DIG-012', 1200,  0.30),   -- Paracetamol 500mg (precio referencial aprox.)
(10, 3, 'DIG-022',  600,  1.10)    -- Ibuprofeno 400mg (precio referencial aprox.)
;

SELECT setval('detalle_pedidos_id_seq', (SELECT MAX(id) FROM detalle_pedidos));


-- -----------------------------------------------------------------------
-- 6. SOLICITUDES_MEDICAS (7 registros)
-- medico_id: 4 (Ramírez/Med. Interna), 5 (Ccopa/Pediatría), 6 (Suárez/Ginecología)
-- -----------------------------------------------------------------------
INSERT INTO solicitudes_medicas (id, medico_id, medicamento_id, cantidad, urgencia, diagnostico, observaciones, estado, revisado_por, fecha_solicitud, fecha_revision)
VALUES
(1, 4, 'DIG-003', 30, 'normal',
    'Hipertensión arterial esencial — CIE-10: I10',
    'Paciente crónico en control. Receta mensual.',
    'entregada', 2, '2026-11-01 09:00:00-05', '2026-11-01 11:00:00-05'),

(2, 4, 'DIG-002', 60, 'normal',
    'Diabetes mellitus tipo 2 — CIE-10: E11',
    'Paciente con HbA1c 8.5%. Mantener tratamiento.',
    'entregada', 2, '2026-11-03 10:30:00-05', '2026-11-03 14:00:00-05'),

(3, 5, 'DIG-001', 20, 'urgente',
    'Neumonía adquirida en comunidad — CIE-10: J18.9',
    'Paciente pediátrico 4 años, 18 kg. Dosis ajustada por peso.',
    'aprobada', 2, '2026-11-08 07:45:00-05', '2026-11-08 08:30:00-05'),

(4, 4, 'DIG-045', 10, 'critica',
    'Sepsis neonatal — CIE-10: P36.9',
    'Paciente neonato en UCI. Requiere Ceftriaxona IV inmediata.',
    'entregada', 2, '2026-11-10 03:00:00-05', '2026-11-10 03:10:00-05'),

(5, 6, 'DIG-044', 5, 'urgente',
    'Hemorragia post-parto — CIE-10: O72',
    'Paciente puérpera con atonia uterina. Requiere Oxitocina IV.',
    'entregada', 3, '2026-11-12 22:30:00-05', '2026-11-12 22:45:00-05'),

(6, 5, 'DIG-025', 15, 'normal',
    'Anemia ferropénica — CIE-10: D50',
    'Niño 2 años con Hb 9.2 g/dL. Tratamiento por 3 meses.',
    'pendiente', NULL, '2026-11-20 10:00:00-05', NULL),

(7, 4, 'DIG-034', 10, 'urgente',
    'Episodio psicótico agudo — CIE-10: F23',
    'Paciente adulto. Requiere antipsicótico controlado. Uso supervisado.',
    'pendiente', NULL, '2026-11-22 14:00:00-05', NULL)
;

SELECT setval('solicitudes_medicas_id_seq', (SELECT MAX(id) FROM solicitudes_medicas));


-- -----------------------------------------------------------------------
-- 7. ALERTAS (8 registros)
-- -----------------------------------------------------------------------
INSERT INTO alertas (id, tipo, medicamento_id, severidad, descripcion, estado, atendido_por, fecha_generacion, fecha_atencion)
VALUES
(1, 'stock_critico', 'DIG-004', 'critica',
    'Insulina NPH — stock disponible (305 viales) por debajo del mínimo establecido (350). Riesgo de desabastecimiento en 7 días.',
    'activa', NULL, '2026-11-18 06:00:00-05', NULL),

(2, 'vencimiento', 'DIG-002', 'alta',
    'Metformina 850mg — lote LOTE-MET-2025-X02 vence el 2026-12-19. Quedan 27 días.',
    'activa', NULL, '2026-11-22 06:00:00-05', NULL),

(3, 'vencimiento', 'DIG-039', 'alta',
    'Nifedipino 10mg — lote LOTE-NIF-2024-Y39 vence el 2026-06-14. VENCIDO — retirar de circulación.',
    'atendida', 3, '2026-06-10 06:00:00-05', '2026-06-10 10:30:00-05'),

(4, 'desabastecimiento', 'DIG-003', 'alta',
    'Enalapril 10mg — cobertura de stock insuficiente para demanda proyectada del mes (< 15 días cobertura).',
    'activa', NULL, '2026-11-20 06:00:00-05', NULL),

(5, 'stock_critico', 'DIG-034', 'critica',
    'Clorpromazina 100mg (psicotrópico) — stock en mínimos críticos. Requiere reposición urgente con trámite DIGEMID.',
    'activa', NULL, '2026-11-21 06:00:00-05', NULL),

(6, 'pedido_retrasado', NULL, 'media',
    'Pedido PED-2026-002 en tránsito desde 2026-11-01. Han transcurrido 21 días; fecha estimada 2026-11-25. Monitorear.',
    'activa', NULL, '2026-11-22 06:00:00-05', NULL),

(7, 'stock_critico', 'DIG-044', 'critica',
    'Oxitocina (Cadena Frío) — stock crítico post-emergencia obstetricia. Coordinar reabastecimiento inmediato.',
    'atendida', 2, '2026-11-13 06:00:00-05', '2026-11-13 08:00:00-05'),

(8, 'vencimiento', 'DIG-046', 'media',
    'Albendazol 400mg — lote LOTE-ALB-2024-V46 vence el 2026-10-09. VENCIDO — pendiente destrucción documentada.',
    'atendida', 3, '2026-10-05 06:00:00-05', '2026-10-07 11:00:00-05')
;

SELECT setval('alertas_id_seq', (SELECT MAX(id) FROM alertas));


-- -----------------------------------------------------------------------
-- 8. REFRESH_TOKENS (5 registros)
-- token_hash: SHA-256 de tokens de prueba (cadenas ficticias).
-- -----------------------------------------------------------------------
INSERT INTO refresh_tokens (id, usuario_id, token_hash, expires_at, revocado, fecha_creacion)
VALUES
(1, 1,
    'a3f1c2d4e5b6a7f8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
    '2026-12-22 09:14:33-05', FALSE, '2026-11-22 09:14:33-05'),

(2, 2,
    'b4e2d3f5g6c7b8e9d0f1g2b3c4d5e6f7g8c9d0e1f2b3c4d5e6f7a8b9c0d1e2f3',
    '2026-12-22 10:05:12-05', FALSE, '2026-11-22 10:05:12-05'),

(3, 3,
    'c5f3e4g6h7d8c9f0e1g2h3c4d5e6f7g8h9d0e1f2g3h4c5d6e7f8g9a0b1c2d3e4',
    '2026-12-21 16:45:00-05', FALSE, '2026-11-21 16:45:00-05'),

(4, 4,
    'd6g4f5h7i8e9d0g1f2h3i4d5e6f7g8h9i0e1f2g3h4i5d6e7f8g9h0a1b2c3d4e5',
    '2026-12-22 08:50:00-05', FALSE, '2026-11-22 08:50:00-05'),

-- Token revocado (logout explícito del usuario 5)
(5, 5,
    'e7h5g6i8j9f0e1h2g3i4j5e6f7g8h9i0j1f2g3h4i5j6e7f8g9h0i1a2b3c4d5e6',
    '2026-11-25 14:22:00-05', TRUE, '2026-11-20 14:22:00-05')
;

SELECT setval('refresh_tokens_id_seq', (SELECT MAX(id) FROM refresh_tokens));


-- -----------------------------------------------------------------------
-- 9. AUDITORIA_SISTEMA (10 registros)
-- Incluye logins, aprobaciones, dispensaciones y un intento fallido.
-- -----------------------------------------------------------------------
INSERT INTO auditoria_sistema (id, usuario_id, accion, modulo, ip, resultado, detalle, fecha)
VALUES
(1, 1, 'LOGIN', 'autenticacion',
    '192.168.1.10', 'exito',
    '{"user_agent":"Mozilla/5.0 Chrome/130","metodo":"credenciales"}',
    '2026-11-22 09:14:00-05'),

(2, 2, 'LOGIN', 'autenticacion',
    '192.168.1.25', 'exito',
    '{"user_agent":"Mozilla/5.0 Chrome/130","metodo":"credenciales"}',
    '2026-11-22 10:04:50-05'),

(3, 2, 'APROBAR_SOLICITUD_ACCESO', 'solicitudes_acceso',
    '192.168.1.25', 'exito',
    '{"solicitud_id":1,"accion":"aprobado","correo_solicitante":"cdelgado@hndm.minsa.gob.pe"}',
    '2026-10-16 10:30:00-05'),

(4, 2, 'REGISTRAR_ENTRADA_STOCK', 'movimientos_stock',
    '192.168.1.25', 'exito',
    '{"movimiento_id":1,"medicamento":"DIG-001","cantidad":500,"lote":"LOTE-2026-A001"}',
    '2026-10-05 09:31:00-05'),

(5, 3, 'REGISTRAR_ENTRADA_STOCK', 'movimientos_stock',
    '192.168.1.30', 'exito',
    '{"movimiento_id":2,"medicamento":"DIG-004","cantidad":120,"cadena_frio":true}',
    '2026-10-08 08:01:00-05'),

(6, 2, 'APROBAR_SOLICITUD_MEDICA', 'solicitudes_medicas',
    '192.168.1.25', 'exito',
    '{"solicitud_id":4,"medicamento":"DIG-045","urgencia":"critica","medico_id":4}',
    '2026-11-10 03:10:00-05'),

(7, 2, 'ATENDER_ALERTA', 'alertas',
    '192.168.1.25', 'exito',
    '{"alerta_id":7,"tipo":"stock_critico","medicamento":"DIG-044","accion":"reabastecimiento_coordinado"}',
    '2026-11-13 08:00:00-05'),

(8, NULL, 'LOGIN', 'autenticacion',
    '181.65.44.112', 'error',
    '{"correo":"intruso@externo.com","motivo":"credenciales_invalidas","intentos":3}',
    '2026-11-19 03:22:00-05'),

(9, 1, 'CREAR_PEDIDO', 'pedidos',
    '192.168.1.10', 'exito',
    '{"pedido_id":3,"proveedor_id":7,"total_estimado":12450.00,"medicamentos":4}',
    '2026-11-10 11:01:00-05'),

(10, 3, 'ATENDER_ALERTA', 'alertas',
    '192.168.1.30', 'exito',
    '{"alerta_id":8,"tipo":"vencimiento","medicamento":"DIG-046","accion":"retiro_y_destruccion_programada"}',
    '2026-10-07 11:00:00-05')
;

SELECT setval('auditoria_sistema_id_seq', (SELECT MAX(id) FROM auditoria_sistema));


-- =============================================================================
-- VISTAS DE UTILIDAD
-- Facilitan consultas frecuentes desde el backend Spring Boot y dashboards BI.
-- =============================================================================

-- Vista: alertas activas con nombre de medicamento
CREATE OR REPLACE VIEW v_alertas_activas AS
SELECT
    a.id,
    a.tipo,
    a.severidad,
    a.descripcion,
    a.fecha_generacion,
    m.nombre_generico          AS medicamento,
    m.concentracion,
    m.grupo_terapeutico        AS grupo
FROM alertas a
LEFT JOIN Dim_Medicamento m ON a.medicamento_id = m.medicamento_id
WHERE a.estado = 'activa'
ORDER BY
    CASE a.severidad WHEN 'critica' THEN 1 WHEN 'alta' THEN 2 ELSE 3 END,
    a.fecha_generacion DESC;

COMMENT ON VIEW v_alertas_activas IS 'Alertas vigentes ordenadas por severidad descendente — uso en dashboard principal.';

-- Vista: solicitudes médicas pendientes con detalle
CREATE OR REPLACE VIEW v_solicitudes_medicas_pendientes AS
SELECT
    sm.id,
    sm.urgencia,
    sm.diagnostico,
    sm.cantidad,
    sm.fecha_solicitud,
    u.nombre                   AS medico,
    u.area                     AS area_medico,
    m.nombre_generico          AS medicamento,
    m.concentracion,
    m.es_controlado
FROM solicitudes_medicas sm
JOIN usuarios u ON sm.medico_id = u.id
JOIN Dim_Medicamento m ON sm.medicamento_id = m.medicamento_id
WHERE sm.estado = 'pendiente'
ORDER BY
    CASE sm.urgencia WHEN 'critica' THEN 1 WHEN 'urgente' THEN 2 ELSE 3 END,
    sm.fecha_solicitud;

COMMENT ON VIEW v_solicitudes_medicas_pendientes IS 'Cola de solicitudes médicas sin revisar, priorizadas por urgencia.';

-- Vista: resumen de movimientos del mes en curso
CREATE OR REPLACE VIEW v_movimientos_mes_actual AS
SELECT
    ms.tipo,
    m.nombre_generico          AS medicamento,
    m.concentracion,
    SUM(ms.cantidad)           AS total_unidades,
    COUNT(*)                   AS num_movimientos,
    MIN(ms.fecha)              AS primer_movimiento,
    MAX(ms.fecha)              AS ultimo_movimiento
FROM movimientos_stock ms
JOIN Dim_Medicamento m ON ms.medicamento_id = m.medicamento_id
WHERE DATE_TRUNC('month', ms.fecha) = DATE_TRUNC('month', NOW())
GROUP BY ms.tipo, m.nombre_generico, m.concentracion
ORDER BY total_unidades DESC;

COMMENT ON VIEW v_movimientos_mes_actual IS 'Resumen de entradas y salidas del mes corriente por medicamento.';


-- =============================================================================
-- COMMIT FINAL
-- =============================================================================

COMMIT;

-- =============================================================================
-- POST-INSTALACIÓN — verificación rápida
-- Ejecutar manualmente para validar la instalación:
-- =============================================================================
/*
SELECT 'usuarios'            AS tabla, COUNT(*) AS registros FROM usuarios
UNION ALL
SELECT 'solicitudes_acceso',          COUNT(*) FROM solicitudes_acceso
UNION ALL
SELECT 'movimientos_stock',           COUNT(*) FROM movimientos_stock
UNION ALL
SELECT 'pedidos',                     COUNT(*) FROM pedidos
UNION ALL
SELECT 'detalle_pedidos',             COUNT(*) FROM detalle_pedidos
UNION ALL
SELECT 'solicitudes_medicas',         COUNT(*) FROM solicitudes_medicas
UNION ALL
SELECT 'alertas',                     COUNT(*) FROM alertas
UNION ALL
SELECT 'refresh_tokens',              COUNT(*) FROM refresh_tokens
UNION ALL
SELECT 'auditoria_sistema',           COUNT(*) FROM auditoria_sistema
ORDER BY tabla;

-- Verificar vistas
SELECT * FROM v_alertas_activas;
SELECT * FROM v_solicitudes_medicas_pendientes;
SELECT * FROM v_movimientos_mes_actual;
*/
