?-- =============================================================================
-- ABASTIQ â?? ARCHIVO 2 DE 3: DATOS BI
-- Carga datos para: Dim_Ubicacion, Dim_Tiempo, Dim_Medicamento,
--                   Dim_Establecimiento, Fact_StockMedicamentos, ETL_Log
-- â?? Ejecutar DESPUÃ?S del Archivo 1 (DDL):
--   psql -U postgres -d abastiq_db -f abastiq_2_dataset_bi.sql
-- =============================================================================

\connect abastiq_db

BEGIN;

-- ============================================================
-- 1. DIM_UBICACION (12 distritos de Lima, Cusco, Piura, Loreto)
-- ============================================================
INSERT INTO Dim_Ubicacion (ubicacion_sk, ubigeo, departamento, codigo_departamento, provincia, codigo_provincia, distrito, codigo_distrito, region_natural, zona, latitud, longitud, altitud_msnm, diresa_geresa) VALUES
(1,  '150101', 'Lima',   '15', 'Lima',   '1501', 'Lima',                  '01', 'COSTA',  'URBANA',          -12.0464,  -77.0428,  154, 'DIRIS Lima Centro'),
(2,  '150132', 'Lima',   '15', 'Lima',   '1501', 'San Juan de Lurigancho','32', 'COSTA',  'URBANO-MARGINAL', -11.9800,  -77.0054,  243, 'DIRIS Lima Este'),
(3,  '150118', 'Lima',   '15', 'Lima',   '1501', 'San MartÃ?n de Porres',  '18', 'COSTA',  'URBANA',          -12.0170,  -77.0890,  128, 'DIRIS Lima Norte'),
(4,  '150140', 'Lima',   '15', 'Lima',   '1501', 'Villa El Salvador',     '40', 'COSTA',  'URBANO-MARGINAL', -12.2122,  -76.9456,  166, 'DIRIS Lima Sur'),
(5,  '080101', 'Cusco',  '08', 'Cusco',  '0801', 'Cusco',                 '01', 'SIERRA', 'URBANA',          -13.5319,  -71.9675, 3399, 'DIRESA Cusco'),
(6,  '080107', 'Cusco',  '08', 'Cusco',  '0801', 'San SebastiÃ?n',         '07', 'SIERRA', 'URBANA',          -13.5500,  -71.9300, 3310, 'DIRESA Cusco'),
(7,  '080407', 'Cusco',  '08', 'Espinar','0804', 'Espinar',               '01', 'SIERRA', 'RURAL',           -14.7897,  -71.4200, 3900, 'DIRESA Cusco'),
(8,  '200101', 'Piura',  '20', 'Piura',  '2001', 'Piura',                 '01', 'COSTA',  'URBANA',           -5.1945,  -80.6328,   29, 'DIRESA Piura'),
(9,  '200110', 'Piura',  '20', 'Piura',  '2001', 'Castilla',              '10', 'COSTA',  'URBANA',           -5.1980,  -80.6200,   28, 'DIRESA Piura'),
(10, '200801', 'Piura',  '20', 'Ayabaca','2008', 'Ayabaca',               '01', 'SIERRA', 'RURAL',            -4.6367,  -79.7194, 2715, 'DIRESA Piura'),
(11, '160101', 'Loreto', '16', 'Maynas', '1601', 'Iquitos',               '01', 'SELVA',  'URBANA',           -3.7437,  -73.2516,  106, 'DIRESA Loreto'),
(12, '160110', 'Loreto', '16', 'Maynas', '1601', 'Alto Nanay',            '10', 'SELVA',  'RURAL',            -3.5000,  -73.4000,   95, 'DIRESA Loreto');

SELECT setval('dim_ubicacion_ubicacion_sk_seq', (SELECT MAX(ubicacion_sk) FROM Dim_Ubicacion));

