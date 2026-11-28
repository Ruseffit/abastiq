-- =============================================================================
-- ABASTIQ — ARCHIVO 1 DE 3: DDL COMPLETO
-- Crea la base de datos, usuario, y TODAS las tablas (BI + transaccional)
-- ⚠ Ejecutar PRIMERO como superusuario:
--   psql -U postgres -f abastiq_1_ddl.sql
-- =============================================================================

-- -----------------------------------------------------------------------------
-- SECCIÓN 0: BASE DE DATOS Y USUARIO
-- -----------------------------------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'abastiq_user') THEN
        CREATE ROLE abastiq_user WITH LOGIN PASSWORD 'AbastiqDB2026!';
        RAISE NOTICE '✓ Usuario abastiq_user creado.';
    ELSE
        RAISE NOTICE '→ Usuario abastiq_user ya existe.';
    END IF;
END $$;

SELECT 'CREATE DATABASE abastiq_db OWNER abastiq_user ENCODING ''UTF8'' LC_COLLATE ''es_PE.UTF-8'' LC_CTYPE ''es_PE.UTF-8'' TEMPLATE template0'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'abastiq_db')
\gexec

\connect abastiq_db

GRANT ALL PRIVILEGES ON DATABASE abastiq_db TO abastiq_user;
GRANT ALL PRIVILEGES ON SCHEMA public TO abastiq_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO abastiq_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO abastiq_user;

-- -----------------------------------------------------------------------------
-- SECCIÓN 1: TABLAS BI (esquema estrella)
-- -----------------------------------------------------------------------------
BEGIN;

CREATE TABLE IF NOT EXISTS Dim_Ubicacion (
    ubicacion_sk        SERIAL         PRIMARY KEY,
    ubigeo              VARCHAR(10)    NOT NULL UNIQUE,
    departamento        VARCHAR(80)    NOT NULL,
    codigo_departamento VARCHAR(4)     NOT NULL,
    provincia           VARCHAR(80)    NOT NULL,
    codigo_provincia    VARCHAR(6)     NOT NULL,
    distrito            VARCHAR(80)    NOT NULL,
    codigo_distrito     VARCHAR(2)     NOT NULL,
    region_natural      VARCHAR(20)    NOT NULL CHECK (region_natural IN ('COSTA','SIERRA','SELVA')),
    zona                VARCHAR(30),
    latitud             NUMERIC(10,7),
    longitud            NUMERIC(10,7),
    altitud_msnm        INTEGER,
    diresa_geresa       VARCHAR(100),
    estado              VARCHAR(10)    NOT NULL DEFAULT 'ACTIVO'
);

CREATE TABLE IF NOT EXISTS Dim_Tiempo (
    tiempo_sk           INTEGER        PRIMARY KEY,
    fecha_completa      DATE           NOT NULL UNIQUE,
    anio                SMALLINT       NOT NULL,
    trimestre           SMALLINT       NOT NULL CHECK (trimestre BETWEEN 1 AND 4),
    mes                 SMALLINT       NOT NULL CHECK (mes BETWEEN 1 AND 12),
    nombre_mes          VARCHAR(20)    NOT NULL,
    semana_anio         SMALLINT       NOT NULL,
    dia_mes             SMALLINT       NOT NULL,
    dia_semana          SMALLINT       NOT NULL CHECK (dia_semana BETWEEN 1 AND 7),
    nombre_dia          VARCHAR(20)    NOT NULL,
    es_fin_semana       BOOLEAN        NOT NULL DEFAULT FALSE,
    es_feriado_nacional BOOLEAN        NOT NULL DEFAULT FALSE,
    anio_mes            VARCHAR(10),
    anio_trimestre      VARCHAR(10),
    semestre            SMALLINT       CHECK (semestre IN (1, 2))
);

