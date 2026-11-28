-- =============================================================================
-- ABASTIQ — SCRIPT DE VERIFICACIÓN COMPLETA
-- PostgreSQL 14 | Ejecutar con: psql -U abastiq_user -d abastiq_db -f abastiq_verificacion.sql
-- =============================================================================

\echo ''
\echo '============================================================'
\echo '  ABASTIQ — Verificación de Base de Datos'
\echo '============================================================'
\echo ''

-- ---------------------------------------------------------------------------
-- SECCIÓN 1: EXISTENCIA DE TABLAS
-- ---------------------------------------------------------------------------
\echo '--- [1] TABLAS CREADAS ---'

SELECT
    table_name                          AS "Tabla",
    CASE WHEN table_name IS NOT NULL
         THEN '✓ EXISTS' ELSE '✗ MISSING' END AS "Estado"
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
      -- Dimensiones BI
      'dim_ubicacion', 'dim_tiempo', 'dim_medicamento', 'dim_establecimiento',
      -- Hechos BI
      'fact_stockmedicamentos', 'etl_log',
      -- Transaccional
      'usuarios', 'solicitudes_acceso', 'movimientos_stock',
      'pedidos', 'detalle_pedidos', 'solicitudes_medicas',
      'alertas', 'refresh_tokens', 'auditoria_sistema'
  )
ORDER BY table_name;

-- Alerta si falta alguna tabla
DO $$
DECLARE
    expected_tables TEXT[] := ARRAY[
        'dim_ubicacion','dim_tiempo','dim_medicamento','dim_establecimiento',
        'fact_stockmedicamentos','etl_log',
        'usuarios','solicitudes_acceso','movimientos_stock',
        'pedidos','detalle_pedidos','solicitudes_medicas',
        'alertas','refresh_tokens','auditoria_sistema'
    ];
    t TEXT;
    missing INTEGER := 0;
BEGIN
    FOREACH t IN ARRAY expected_tables LOOP
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = t
        ) THEN
            RAISE WARNING '  ✗ FALTA TABLA: %', t;
            missing := missing + 1;
        END IF;
    END LOOP;
    IF missing = 0 THEN
        RAISE NOTICE '  ✓ Todas las 15 tablas están presentes.';
    ELSE
        RAISE WARNING '  ✗ Faltan % tabla(s). Verifica el orden de ejecución.', missing;
    END IF;
END $$;

\echo ''

-- ---------------------------------------------------------------------------
-- SECCIÓN 2: CONTEO DE DATOS
-- ---------------------------------------------------------------------------
\echo '--- [2] DATOS CARGADOS (conteo por tabla) ---'

SELECT 'dim_ubicacion'          AS "Tabla", COUNT(*) AS "Registros", '≥ 12'   AS "Mínimo esperado" FROM Dim_Ubicacion
UNION ALL
SELECT 'dim_tiempo',                         COUNT(*), '≥ 30'                  FROM Dim_Tiempo
UNION ALL
SELECT 'dim_medicamento',                    COUNT(*), '= 50'                  FROM Dim_Medicamento
UNION ALL
SELECT 'dim_establecimiento',                COUNT(*), '= 20'                  FROM Dim_Establecimiento
UNION ALL
SELECT 'fact_stockmedicamentos',             COUNT(*), '≥ 5000'                FROM Fact_StockMedicamentos
UNION ALL
SELECT 'etl_log',                            COUNT(*), '≥ 2'                   FROM ETL_Log
UNION ALL
SELECT 'usuarios',                           COUNT(*), '= 8'                   FROM usuarios
UNION ALL
SELECT 'solicitudes_acceso',                 COUNT(*), '= 5'                   FROM solicitudes_acceso
UNION ALL
SELECT 'movimientos_stock',                  COUNT(*), '= 8'                   FROM movimientos_stock
UNION ALL
SELECT 'pedidos',                            COUNT(*), '= 5'                   FROM pedidos
UNION ALL
SELECT 'detalle_pedidos',                    COUNT(*), '= 10'                  FROM detalle_pedidos
UNION ALL
SELECT 'solicitudes_medicas',                COUNT(*), '= 7'                   FROM solicitudes_medicas
UNION ALL
SELECT 'alertas',                            COUNT(*), '= 8'                   FROM alertas
UNION ALL
SELECT 'refresh_tokens',                     COUNT(*), '= 5'                   FROM refresh_tokens
UNION ALL
SELECT 'auditoria_sistema',                  COUNT(*), '≥ 10'                  FROM auditoria_sistema
ORDER BY "Tabla";

\echo ''

-- ---------------------------------------------------------------------------
-- SECCIÓN 3: VERIFICACIÓN DE FOREIGN KEYS
-- ---------------------------------------------------------------------------
\echo '--- [3] FOREIGN KEYS DEFINIDAS ---'

SELECT
    tc.constraint_name                          AS "Constraint",
    tc.table_name                               AS "Tabla origen",
    kcu.column_name                             AS "Columna",
    ccu.table_name                              AS "Tabla destino",
    ccu.column_name                             AS "Columna destino"
FROM information_schema.table_constraints       tc
JOIN information_schema.key_column_usage        kcu
     ON tc.constraint_name = kcu.constraint_name
     AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage ccu
     ON ccu.constraint_name = tc.constraint_name
     AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, tc.constraint_name;

\echo ''

-- ---------------------------------------------------------------------------
-- SECCIÓN 4: INTEGRIDAD REFERENCIAL — HUÉRFANOS
-- ---------------------------------------------------------------------------
\echo '--- [4] INTEGRIDAD REFERENCIAL ---'