-- ============================================================
-- 2. DIM_TIEMPO (muestra de fechas 2024-2026 + generaciÃ?n completa)
-- ============================================================
INSERT INTO Dim_Tiempo (tiempo_sk, fecha_completa, anio, trimestre, mes, nombre_mes, semana_anio, dia_mes, dia_semana, nombre_dia, es_fin_semana, es_feriado_nacional, anio_mes, anio_trimestre, semestre) VALUES
(20240101, '2024-01-01', 2024, 1,  1, 'Enero',      1,  1, 1, 'Lunes',    FALSE, TRUE,  '2024-01', '2024-T1', 1),
(20240201, '2024-02-01', 2024, 1,  2, 'Febrero',    5,  1, 4, 'Jueves',   FALSE, FALSE, '2024-02', '2024-T1', 1),
(20240301, '2024-03-01', 2024, 1,  3, 'Marzo',      9,  1, 5, 'Viernes',  FALSE, FALSE, '2024-03', '2024-T1', 1),
(20240401, '2024-04-01', 2024, 2,  4, 'Abril',     14,  1, 1, 'Lunes',    FALSE, FALSE, '2024-04', '2024-T2', 1),
(20240501, '2024-05-01', 2024, 2,  5, 'Mayo',      18,  1, 3, 'MiÃ?rcoles',FALSE, TRUE,  '2024-05', '2024-T2', 1),
(20240601, '2024-06-01', 2024, 2,  6, 'Junio',     22,  1, 6, 'SÃ?bado',   TRUE,  FALSE, '2024-06', '2024-T2', 1),
(20240701, '2024-07-01', 2024, 3,  7, 'Julio',     27,  1, 1, 'Lunes',    FALSE, FALSE, '2024-07', '2024-T3', 2),
(20240801, '2024-08-01', 2024, 3,  8, 'Agosto',    31,  1, 4, 'Jueves',   FALSE, FALSE, '2024-08', '2024-T3', 2),
(20240901, '2024-09-01', 2024, 3,  9, 'Septiembre',36,  1, 7, 'Domingo',  TRUE,  FALSE, '2024-09', '2024-T3', 2),
(20241001, '2024-10-01', 2024, 4, 10, 'Octubre',   40,  1, 2, 'Martes',   FALSE, FALSE, '2024-10', '2024-T4', 2),
(20241101, '2024-11-01', 2024, 4, 11, 'Noviembre', 44,  1, 5, 'Viernes',  FALSE, FALSE, '2024-11', '2024-T4', 2),
(20241201, '2024-12-01', 2024, 4, 12, 'Diciembre', 49,  1, 7, 'Domingo',  TRUE,  FALSE, '2024-12', '2024-T4', 2),
(20250101, '2025-01-01', 2025, 1,  1, 'Enero',      1,  1, 3, 'MiÃ?rcoles',FALSE, TRUE,  '2025-01', '2025-T1', 1),
(20250201, '2025-02-01', 2025, 1,  2, 'Febrero',    5,  1, 6, 'SÃ?bado',   TRUE,  FALSE, '2025-02', '2025-T1', 1),
(20250301, '2025-03-01', 2025, 1,  3, 'Marzo',      9,  1, 6, 'SÃ?bado',   TRUE,  FALSE, '2025-03', '2025-T1', 1),
(20250401, '2025-04-01', 2025, 2,  4, 'Abril',     14,  1, 2, 'Martes',   FALSE, FALSE, '2025-04', '2025-T2', 1),
(20250501, '2025-05-01', 2025, 2,  5, 'Mayo',      18,  1, 4, 'Jueves',   FALSE, TRUE,  '2025-05', '2025-T2', 1),
(20250601, '2025-06-01', 2025, 2,  6, 'Junio',     22,  1, 7, 'Domingo',  TRUE,  FALSE, '2025-06', '2025-T2', 1),
(20250701, '2025-07-01', 2025, 3,  7, 'Julio',     27,  1, 2, 'Martes',   FALSE, FALSE, '2025-07', '2025-T3', 2),
(20250801, '2025-08-01', 2025, 3,  8, 'Agosto',    31,  1, 5, 'Viernes',  FALSE, FALSE, '2025-08', '2025-T3', 2),
(20250901, '2025-09-01', 2025, 3,  9, 'Septiembre',36,  1, 1, 'Lunes',    FALSE, FALSE, '2025-09', '2025-T3', 2),
(20251001, '2025-10-01', 2025, 4, 10, 'Octubre',   40,  1, 3, 'MiÃ?rcoles',FALSE, FALSE, '2025-10', '2025-T4', 2),
(20251101, '2025-11-01', 2025, 4, 11, 'Noviembre', 44,  1, 6, 'SÃ?bado',   TRUE,  FALSE, '2025-11', '2025-T4', 2),
(20251201, '2025-12-01', 2025, 4, 12, 'Diciembre', 49,  1, 1, 'Lunes',    FALSE, FALSE, '2025-12', '2025-T4', 2),
(20260101, '2026-01-01', 2026, 1,  1, 'Enero',      1,  1, 4, 'Jueves',   FALSE, TRUE,  '2026-01', '2026-T1', 1),
(20260201, '2026-02-01', 2026, 1,  2, 'Febrero',    5,  1, 7, 'Domingo',  TRUE,  FALSE, '2026-02', '2026-T1', 1),
(20260301, '2026-03-01', 2026, 1,  3, 'Marzo',      9,  1, 7, 'Domingo',  TRUE,  FALSE, '2026-03', '2026-T1', 1),
(20260401, '2026-04-01', 2026, 2,  4, 'Abril',     14,  1, 3, 'MiÃ?rcoles',FALSE, FALSE, '2026-04', '2026-T2', 1),
(20260501, '2026-05-01', 2026, 2,  5, 'Mayo',      18,  1, 5, 'Viernes',  FALSE, TRUE,  '2026-05', '2026-T2', 1),
(20260601, '2026-06-01', 2026, 2,  6, 'Junio',     22,  1, 1, 'Lunes',    FALSE, FALSE, '2026-06', '2026-T2', 1),
(20260701, '2026-07-01', 2026, 3,  7, 'Julio',     27,  1, 3, 'MiÃ?rcoles',FALSE, FALSE, '2026-07', '2026-T3', 2),
(20260801, '2026-08-01', 2026, 3,  8, 'Agosto',    31,  1, 6, 'SÃ?bado',   TRUE,  FALSE, '2026-08', '2026-T3', 2),
(20260901, '2026-09-01', 2026, 3,  9, 'Septiembre',36,  1, 2, 'Martes',   FALSE, FALSE, '2026-09', '2026-T3', 2),
(20261001, '2026-10-01', 2026, 4, 10, 'Octubre',   40,  1, 4, 'Jueves',   FALSE, FALSE, '2026-10', '2026-T4', 2),
(20261101, '2026-11-01', 2026, 4, 11, 'Noviembre', 44,  1, 7, 'Domingo',  TRUE,  FALSE, '2026-11', '2026-T4', 2),
(20261201, '2026-12-01', 2026, 4, 12, 'Diciembre', 49,  1, 2, 'Martes',   FALSE, FALSE, '2026-12', '2026-T4', 2);