-- Tabla canónica de medicamentos — incluye todos los campos de todos los scripts
CREATE TABLE IF NOT EXISTS Dim_Medicamento (
    medicamento_sk          SERIAL         PRIMARY KEY,
    medicamento_id          VARCHAR(20)    NOT NULL UNIQUE,
    nombre_generico         VARCHAR(200)   NOT NULL,
    nombre_comercial        VARCHAR(200),
    nombre_comercial_ref    VARCHAR(200),
    concentracion           VARCHAR(80),
    forma_farmaceutica      VARCHAR(80),
    via_administracion      VARCHAR(80),
    grupo_terapeutico       VARCHAR(100),
    grupo_terapeutico_atc   VARCHAR(100),
    subgrupo_terapeutico    VARCHAR(120),
    subgrupo_atc_n2         VARCHAR(100),
    codigo_atc              VARCHAR(10),
    laboratorio             VARCHAR(150),
    precio_unitario         NUMERIC(12,4),
    requiere_cadena_frio    BOOLEAN        NOT NULL DEFAULT FALSE,
    es_controlado           BOOLEAN        NOT NULL DEFAULT FALSE,
    estado                  VARCHAR(10)    NOT NULL DEFAULT 'ACTIVO',
    codigo_sismed           VARCHAR(20),
    unidad_concentracion    VARCHAR(20),
    presentacion            VARCHAR(100),
    grupo_pnume             VARCHAR(80),
    nivel_atencion_minimo   VARCHAR(10),
    pais_origen             VARCHAR(80),
    unidad_medida           VARCHAR(60),
    fecha_registro          DATE,
    fecha_vencimiento       DATE,
    stock_actual            INTEGER,
    stock_minimo            INTEGER,
    stock_maximo            INTEGER,
    registro                VARCHAR(20),
    lote                    VARCHAR(60),
    ubicacion               VARCHAR(100)
);

-- Tabla de establecimientos — incluye todos los campos de todos los scripts
CREATE TABLE IF NOT EXISTS Dim_Establecimiento (
    establecimiento_sk          SERIAL         PRIMARY KEY,
    establecimiento_id          VARCHAR(20)    NOT NULL UNIQUE,
    nombre_establecimiento      VARCHAR(200)   NOT NULL,
    codigo_renipress            VARCHAR(20),
    categoria                   VARCHAR(10),
    tipo_establecimiento        VARCHAR(80),
    ubigeo                      VARCHAR(10)    REFERENCES Dim_Ubicacion(ubigeo),
    ubicacion_sk                INTEGER        REFERENCES Dim_Ubicacion(ubicacion_sk),
    nombre_distrito             VARCHAR(80),
    nombre_provincia            VARCHAR(80),
    nombre_departamento         VARCHAR(80),
    red_salud                   VARCHAR(100),
    microred                    VARCHAR(100),
    microred_salud              VARCHAR(100),
    institucion                 VARCHAR(100),
    estado_habilitacion         VARCHAR(30),
    nivel_farmacia              VARCHAR(50),
    capacidad_camas             INTEGER,
    sis_afiliados               INTEGER,
    tiene_farmacia              BOOLEAN        DEFAULT TRUE,
    tiene_almacen_especializado BOOLEAN        DEFAULT FALSE,
    telefono                    VARCHAR(30),
    correo_electronico          VARCHAR(120),
    estado                      VARCHAR(10)    NOT NULL DEFAULT 'ACTIVO'
);

-- Tabla de hechos — incluye todos los campos de todos los scripts
CREATE TABLE IF NOT EXISTS Fact_StockMedicamentos (
    fact_sk                  BIGSERIAL      PRIMARY KEY,
    stock_sk                 BIGINT,
    medicamento_sk           INTEGER        NOT NULL REFERENCES Dim_Medicamento(medicamento_sk),
    establecimiento_sk       INTEGER        NOT NULL REFERENCES Dim_Establecimiento(establecimiento_sk),
    tiempo_sk                INTEGER        NOT NULL REFERENCES Dim_Tiempo(tiempo_sk),
    ubicacion_sk             INTEGER        REFERENCES Dim_Ubicacion(ubicacion_sk),
    stock_disponible         INTEGER        NOT NULL DEFAULT 0,
    stock_minimo             INTEGER        NOT NULL DEFAULT 0,
    stock_maximo             INTEGER,
    stock_reorden            INTEGER,
    stock_transito           INTEGER        DEFAULT 0,
    unidades_dispensadas     INTEGER        DEFAULT 0,
    unidades_recibidas       INTEGER        DEFAULT 0,
    unidades_vencidas        INTEGER        DEFAULT 0,
    unidades_devueltas       INTEGER        DEFAULT 0,
    dias_sin_stock           INTEGER        DEFAULT 0,
    consumo_mensual_promedio NUMERIC(10,2),
    dias_cobertura           NUMERIC(8,2),
    cobertura_dias           NUMERIC(8,2),
    indice_disponibilidad    NUMERIC(6,4),
    precio_unitario          NUMERIC(12,4),
    valor_inventario         NUMERIC(16,4),
    valor_stock_total        NUMERIC(16,4),
    fecha_ultimo_movimiento  DATE,
    fecha_corte              TIMESTAMPTZ,
    fecha_carga_dw           TIMESTAMPTZ,
    lote_referencia          VARCHAR(60),
    fecha_vencimiento_lote   DATE,
    fuente_dato              VARCHAR(50),
    alerta_desabastecimiento BOOLEAN        DEFAULT FALSE,
    alerta_vencimiento       BOOLEAN        DEFAULT FALSE,
    variacion_stock_pct      NUMERIC(8,2),
    UNIQUE (medicamento_sk, establecimiento_sk, tiempo_sk)
);