-- movimientos_stock → Dim_Medicamento
SELECT
    'movimientos_stock → Dim_Medicamento'       AS "FK verificada",
    COUNT(*)                                    AS "Registros huérfanos"
FROM movimientos_stock ms
WHERE NOT EXISTS (
    SELECT 1 FROM Dim_Medicamento dm
    WHERE dm.medicamento_id = ms.medicamento_id
)
UNION ALL
-- detalle_pedidos → Dim_Medicamento
SELECT
    'detalle_pedidos → Dim_Medicamento',
    COUNT(*)
FROM detalle_pedidos dp
WHERE NOT EXISTS (
    SELECT 1 FROM Dim_Medicamento dm
    WHERE dm.medicamento_id = dp.medicamento_id
)
UNION ALL
-- detalle_pedidos → pedidos
SELECT
    'detalle_pedidos → pedidos',
    COUNT(*)
FROM detalle_pedidos dp
WHERE NOT EXISTS (
    SELECT 1 FROM pedidos p WHERE p.id = dp.pedido_id
)
UNION ALL
-- solicitudes_medicas → usuarios (medico_id)
SELECT
    'solicitudes_medicas → usuarios (medico)',
    COUNT(*)
FROM solicitudes_medicas sm
WHERE NOT EXISTS (
    SELECT 1 FROM usuarios u WHERE u.id = sm.medico_id
)
UNION ALL
-- alertas → Dim_Medicamento (nullable)
SELECT
    'alertas → Dim_Medicamento (NULLs excluidos)',
    COUNT(*)
FROM alertas a
WHERE a.medicamento_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM Dim_Medicamento dm
    WHERE dm.medicamento_id = a.medicamento_id
)
UNION ALL
-- Fact_StockMedicamentos → Dim_Medicamento (por sk)
SELECT
    'fact_stock → dim_medicamento (medicamento_sk)',
    COUNT(*)
FROM Fact_StockMedicamentos f
WHERE NOT EXISTS (
    SELECT 1 FROM Dim_Medicamento dm
    WHERE dm.medicamento_sk = f.medicamento_sk
)
UNION ALL
-- Fact_StockMedicamentos → Dim_Establecimiento
SELECT
    'fact_stock → dim_establecimiento (establecimiento_sk)',
    COUNT(*)
FROM Fact_StockMedicamentos f
WHERE NOT EXISTS (
    SELECT 1 FROM Dim_Establecimiento de
    WHERE de.establecimiento_sk = f.establecimiento_sk
)
UNION ALL
-- Fact_StockMedicamentos → Dim_Tiempo
SELECT
    'fact_stock → dim_tiempo (tiempo_sk)',
    COUNT(*)
FROM Fact_StockMedicamentos f
WHERE NOT EXISTS (
    SELECT 1 FROM Dim_Tiempo dt
    WHERE dt.tiempo_sk = f.tiempo_sk
);

\echo ''
\echo '  ✓ Si todos los conteos son 0, la integridad referencial es correcta.'
\echo ''

-- ---------------------------------------------------------------------------
-- SECCIÓN 5: TIPOS ENUM CREADOS
-- ---------------------------------------------------------------------------
\echo '--- [5] TIPOS ENUM ---'

SELECT
    t.typname       AS "Tipo ENUM",
    string_agg(e.enumlabel, ', ' ORDER BY e.enumsortorder) AS "Valores"
FROM pg_type t
JOIN pg_enum e ON t.oid = e.enumtypid
JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
WHERE n.nspname = 'public'
GROUP BY t.typname
ORDER BY t.typname;

\echo ''

-- ---------------------------------------------------------------------------
-- SECCIÓN 6: ÍNDICES CREADOS
-- ---------------------------------------------------------------------------
\echo '--- [6] ÍNDICES (módulo transaccional) ---'

SELECT
    indexname       AS "Índice",
    tablename       AS "Tabla"
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN (
      'usuarios','solicitudes_acceso','movimientos_stock',
      'pedidos','detalle_pedidos','solicitudes_medicas',
      'alertas','refresh_tokens','auditoria_sistema'
  )
ORDER BY tablename, indexname;

\echo ''

-- ---------------------------------------------------------------------------
-- SECCIÓN 7: MUESTRA DE DATOS CLAVE
-- ---------------------------------------------------------------------------
\echo '--- [7] MUESTRA DE DATOS ---'

\echo 'Usuarios registrados:'
SELECT id, nombre, rol, estado FROM usuarios ORDER BY id;

\echo ''
\echo 'Alertas activas:'
SELECT id, tipo, severidad, estado, LEFT(descripcion, 60) AS descripcion
FROM alertas
WHERE estado = 'activa'
ORDER BY severidad DESC, id;

\echo ''
\echo 'Medicamentos con stock crítico (Fact):'
SELECT
    dm.nombre_generico,
    de.nombre_establecimiento,
    f.stock_disponible,
    f.stock_minimo,
    f.alerta_desabastecimiento
FROM Fact_StockMedicamentos f
JOIN Dim_Medicamento      dm ON dm.medicamento_sk = f.medicamento_sk
JOIN Dim_Establecimiento  de ON de.establecimiento_sk = f.establecimiento_sk
WHERE f.alerta_desabastecimiento = TRUE
  AND f.tiempo_sk = (SELECT MAX(tiempo_sk) FROM Fact_StockMedicamentos)
ORDER BY f.stock_disponible
LIMIT 10;

\echo ''
\echo '============================================================'
\echo '  Verificación completada.'
\echo '  Si ves WARNING arriba, revisa el orden de ejecución.'
\echo '============================================================'