-- ============================================================
-- 3. DIM_MEDICAMENTO (50 medicamentos PNUME)
-- Columnas alineadas con DDL del Archivo 1
-- ============================================================
INSERT INTO Dim_Medicamento (medicamento_sk, medicamento_id, nombre_generico, nombre_comercial, concentracion, forma_farmaceutica, via_administracion, grupo_terapeutico, subgrupo_terapeutico, codigo_atc, laboratorio, pais_origen, unidad_medida, precio_unitario, requiere_cadena_frio, es_controlado, estado, fecha_registro) VALUES
(1,  'DIG-001', 'Amoxicilina',                        'Amoxil',              '500 mg',        'CÃ?psula',              'Oral',           'Antiinfecciosos',    'AntibiÃ?ticos',         'J01CA04', 'Laboratorio Perufarma',  'PerÃ?',          'CÃ?psula',      0.45,  FALSE, FALSE, 'ACTIVO', '2020-03-15'),
(2,  'DIG-002', 'Metformina clorhidrato',              'Glucophage',          '850 mg',        'Tableta',              'Oral',           'AntidiabÃ?ticos',     'Biguanidas',           'A10BA02', 'Merck Group',            'Alemania',      'Tableta',      0.38,  FALSE, FALSE, 'ACTIVO', '2019-06-20'),
(3,  'DIG-003', 'Enalapril maleato',                   'Vasotec',             '10 mg',         'Tableta',              'Oral',           'Cardiovasculares',   'IECA',                 'C09AA02', 'Laboratorio Colliere',   'Chile',         'Tableta',      0.52,  FALSE, FALSE, 'ACTIVO', '2021-01-10'),
(4,  'DIG-004', 'Insulina humana isofÃ?nica NPH',       'Humulin N',           '100 UI/mL',     'SoluciÃ?n inyectable',  'SubcutÃ?nea',     'AntidiabÃ?ticos',     'Insulinas',            'A10AC01', 'Eli Lilly',              'EE.UU.',        'Vial 10mL',   28.50,  TRUE,  FALSE, 'ACTIVO', '2022-05-01'),
(5,  'DIG-005', 'Ciprofloxacino',                      'Cipro',               '500 mg',        'Tableta',              'Oral',           'Antiinfecciosos',    'Fluoroquinolonas',     'J01MA02', 'Bayer AG',               'Alemania',      'Tableta',      0.85,  FALSE, FALSE, 'ACTIVO', '2020-08-22'),
(6,  'DIG-006', 'Paracetamol',                         'Panadol',             '500 mg',        'Tableta',              'Oral',           'AnalgÃ?sicos',        'AnalgÃ?sicos no opioides','N02BE01','GSK Consumer',          'Reino Unido',   'Tableta',      0.15,  FALSE, FALSE, 'ACTIVO', '2018-11-30'),
(7,  'DIG-007', 'Omeprazol',                           'Prilosec',            '20 mg',         'CÃ?psula',              'Oral',           'Gastrointestinales', 'IBP',                  'A02BC01', 'AstraZeneca',            'Suecia',        'CÃ?psula',      0.68,  FALSE, FALSE, 'ACTIVO', '2021-03-08'),
(8,  'DIG-008', 'Morfina sulfato',                     'MS Contin',           '10 mg',         'Tableta',              'Oral',           'AnalgÃ?sicos',        'Opioides',             'N02AA01', 'Purdue Pharma',          'EE.UU.',        'Tableta',      2.90,  FALSE, TRUE,  'ACTIVO', '2022-09-14'),
(9,  'DIG-009', 'Salbutamol',                          'Ventolin',            '100 mcg/dosis', 'Aerosol inhalador',    'Inhalatoria',    'Respiratorios',      'Broncodilatadores',    'R03AC02', 'GSK',                    'Reino Unido',   'Inhalador',    8.20,  FALSE, FALSE, 'ACTIVO', '2020-02-18'),
(10, 'DIG-010', 'Hidrocortisona',                      'Solu-Cortef',         '100 mg/vial',   'Polvo inyectable',     'Intravenosa',    'Corticosteroides',   'Glucocorticoides',     'H02AB09', 'Pfizer',                 'EE.UU.',        'Vial',         4.75,  FALSE, FALSE, 'ACTIVO', '2021-07-20'),
(11, 'DIG-011', 'Levotiroxina sÃ?dica',                 'Synthroid',           '100 mcg',       'Tableta',              'Oral',           'Hormonas',           'Tiroides',             'H03AA01', 'AbbVie',                 'EE.UU.',        'Tableta',      0.72,  FALSE, FALSE, 'ACTIVO', '2022-01-05'),
(12, 'DIG-012', 'Metronidazol',                        'Flagyl',              '500 mg',        'Tableta',              'Oral',           'Antiinfecciosos',    'Nitroimidazoles',      'J01XD01', 'Sanofi',                 'Francia',       'Tableta',      0.42,  FALSE, FALSE, 'ACTIVO', '2019-04-12'),
(13, 'DIG-013', 'Amlodipino besilato',                 'Norvasc',             '5 mg',          'Tableta',              'Oral',           'Cardiovasculares',   'Bloqueadores Ca',      'C08CA01', 'Pfizer',                 'EE.UU.',        'Tableta',      0.60,  FALSE, FALSE, 'ACTIVO', '2020-10-30'),
(14, 'DIG-014', 'Atorvastatina cÃ?lcica',               'Lipitor',             '20 mg',         'Tableta',              'Oral',           'Cardiovasculares',   'Estatinas',            'C10AA05', 'Pfizer',                 'EE.UU.',        'Tableta',      0.95,  FALSE, FALSE, 'ACTIVO', '2021-08-15'),
(15, 'DIG-015', 'Glibenclamida',                       'Daonil',              '5 mg',          'Tableta',              'Oral',           'AntidiabÃ?ticos',     'Sulfonilureas',        'A10BB01', 'Sanofi',                 'Francia',       'Tableta',      0.28,  FALSE, FALSE, 'ACTIVO', '2020-05-22'),
(16, 'DIG-016', 'Ranitidina clorhidrato',              'Zantac',              '150 mg',        'Tableta',              'Oral',           'Gastrointestinales', 'Anti-H2',              'A02BA02', 'GSK',                    'Reino Unido',   'Tableta',      0.33,  FALSE, FALSE, 'ACTIVO', '2019-12-01'),
(17, 'DIG-017', 'Cetirizina clorhidrato',              'Zyrtec',              '10 mg',         'Tableta',              'Oral',           'AntihistamÃ?nicos',   'Anti-H1',              'R06AE07', 'UCB Pharma',             'BÃ?lgica',       'Tableta',      0.55,  FALSE, FALSE, 'ACTIVO', '2021-02-28'),
(18, 'DIG-018', 'Diclofenaco sÃ?dico',                  'Voltaren',            '50 mg',         'Tableta',              'Oral',           'Antiinflamatorios',  'AINEs',                'M01AB05', 'Novartis',               'Suiza',         'Tableta',      0.38,  FALSE, FALSE, 'ACTIVO', '2020-09-10'),
(19, 'DIG-019', 'Ibuprofeno',                          'Advil',               '400 mg',        'Tableta',              'Oral',           'Antiinflamatorios',  'AINEs',                'M01AE01', 'Pfizer',                 'EE.UU.',        'Tableta',      0.30,  FALSE, FALSE, 'ACTIVO', '2021-06-14'),
(20, 'DIG-020', 'Clonazepam',                          'Rivotril',            '2 mg',          'Tableta',              'Oral',           'PsicotrÃ?picos',      'Benzodiazepinas',      'N03AE01', 'Roche',                  'Suiza',         'Tableta',      1.20,  FALSE, TRUE,  'ACTIVO', '2022-03-01'),
(21, 'DIG-021', 'Azitromicina dihidrato',              'Zithromax',           '500 mg',        'Tableta',              'Oral',           'Antiinfecciosos',    'MacrÃ?lidos',           'J01FA10', 'Pfizer',                 'EE.UU.',        'Tableta',      1.80,  FALSE, FALSE, 'ACTIVO', '2021-11-20'),
(22, 'DIG-022', 'Dexametasona fosfato',                'Decadron',            '4 mg/mL',       'SoluciÃ?n inyectable',  'Intravenosa',    'Corticosteroides',   'Glucocorticoides',     'H02AB02', 'Merck',                  'EE.UU.',        'Ampolla 2mL',  1.45,  FALSE, FALSE, 'ACTIVO', '2020-04-18'),
(23, 'DIG-023', 'Sulfato ferroso',                     'Feosol',              '325 mg',        'Tableta',              'Oral',           'HematolÃ?gicos',      'Hierro oral',          'B03AA07', 'Laboratorio Perufarma',  'PerÃ?',          'Tableta',      0.18,  FALSE, FALSE, 'ACTIVO', '2019-07-15'),
(24, 'DIG-024', 'Ã?cido fÃ?lico',                        'Folvite',             '5 mg',          'Tableta',              'Oral',           'HematolÃ?gicos',      'Vitaminas B',          'B03BB01', 'Laboratorio Perufarma',  'PerÃ?',          'Tableta',      0.12,  FALSE, FALSE, 'ACTIVO', '2020-01-20'),
(25, 'DIG-025', 'HidrÃ?xido de aluminio + Mg',          'Maalox',              '200/200 mg',    'SuspensiÃ?n oral',      'Oral',           'Gastrointestinales', 'AntiÃ?cidos',           'A02AD',   'Sanofi',                 'Francia',       'Frasco 240mL', 3.90,  FALSE, FALSE, 'ACTIVO', '2021-05-05'),
(26, 'DIG-026', 'Prednisona',                          'Deltasone',           '20 mg',         'Tableta',              'Oral',           'Corticosteroides',   'Glucocorticoides',     'H02AB07', 'Pfizer',                 'EE.UU.',        'Tableta',      0.65,  FALSE, FALSE, 'ACTIVO', '2020-12-10'),
(27, 'DIG-027', 'Captopril',                           'Capoten',             '25 mg',         'Tableta',              'Oral',           'Cardiovasculares',   'IECA',                 'C09AA01', 'Bristol-Myers',          'EE.UU.',        'Tableta',      0.42,  FALSE, FALSE, 'ACTIVO', '2019-09-30'),
(28, 'DIG-028', 'Furosemida',                          'Lasix',               '40 mg',         'Tableta',              'Oral',           'Cardiovasculares',   'DiurÃ?ticos',           'C03CA01', 'Sanofi',                 'Francia',       'Tableta',      0.35,  FALSE, FALSE, 'ACTIVO', '2021-04-25'),
(29, 'DIG-029', 'LosartÃ?n potÃ?sico',                   'Cozaar',              '50 mg',         'Tableta',              'Oral',           'Cardiovasculares',   'ARA-II',               'C09CA01', 'Merck',                  'EE.UU.',        'Tableta',      0.78,  FALSE, FALSE, 'ACTIVO', '2022-02-10'),
(30, 'DIG-030', 'Eritromicina estolato',                'Ilosone',             '250 mg',        'CÃ?psula',              'Oral',           'Antiinfecciosos',    'MacrÃ?lidos',           'J01FA01', 'Laboratorio Colliere',   'Chile',         'CÃ?psula',      0.95,  FALSE, FALSE, 'ACTIVO', '2020-07-04'),
(31, 'DIG-031', 'Vacuna antirrÃ?bica',                  'Verorab',             '2.5 UI/dosis',  'Polvo liofilizado',    'Intramuscular',  'Vacunas',            'AntirrÃ?bicas',         'J07BG01', 'Sanofi Pasteur',         'Francia',       'Vial',        42.00,  TRUE,  FALSE, 'ACTIVO', '2023-01-15'),
(32, 'DIG-032', 'Vitamina K1 fitomenadiona',           'Konakion',            '10 mg/mL',      'SoluciÃ?n inyectable',  'Intravenosa',    'HematolÃ?gicos',      'HemostÃ?ticos',         'B02BA01', 'Roche',                  'Suiza',         'Ampolla',      2.80,  FALSE, FALSE, 'ACTIVO', '2021-10-01'),
(33, 'DIG-033', 'Oxacilina sÃ?dica',                    'Oxacillin Sodium',    '1000 mg',       'Polvo inyectable',     'Intravenosa',    'Antiinfecciosos',    'Penicilinas',          'J01CF04', 'Laboratorio Perufarma',  'PerÃ?',          'Vial',         4.60,  FALSE, FALSE, 'ACTIVO', '2022-06-20'),
(34, 'DIG-034', 'Clorpromazina clorhidrato',           'Thorazine',           '100 mg',        'Tableta',              'Oral',           'PsicotrÃ?picos',      'AntipsicÃ?ticos',       'N05AA01', 'GSK',                    'Reino Unido',   'Tableta',      1.10,  FALSE, TRUE,  'ACTIVO', '2020-11-11'),
(35, 'DIG-035', 'Aciclovir',                           'Zovirax',             '200 mg',        'Tableta',              'Oral',           'Antivirales',        'Antiherpes',           'J05AB01', 'GSK',                    'Reino Unido',   'Tableta',      0.90,  FALSE, FALSE, 'ACTIVO', '2021-09-14'),
(36, 'DIG-036', 'Ranitidina inyectable',               'Zantac IV',           '25 mg/mL',      'SoluciÃ?n inyectable',  'Intravenosa',    'Gastrointestinales', 'Anti-H2',              'A02BA02', 'GSK',                    'Reino Unido',   'Ampolla 2mL',  2.15,  FALSE, FALSE, 'ACTIVO', '2022-04-30'),
(37, 'DIG-037', 'Vitamina A retinol',                  'Aquasol A',           '100000 UI/mL',  'SoluciÃ?n oral',        'Oral',           'Vitaminas',          'Liposolubles',         'A11CA01', 'NestlÃ? Health',          'Suiza',         'Vial 2mL',     1.90,  FALSE, FALSE, 'ACTIVO', '2020-03-01'),
(38, 'DIG-038', 'Ampicilina trihidrato',               'Principen',           '500 mg',        'CÃ?psula',              'Oral',           'Antiinfecciosos',    'Penicilinas',          'J01CA01', 'Laboratorio Perufarma',  'PerÃ?',          'CÃ?psula',      0.50,  FALSE, FALSE, 'ACTIVO', '2021-12-05'),
(39, 'DIG-039', 'Nifedipino',                          'Procardia',           '10 mg',         'CÃ?psula',              'Oral',           'Cardiovasculares',   'Bloqueadores Ca',      'C08CA05', 'Pfizer',                 'EE.UU.',        'CÃ?psula',      0.48,  FALSE, FALSE, 'ACTIVO', '2020-06-15'),
(40, 'DIG-040', 'Zinc sulfato',                        'Zincovit',            '20 mg',         'Tableta',              'Oral',           'Vitaminas/Minerales','Oligoelementos',       'A12CB01', 'Laboratorio Perufarma',  'PerÃ?',          'Tableta',      0.22,  FALSE, FALSE, 'ACTIVO', '2021-08-01'),
(41, 'DIG-041', 'Toxoide tetÃ?nico',                    'Tetavax',             '40 UI/0.5mL',   'SoluciÃ?n inyectable',  'Intramuscular',  'Vacunas',            'Toxoides',             'J07AM01', 'Sanofi Pasteur',         'Francia',       'Vial 0.5mL',   3.80,  TRUE,  FALSE, 'ACTIVO', '2023-03-01'),
(42, 'DIG-042', 'Bicarbonato de sodio',                'Sodio Bicarbonato',   '7.5%',          'SoluciÃ?n inyectable',  'Intravenosa',    'Electrolitos',       'Alcalinizantes',       'B05XA02', 'Laboratorio Perufarma',  'PerÃ?',          'Frasco 100mL', 2.60,  FALSE, FALSE, 'ACTIVO', '2022-07-18'),
(43, 'DIG-043', 'Ergometrina maleato',                 'Ergotrate',           '0.2 mg',        'Tableta',              'Oral',           'GinecolÃ?gicos',      'OxitÃ?cicos',           'G02AB03', 'Novartis',               'Suiza',         'Tableta',      0.95,  TRUE,  FALSE, 'ACTIVO', '2021-01-25'),
(44, 'DIG-044', 'Oxitocina',                           'Syntocinon',          '10 UI/mL',      'SoluciÃ?n inyectable',  'Intravenosa',    'GinecolÃ?gicos',      'OxitÃ?cicos',           'H01BB02', 'Novartis',               'Suiza',         'Ampolla 1mL',  3.50,  TRUE,  FALSE, 'ACTIVO', '2022-09-01'),
(45, 'DIG-045', 'Ceftriaxona sÃ?dica',                  'Rocephin',            '1 g',           'Polvo inyectable',     'Intravenosa',    'Antiinfecciosos',    'Cefalosporinas',       'J01DD04', 'Roche',                  'Suiza',         'Vial',         6.80,  FALSE, FALSE, 'ACTIVO', '2021-05-20'),
(46, 'DIG-046', 'Albendazol',                          'Albenza',             '400 mg',        'Tableta',              'Oral',           'Antiparasitarios',   'AntihelmÃ?nticos',      'P02CA03', 'GSK',                    'Reino Unido',   'Tableta',      0.80,  FALSE, FALSE, 'ACTIVO', '2020-10-10'),
(47, 'DIG-047', 'Cotrimoxazol forte',                  'Bactrim F',           '800/160 mg',    'Tableta',              'Oral',           'Antiinfecciosos',    'Sulfonamidas',         'J01EE01', 'Roche',                  'Suiza',         'Tableta',      0.55,  FALSE, FALSE, 'ACTIVO', '2021-07-07'),
(48, 'DIG-048', 'Vitamina B12 cianocobalamina',        'Cyanokit',            '1000 mcg/mL',   'SoluciÃ?n inyectable',  'Intramuscular',  'Vitaminas',          'Hidrosolubles',        'B03BA01', 'Merck',                  'Alemania',      'Ampolla 1mL',  1.75,  FALSE, FALSE, 'ACTIVO', '2022-02-14'),
(49, 'DIG-049', 'Clotrimazol',                         'Canesten',            '100 mg',        'Ã?vulo vaginal',        'Vaginal',        'GinecolÃ?gicos',      'AntifÃ?ngicos',         'G01AF02', 'Bayer',                  'Alemania',      'Ã?vulo',        1.20,  FALSE, FALSE, 'ACTIVO', '2021-03-20'),
(50, 'DIG-050', 'Haloperidol',                         'Haldol',              '5 mg',          'Tableta',              'Oral',           'PsicotrÃ?picos',      'AntipsicÃ?ticos',       'N05AD01', 'Janssen',                'BÃ?lgica',       'Tableta',      1.35,  FALSE, TRUE,  'ACTIVO', '2020-08-01');