CREATE TABLE IF NOT EXISTS ETL_Log (
    etl_log_sk              BIGSERIAL      PRIMARY KEY,
    nombre_proceso          VARCHAR(100),
    tipo_carga              VARCHAR(30),
    log_id                  INTEGER,
    proceso_tipo            VARCHAR(30),
    tabla_destino           VARCHAR(100),
    registros_duplicados    INTEGER        DEFAULT 0,
    fuente_origen           VARCHAR(200),
    usuario_proceso         VARCHAR(80),
    mensaje                 TEXT,
    duracion_seg            INTEGER,
    fecha_inicio            TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    fecha_fin               TIMESTAMPTZ,
    estado                  VARCHAR(20)    NOT NULL DEFAULT 'EN_PROCESO',
    registros_leidos        INTEGER        DEFAULT 0,
    registros_insertados    INTEGER        DEFAULT 0,
    registros_actualizados  INTEGER        DEFAULT 0,
    registros_rechazados    INTEGER        DEFAULT 0,
    origen                  VARCHAR(200),
    destino                 VARCHAR(200),
    mensaje_log             TEXT,
    usuario_ejecutor        VARCHAR(80),
    servidor                VARCHAR(100)
);

CREATE INDEX IF NOT EXISTS idx_fact_stock_medicamento     ON Fact_StockMedicamentos(medicamento_sk);
CREATE INDEX IF NOT EXISTS idx_fact_stock_establecimiento ON Fact_StockMedicamentos(establecimiento_sk);
CREATE INDEX IF NOT EXISTS idx_fact_stock_tiempo          ON Fact_StockMedicamentos(tiempo_sk);
CREATE INDEX IF NOT EXISTS idx_fact_stock_alerta          ON Fact_StockMedicamentos(alerta_desabastecimiento) WHERE alerta_desabastecimiento = TRUE;
CREATE INDEX IF NOT EXISTS idx_dim_med_id                 ON Dim_Medicamento(medicamento_id);
CREATE INDEX IF NOT EXISTS idx_dim_med_grupo              ON Dim_Medicamento(grupo_terapeutico);
CREATE INDEX IF NOT EXISTS idx_dim_tiempo_fecha           ON Dim_Tiempo(fecha_completa);

COMMIT;

-- -----------------------------------------------------------------------------
-- SECCIÓN 2: TABLAS TRANSACCIONALES + SEGURIDAD + TRIGGERS
-- -----------------------------------------------------------------------------
BEGIN;

DO $$ BEGIN CREATE TYPE rol_usuario             AS ENUM ('admin','farmaceutico','medico','proveedor');                      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE estado_usuario          AS ENUM ('activo','inactivo');                                              EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE estado_solicitud_acceso AS ENUM ('pendiente','aprobado','rechazado');                               EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE tipo_movimiento         AS ENUM ('entrada','salida');                                               EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE estado_pedido           AS ENUM ('borrador','enviado','confirmado','en_transito','entregado','cancelado'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE nivel_urgencia          AS ENUM ('normal','urgente','critica');                                     EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE estado_solicitud_medica AS ENUM ('pendiente','aprobada','rechazada','entregada');                   EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE tipo_alerta             AS ENUM ('stock_critico','vencimiento','desabastecimiento','pedido_retrasado'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE severidad_alerta        AS ENUM ('media','alta','critica');                                        EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE estado_alerta           AS ENUM ('activa','atendida');                                             EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE resultado_auditoria     AS ENUM ('exito','error');                                                 EXCEPTION WHEN duplicate_object THEN NULL; END $$;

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
CREATE INDEX IF NOT EXISTS idx_usuarios_correo ON usuarios (correo);
CREATE INDEX IF NOT EXISTS idx_usuarios_rol    ON usuarios (rol);
CREATE INDEX IF NOT EXISTS idx_usuarios_estado ON usuarios (estado);

CREATE TABLE IF NOT EXISTS solicitudes_acceso (
    id               BIGSERIAL                  PRIMARY KEY,
    nombre           VARCHAR(120)               NOT NULL,
    correo           VARCHAR(180)               NOT NULL,
    rol_solicitado   rol_usuario                NOT NULL,
    area             VARCHAR(100),
    mensaje          TEXT,
    estado           estado_solicitud_acceso    NOT NULL DEFAULT 'pendiente',
    fecha_solicitud  TIMESTAMPTZ                NOT NULL DEFAULT NOW(),
    revisado_por     BIGINT                     REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_revision   TIMESTAMPTZ,
    CONSTRAINT chk_sa_revision CHECK (
        (estado = 'pendiente' AND revisado_por IS NULL AND fecha_revision IS NULL)
        OR (estado <> 'pendiente' AND revisado_por IS NOT NULL AND fecha_revision IS NOT NULL)
    )
);
COMMENT ON TABLE solicitudes_acceso IS 'Peticiones de acceso desde el portal público; aprobadas por un admin.';
CREATE INDEX IF NOT EXISTS idx_sa_estado          ON solicitudes_acceso (estado);
CREATE INDEX IF NOT EXISTS idx_sa_fecha_solicitud ON solicitudes_acceso (fecha_solicitud DESC);
CREATE INDEX IF NOT EXISTS idx_sa_correo          ON solicitudes_acceso (correo);

CREATE TABLE IF NOT EXISTS movimientos_stock (
    id               BIGSERIAL       PRIMARY KEY,
    medicamento_id   VARCHAR(20)     NOT NULL REFERENCES Dim_Medicamento(medicamento_id) ON DELETE RESTRICT,
    tipo             tipo_movimiento NOT NULL,
    cantidad         INTEGER         NOT NULL CHECK (cantidad > 0),
    stock_resultante INTEGER         NOT NULL CHECK (stock_resultante >= 0),
    lote             VARCHAR(60),
    proveedor        VARCHAR(150),
    area_destino     VARCHAR(100),
    responsable_id   BIGINT          NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    observaciones    TEXT,
    fecha            TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);
COMMENT ON TABLE movimientos_stock IS 'Trazabilidad completa de movimientos de inventario farmacéutico.';
CREATE INDEX IF NOT EXISTS idx_ms_medicamento_id ON movimientos_stock (medicamento_id);
CREATE INDEX IF NOT EXISTS idx_ms_fecha          ON movimientos_stock (fecha DESC);
CREATE INDEX IF NOT EXISTS idx_ms_tipo           ON movimientos_stock (tipo);
CREATE INDEX IF NOT EXISTS idx_ms_responsable    ON movimientos_stock (responsable_id);

CREATE TABLE IF NOT EXISTS pedidos (
    id                BIGSERIAL     PRIMARY KEY,
    proveedor_id      BIGINT        NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    estado            estado_pedido NOT NULL DEFAULT 'borrador',
    fecha_pedido      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    fecha_estimada    DATE,
    fecha_entrega     TIMESTAMPTZ,
    responsable_id    BIGINT        NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    observaciones     TEXT,
    total             NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total >= 0),
    CONSTRAINT chk_pedidos_proveedor_rol CHECK (proveedor_id <> responsable_id),
    CONSTRAINT chk_pedidos_entrega CHECK (fecha_entrega IS NULL OR fecha_entrega >= fecha_pedido)
);
COMMENT ON TABLE pedidos IS 'Órdenes de compra de medicamentos a proveedores externos.';
CREATE INDEX IF NOT EXISTS idx_pedidos_estado       ON pedidos (estado);
CREATE INDEX IF NOT EXISTS idx_pedidos_proveedor    ON pedidos (proveedor_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_responsable  ON pedidos (responsable_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_fecha_pedido ON pedidos (fecha_pedido DESC);

CREATE TABLE IF NOT EXISTS detalle_pedidos (
    id               BIGSERIAL     PRIMARY KEY,
    pedido_id        BIGINT        NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    medicamento_id   VARCHAR(20)   NOT NULL REFERENCES Dim_Medicamento(medicamento_id) ON DELETE RESTRICT,
    cantidad         INTEGER       NOT NULL CHECK (cantidad > 0),
    precio_unitario  NUMERIC(10,4) NOT NULL CHECK (precio_unitario >= 0),
    subtotal         NUMERIC(12,2) NOT NULL GENERATED ALWAYS AS (cantidad * precio_unitario) STORED,
    CONSTRAINT uq_detalle_pedido_med UNIQUE (pedido_id, medicamento_id)
);
COMMENT ON TABLE detalle_pedidos IS 'Líneas de detalle de cada pedido de compra.';
CREATE INDEX IF NOT EXISTS idx_dp_pedido_id      ON detalle_pedidos (pedido_id);
CREATE INDEX IF NOT EXISTS idx_dp_medicamento_id ON detalle_pedidos (medicamento_id);

CREATE OR REPLACE FUNCTION fn_actualizar_total_pedido()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    UPDATE pedidos SET total = COALESCE(
        (SELECT SUM(subtotal) FROM detalle_pedidos WHERE pedido_id = COALESCE(NEW.pedido_id, OLD.pedido_id)), 0)
    WHERE id = COALESCE(NEW.pedido_id, OLD.pedido_id);
    RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_total_pedido ON detalle_pedidos;
CREATE TRIGGER trg_total_pedido AFTER INSERT OR UPDATE OR DELETE ON detalle_pedidos FOR EACH ROW EXECUTE FUNCTION fn_actualizar_total_pedido();

CREATE TABLE IF NOT EXISTS solicitudes_medicas (
    id               BIGSERIAL                  PRIMARY KEY,
    medico_id        BIGINT                     NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    medicamento_id   VARCHAR(20)                NOT NULL REFERENCES Dim_Medicamento(medicamento_id) ON DELETE RESTRICT,
    cantidad         INTEGER                    NOT NULL CHECK (cantidad > 0),
    urgencia         nivel_urgencia             NOT NULL DEFAULT 'normal',
    diagnostico      VARCHAR(255)               NOT NULL,
    observaciones    TEXT,
    estado           estado_solicitud_medica    NOT NULL DEFAULT 'pendiente',
    revisado_por     BIGINT                     REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_solicitud  TIMESTAMPTZ                NOT NULL DEFAULT NOW(),
    fecha_revision   TIMESTAMPTZ,
    CONSTRAINT chk_sm_revision CHECK (
        (estado = 'pendiente' AND revisado_por IS NULL AND fecha_revision IS NULL)
        OR (estado <> 'pendiente' AND revisado_por IS NOT NULL AND fecha_revision IS NOT NULL)
    )
);
COMMENT ON TABLE solicitudes_medicas IS 'Pedidos de medicamentos generados por médicos para sus pacientes.';
CREATE INDEX IF NOT EXISTS idx_sm_medico_id      ON solicitudes_medicas (medico_id);
CREATE INDEX IF NOT EXISTS idx_sm_medicamento_id ON solicitudes_medicas (medicamento_id);
CREATE INDEX IF NOT EXISTS idx_sm_estado         ON solicitudes_medicas (estado);
CREATE INDEX IF NOT EXISTS idx_sm_urgencia       ON solicitudes_medicas (urgencia);
CREATE INDEX IF NOT EXISTS idx_sm_fecha          ON solicitudes_medicas (fecha_solicitud DESC);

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
        (estado = 'activa'   AND atendido_por IS NULL     AND fecha_atencion IS NULL)
        OR (estado = 'atendida' AND atendido_por IS NOT NULL AND fecha_atencion IS NOT NULL)
    )
);
COMMENT ON TABLE alertas IS 'Alertas automáticas y manuales del sistema sobre criticidad de stock y vencimientos.';
CREATE INDEX IF NOT EXISTS idx_alertas_estado      ON alertas (estado);
CREATE INDEX IF NOT EXISTS idx_alertas_tipo        ON alertas (tipo);
CREATE INDEX IF NOT EXISTS idx_alertas_severidad   ON alertas (severidad);
CREATE INDEX IF NOT EXISTS idx_alertas_medicamento ON alertas (medicamento_id) WHERE medicamento_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_alertas_fecha_gen   ON alertas (fecha_generacion DESC);

-- SEGURIDAD: refresh_tokens (JWT)
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id             BIGSERIAL    PRIMARY KEY,
    usuario_id     BIGINT       NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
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
CREATE INDEX IF NOT EXISTS idx_rt_revocado   ON refresh_tokens (revocado, expires_at);

-- SEGURIDAD: auditoria_sistema (append-only)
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
COMMENT ON TABLE auditoria_sistema IS 'Bitácora inmutable de todas las acciones de usuarios en el sistema.';
CREATE INDEX IF NOT EXISTS idx_audit_usuario_id  ON auditoria_sistema (usuario_id);
CREATE INDEX IF NOT EXISTS idx_audit_modulo      ON auditoria_sistema (modulo);
CREATE INDEX IF NOT EXISTS idx_audit_accion      ON auditoria_sistema (accion);
CREATE INDEX IF NOT EXISTS idx_audit_fecha       ON auditoria_sistema (fecha DESC);
CREATE INDEX IF NOT EXISTS idx_audit_resultado   ON auditoria_sistema (resultado);
CREATE INDEX IF NOT EXISTS idx_audit_detalle_gin ON auditoria_sistema USING GIN (detalle);

-- Trigger: auditoria_sistema es append-only
CREATE OR REPLACE FUNCTION fn_auditoria_immutable()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'auditoria_sistema es append-only: % no permitido', TG_OP; END; $$;
DROP TRIGGER IF EXISTS trg_auditoria_immutable ON auditoria_sistema;
CREATE TRIGGER trg_auditoria_immutable BEFORE UPDATE OR DELETE ON auditoria_sistema FOR EACH ROW EXECUTE FUNCTION fn_auditoria_immutable();

-- Trigger: auditoría automática en tablas críticas
CREATE OR REPLACE FUNCTION fn_audit_cambio_tabla()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE v_detalle JSONB;
BEGIN
    IF TG_OP = 'DELETE' THEN v_detalle := jsonb_build_object('old', row_to_json(OLD));
    ELSIF TG_OP = 'INSERT' THEN v_detalle := jsonb_build_object('new', row_to_json(NEW));
    ELSE v_detalle := jsonb_build_object('old', row_to_json(OLD), 'new', row_to_json(NEW));
    END IF;
    INSERT INTO auditoria_sistema (usuario_id, accion, modulo, ip, resultado, detalle, fecha)
    VALUES (NULL, TG_OP, TG_TABLE_NAME, NULL, 'exito', v_detalle, NOW());
    RETURN COALESCE(NEW, OLD);
END; $$;

DROP TRIGGER IF EXISTS trg_audit_movimientos_stock   ON movimientos_stock;   CREATE TRIGGER trg_audit_movimientos_stock   AFTER INSERT OR UPDATE OR DELETE ON movimientos_stock   FOR EACH ROW EXECUTE FUNCTION fn_audit_cambio_tabla();
DROP TRIGGER IF EXISTS trg_audit_pedidos             ON pedidos;             CREATE TRIGGER trg_audit_pedidos             AFTER INSERT OR UPDATE OR DELETE ON pedidos             FOR EACH ROW EXECUTE FUNCTION fn_audit_cambio_tabla();
DROP TRIGGER IF EXISTS trg_audit_solicitudes_medicas ON solicitudes_medicas; CREATE TRIGGER trg_audit_solicitudes_medicas AFTER INSERT OR UPDATE OR DELETE ON solicitudes_medicas FOR EACH ROW EXECUTE FUNCTION fn_audit_cambio_tabla();
DROP TRIGGER IF EXISTS trg_audit_alertas             ON alertas;             CREATE TRIGGER trg_audit_alertas             AFTER INSERT OR UPDATE OR DELETE ON alertas             FOR EACH ROW EXECUTE FUNCTION fn_audit_cambio_tabla();
DROP TRIGGER IF EXISTS trg_audit_usuarios            ON usuarios;            CREATE TRIGGER trg_audit_usuarios            AFTER INSERT OR UPDATE OR DELETE ON usuarios            FOR EACH ROW EXECUTE FUNCTION fn_audit_cambio_tabla();

COMMIT;

-- =============================================================================
-- FIN ARCHIVO 1 — Verificar con:
--   psql -U postgres -d abastiq_db -c "\dt"
-- Deben aparecer exactamente 15 tablas.
-- =============================================================================