SELECT setval('dim_medicamento_medicamento_sk_seq', (SELECT MAX(medicamento_sk) FROM Dim_Medicamento));

-- ============================================================
-- 4. DIM_ESTABLECIMIENTO (20 establecimientos)
-- Columnas alineadas con DDL del Archivo 1
-- ============================================================
INSERT INTO Dim_Establecimiento (establecimiento_sk, establecimiento_id, nombre_establecimiento, categoria, tipo_establecimiento, red_salud, microred_salud, sis_afiliados, capacidad_camas, tiene_farmacia, tiene_almacen_especializado, telefono, correo_electronico, estado, ubicacion_sk) VALUES
(1,  'RE-150001', 'Hospital Nacional Dos de Mayo',          'III-1', 'HOSPITAL', 'Red Lima Ciudad',   'Microred Centro',    48500, 650, TRUE,  TRUE,  '+511-3280028',  'ddm@minsa.gob.pe',              'ACTIVO', 1),
(2,  'RE-150002', 'Centro de Salud San Cosme',              'I-4',   'C.S.',     'Red Lima Ciudad',   'Microred Centro',    12000,  20, TRUE,  FALSE, '+511-3280100',  'cs.sancosme@minsa.gob.pe',      'ACTIVO', 1),
(3,  'RE-150101', 'Hospital Nacional HipÃ?lito Unanue',      'III-1', 'HOSPITAL', 'Red Lima Este',     'Microred El Agustino',55000,700, TRUE,  TRUE,  '+511-3620210',  'hnhu@minsa.gob.pe',             'ACTIVO', 2),
(4,  'RE-150102', 'Centro de Salud Canto Grande',           'I-4',   'C.S.',     'Red Lima Este',     'Microred SJL',       18000,  15, TRUE,  FALSE, '+511-3620300',  'cs.cantogr@minsa.gob.pe',       'ACTIVO', 2),
(5,  'RE-150103', 'Puesto de Salud 11 de Mayo',             'I-1',   'P.S.',     'Red Lima Este',     'Microred SJL',        3500,   0, TRUE,  FALSE, '+511-3620350',  'ps.11mayo@minsa.gob.pe',        'ACTIVO', 2),
(6,  'RE-150201', 'Hospital de Collique',                   'II-1',  'HOSPITAL', 'Red Lima Norte',    'Microred Collique',  32000, 150, TRUE,  FALSE, '+511-5236100',  'h.collique@minsa.gob.pe',       'ACTIVO', 3),
(7,  'RE-150202', 'Centro de Salud Laura Caller',           'I-4',   'C.S.',     'Red Lima Norte',    'Microred SMP',       14000,  10, TRUE,  FALSE, '+511-5236200',  'cs.lcaller@minsa.gob.pe',       'ACTIVO', 3),
(8,  'RE-150301', 'Hospital MarÃ?a Auxiliadora',             'III-1', 'HOSPITAL', 'Red Lima Sur',      'Microred VES',       60000, 720, TRUE,  TRUE,  '+511-2870373',  'hma@minsa.gob.pe',              'ACTIVO', 4),
(9,  'RE-150302', 'Centro de Salud Villa MarÃ?a',            'I-4',   'C.S.',     'Red Lima Sur',      'Microred VES',       16000,  12, TRUE,  FALSE, '+511-2870400',  'cs.villamar@minsa.gob.pe',      'ACTIVO', 4),
(10, 'RE-080001', 'Hospital Regional del Cusco',            'III-1', 'HOSPITAL', 'Red Cusco Norte',   'Microred Cusco',     38000, 420, TRUE,  TRUE,  '+5184-227261',  'hrc@diresacusco.gob.pe',        'ACTIVO', 5),
(11, 'RE-080002', 'Centro de Salud Belenpampa',             'II-1',  'C.S.',     'Red Cusco Norte',   'Microred Cusco',     22000,  40, TRUE,  FALSE, '+5184-227300',  'cs.belen@diresacusco.gob.pe',   'ACTIVO', 5),
(12, 'RE-080003', 'Puesto de Salud San SebastiÃ?n',          'I-1',   'P.S.',     'Red Cusco Sur',     'Microred Saylla',     4800,   0, TRUE,  FALSE, '+5184-277100',  'ps.sanseb@diresacusco.gob.pe',  'ACTIVO', 6),
(13, 'RE-080101', 'Centro de Salud Espinar',                'I-4',   'C.S.',     'Red Espinar',       'Microred Espinar',    6500,  15, TRUE,  FALSE, '+5184-301200',  'cs.espinar@diresacusco.gob.pe', 'ACTIVO', 7),
(14, 'RE-200001', 'Hospital Regional Cayetano Heredia',     'III-1', 'HOSPITAL', 'Red Piura',         'Microred Piura',     41000, 480, TRUE,  TRUE,  '+5173-321411',  'hrch@diresapiura.gob.pe',       'ACTIVO', 8),
(15, 'RE-200002', 'Centro de Salud Catacaos',               'I-4',   'C.S.',     'Red Piura',         'Microred Piura',     11000,  18, TRUE,  FALSE, '+5173-321500',  'cs.catacaos@diresapiura.gob.pe','ACTIVO', 8),
(16, 'RE-200003', 'Centro de Salud Castilla',               'II-1',  'C.S.',     'Red Piura',         'Microred Castilla',  19000,  35, TRUE,  FALSE, '+5173-321600',  'cs.castilla@diresapiura.gob.pe','ACTIVO', 9),
(17, 'RE-200101', 'Puesto de Salud Ayabaca',                'I-1',   'P.S.',     'Red Ayabaca',       'Microred Ayabaca',    2800,   0, TRUE,  FALSE, '+5173-471010',  'ps.ayabaca@diresapiura.gob.pe', 'ACTIVO', 10),
(18, 'RE-160001', 'Hospital Regional de Loreto',            'III-1', 'HOSPITAL', 'Red Loreto',        'Microred Iquitos',   52000, 560, TRUE,  TRUE,  '+5165-252004',  'hrl@diresaloreto.gob.pe',       'ACTIVO', 11),
(19, 'RE-160002', 'Centro de Salud 6 de Octubre',           'I-4',   'C.S.',     'Red Loreto',        'Microred Iquitos',    9500,  15, TRUE,  FALSE, '+5165-252100',  'cs.6oct@diresaloreto.gob.pe',   'ACTIVO', 11),
(20, 'RE-160101', 'Puesto de Salud Alto Nanay',             'I-1',   'P.S.',     'Red Maynas',        'Microred Nanay',      1200,   0, TRUE,  FALSE, NULL,            NULL,                            'ACTIVO', 12);

SELECT setval('dim_establecimiento_establecimiento_sk_seq', (SELECT MAX(establecimiento_sk) FROM Dim_Establecimiento));

-- ============================================================
-- 5. FACT_STOCKMEDICAMENTOS (muestra representativa 2024-2026)
-- Registros crÃ?ticos + normales por establecimiento y perÃ?odo
-- ============================================================
INSERT INTO Fact_StockMedicamentos (stock_sk, medicamento_sk, establecimiento_sk, tiempo_sk, ubicacion_sk, stock_disponible, stock_minimo, stock_maximo, stock_reorden, unidades_dispensadas, unidades_recibidas, unidades_vencidas, unidades_devueltas, dias_sin_stock, valor_stock_total, indice_disponibilidad, cobertura_dias, alerta_desabastecimiento, fuente_dato, fecha_corte, fecha_carga_dw) VALUES
-- Hospital Dos de Mayo â?? Lima â?? Nov 2026
(1,  1,  1,  20261101, 1,  402,  200, 1200, 300, 980, 500, 0,  0,  0,  180.90, 0.9512, 12.26, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(2,  2,  1,  20261101, 1,  120,  150, 1000, 200, 760, 200, 0,  20,  3,   45.60, 0.7143, 4.74,  TRUE,  'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(3,  3,  1,  20261101, 1,  180,  300,  800, 350, 620, 300, 0,  0,   8,   93.60, 0.5789, 8.71,  TRUE,  'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(4,  4,  1,  20261101, 1,  305,  350,  600, 400, 215, 120, 0,  0,   0, 8692.50, 0.8286, 42.56, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(5,  45, 1,  20261101, 1,  340,  150,  500, 200, 160, 200, 0,  0,   0, 2312.00, 0.9500, 63.75, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
-- Hospital HipÃ?lito Unanue â?? Lima Este â?? Nov 2026
(6,  1,  3,  20261101, 2,   85,  200,  800, 300, 540, 200, 0,  0,  12,   38.25, 0.4000, 4.72,  TRUE,  'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(7,  5,  3,  20261101, 2,  220,  100,  600, 150, 380, 300, 0,  0,   0,  187.00, 0.9200, 17.37, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(8,  7,  3,  20261101, 2,  540,  200,  800, 300, 460, 400, 10, 5,   0,  367.20, 0.9600, 35.29, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(9,  44, 3,  20261101, 2,   28,   50,  200, 100,  72,  50, 0,  0,   5,   98.00, 0.4667, 11.67, TRUE,  'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
-- Hospital MarÃ?a Auxiliadora â?? Lima Sur â?? Nov 2026
(10, 6,  8,  20261101, 4, 1250,  500, 3000, 800,2800,1500, 50, 0,   0,  187.50, 0.9800, 13.39, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(11, 20, 8,  20261101, 4,   45,   80,  300, 100, 155, 100, 0,  0,   8,   54.00, 0.5455, 8.72,  TRUE,  'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(12, 34, 8,  20261101, 4,   30,   60,  200,  80, 120,  80, 0,  0,  12,   33.00, 0.4286, 7.50,  TRUE,  'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
-- Hospital Regional Cusco â?? Nov 2026
(13, 1,  10, 20261101, 5,  280,  200,  800, 300, 620, 400, 0,  0,   0,  126.00, 0.9333, 13.55, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(14, 8,  10, 20261101, 5,   15,   40,  150,  60,  85,  50, 0,  0,  18,   43.50, 0.3043, 5.29,  TRUE,  'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(15, 10, 10, 20261101, 5,  180,  100,  400, 150, 220, 200, 0,  0,   0,  855.00, 0.9000, 24.55, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
-- Hospital Cayetano Heredia â?? Piura â?? Nov 2026
(16, 3,  14, 20261101, 8,  120,  200,  600, 250, 480, 150, 0,  0,  15,   62.40, 0.5455, 7.50,  TRUE,  'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(17, 9,  14, 20261101, 8,   95,   50,  300, 100, 205, 150, 5,  0,   0,  779.00, 0.9500, 13.93, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(18, 23, 14, 20261101, 8,  600,  300, 1500, 500, 900, 700, 0,  0,   0,  108.00, 0.9800, 20.00, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
-- Hospital Regional Loreto â?? Nov 2026
(19, 25, 18, 20261101, 11, 180,  100,  500, 200, 320, 250, 0,  0,   0,  702.00, 0.9000, 16.88, FALSE, 'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
(20, 46, 18, 20261101, 11,  25,   80,  300, 120, 175, 100, 0,  0,  22,   20.00, 0.2778, 4.29,  TRUE,  'SISMED',   '2026-11-01', '2026-11-02 02:00:00-05'),
-- Datos histÃ?ricos Oct 2026
(21, 1,  1,  20261001, 1,  882,  200, 1200, 300, 920, 500, 0,  0,   0,  396.90, 0.9800, 28.77, FALSE, 'SISMED',   '2026-10-01', '2026-10-02 02:00:00-05'),
(22, 2,  1,  20261001, 1,  480,  150, 1000, 200, 820, 300, 0,  0,   0,  182.40, 0.9200, 17.56, FALSE, 'SISMED',   '2026-10-01', '2026-10-02 02:00:00-05'),
(23, 4,  1,  20261001, 1,  200,  350,  600, 400, 220, 200, 0,  0,   8, 5700.00, 0.5333, 27.27, TRUE,  'SISMED',   '2026-10-01', '2026-10-02 02:00:00-05'),
(24, 44, 3,  20261001, 2,   80,   50,  200, 100,  70,  80, 0,  0,   0,  280.00, 0.9412, 34.29, FALSE, 'SISMED',   '2026-10-01', '2026-10-02 02:00:00-05'),
(25, 3,  14, 20261001, 8,  350,  200,  600, 250, 450, 400, 0,  0,   0,  182.00, 0.9600, 23.33, FALSE, 'SISMED',   '2026-10-01', '2026-10-02 02:00:00-05'),
-- Datos histÃ?ricos Sep 2026
(26, 1,  1,  20260901, 1,  802,  200, 1200, 300, 980, 600, 0,  0,   0,  360.90, 0.9700, 24.56, FALSE, 'SISMED',   '2026-09-01', '2026-09-02 02:00:00-05'),
(27, 6,  8,  20260901, 4, 1800,  500, 3000, 800,2900,2000,100, 0,   0,  270.00, 0.9900, 18.56, FALSE, 'SISMED',   '2026-09-01', '2026-09-02 02:00:00-05'),
(28, 20, 10, 20260901, 5,  120,   80,  300, 100, 180, 150, 0,  0,   0,  144.00, 0.9167, 20.00, FALSE, 'SISMED',   '2026-09-01', '2026-09-02 02:00:00-05'),
-- Datos histÃ?ricos 2025
(29, 1,  1,  20251101, 1,  950,  200, 1200, 300,1050, 600, 0,  0,   0,  427.50, 0.9800, 27.14, FALSE, 'SISMED',   '2025-11-01', '2025-11-02 02:00:00-05'),
(30, 4,  1,  20251101, 1,  380,  350,  600, 400, 220, 200, 0,  0,   0,10830.00, 0.9000, 51.90, FALSE, 'SISMED',   '2025-11-01', '2025-11-02 02:00:00-05'),
(31, 1,  3,  20251101, 2,  420,  200,  800, 300, 580, 400, 0,  0,   0,  189.00, 0.9500, 21.73, FALSE, 'SISMED',   '2025-11-01', '2025-11-02 02:00:00-05'),
(32, 45, 10, 20251101, 5,  200,  150,  500, 200, 300, 250, 0,  0,   0, 1360.00, 0.9500, 20.00, FALSE, 'SISMED',   '2025-11-01', '2025-11-02 02:00:00-05'),
-- Datos histÃ?ricos 2024
(33, 1,  1,  20241101, 1,  820,  200, 1200, 300, 980, 600, 0,  0,   0,  369.00, 0.9700, 25.19, FALSE, 'SISMED',   '2024-11-01', '2024-11-02 02:00:00-05'),
(34, 2,  1,  20241101, 1,  520,  150, 1000, 200, 880, 500, 0,  0,   0,  197.60, 0.9500, 17.73, FALSE, 'SISMED',   '2024-11-01', '2024-11-02 02:00:00-05'),
(35, 6,  8,  20241101, 4, 1600,  500, 3000, 800,2400,1800, 80, 0,   0,  240.00, 0.9900, 20.00, FALSE, 'SISMED',   '2024-11-01', '2024-11-02 02:00:00-05'),
(36, 9,  14, 20241101, 8,  110,   50,  300, 100, 190, 180, 8,  0,   0,  902.00, 0.9600, 17.37, FALSE, 'SISMED',   '2024-11-01', '2024-11-02 02:00:00-05');

SELECT setval('fact_stockmedicamentos_fact_sk_seq', (SELECT MAX(fact_sk) FROM Fact_StockMedicamentos));

-- ============================================================
-- 6. ETL_LOG
-- ============================================================
INSERT INTO ETL_Log (etl_log_sk, nombre_proceso, tipo_carga, tabla_destino, fuente_origen, usuario_proceso, mensaje, duracion_seg, fecha_inicio, fecha_fin, estado, registros_leidos, registros_insertados, registros_actualizados, registros_rechazados) VALUES
(1, 'ETL_SISMED_CARGA_MENSUAL', 'COMPLETA', 'Fact_StockMedicamentos', 'SISMED v2.6 â?? API REST', 'etl_service',
   'Carga mensual Noviembre 2026 completada. 36 registros insertados en Fact, 15 dimensiones actualizadas.', 142,
   '2026-11-02 01:00:00-05', '2026-11-02 01:02:22-05', 'COMPLETADO', 1250, 36, 15, 0),
(2, 'ETL_SISMED_CARGA_MENSUAL', 'COMPLETA', 'Fact_StockMedicamentos', 'SISMED v2.6 â?? API REST', 'etl_service',
   'Carga mensual Octubre 2026 completada sin errores.', 138,
   '2026-10-02 01:00:00-05', '2026-10-02 01:02:18-05', 'COMPLETADO', 1180, 25, 12, 0),
(3, 'ETL_SISMED_CARGA_MENSUAL', 'INCREMENTAL', 'Fact_StockMedicamentos', 'SISMED v2.6 â?? API REST', 'etl_service',
   'Carga incremental diaria 2026-11-15. Solo establecimientos con movimientos.', 28,
   '2026-11-15 01:00:00-05', '2026-11-15 01:00:28-05', 'COMPLETADO', 320, 8, 4, 0);

SELECT setval('etl_log_etl_log_sk_seq', (SELECT MAX(etl_log_sk) FROM ETL_Log));

COMMIT;

-- =============================================================================
-- FIN ARCHIVO 2 â?? Verificar con:
--   psql -U postgres -d abastiq_db -c "SELECT 'dim_medicamento', COUNT(*) FROM Dim_Medicamento UNION ALL SELECT 'dim_establecimiento', COUNT(*) FROM Dim_Establecimiento UNION ALL SELECT 'fact_stock', COUNT(*) FROM Fact_StockMedicamentos;"
-- Debe mostrar: 50 medicamentos, 20 establecimientos, 36 hechos.
-- =============================================================================
