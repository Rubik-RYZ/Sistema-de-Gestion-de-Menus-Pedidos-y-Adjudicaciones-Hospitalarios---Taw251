-- ============================================================
-- Script para PowerDesigner 16.4 (Reverse Engineer)
-- Las relaciones se crean con REFERENCES inline
-- ============================================================

CREATE TABLE UNIDAD_MEDIDA (
    id_unidad   INTEGER PRIMARY KEY,
    nombre      VARCHAR(30) NOT NULL,
    abreviatura VARCHAR(10) NOT NULL
);

CREATE TABLE CATEGORIA_PROVEEDOR (
    id_categoria INTEGER PRIMARY KEY,
    nombre       VARCHAR(30) NOT NULL
);

CREATE TABLE DIA_ENTREGA_CATEGORIA (
    id_dia_entrega INTEGER PRIMARY KEY,
    id_categoria   INTEGER NOT NULL REFERENCES CATEGORIA_PROVEEDOR(id_categoria),
    dia_semana     VARCHAR(3) NOT NULL
);

CREATE TABLE ALIMENTO (
    id_alimento              INTEGER PRIMARY KEY,
    codigo                   VARCHAR(20) NOT NULL UNIQUE,
    nombre                   VARCHAR(100) NOT NULL,
    id_unidad_racion         INTEGER NOT NULL REFERENCES UNIDAD_MEDIDA(id_unidad),
    gramos_por_unidad_racion DECIMAL(12,4) NOT NULL,
    id_unidad_compra         INTEGER NOT NULL REFERENCES UNIDAD_MEDIDA(id_unidad),
    gramos_por_unidad_compra DECIMAL(12,4) NOT NULL,
    multiplo_redondeo        DECIMAL(12,4) NOT NULL DEFAULT 1.0,
    id_categoria_proveedor   INTEGER NOT NULL REFERENCES CATEGORIA_PROVEEDOR(id_categoria),
    activo                   SMALLINT NOT NULL DEFAULT 1  -- BOOLEAN como SMALLINT
);

CREATE TABLE FACTOR_CORRECCION_ALIMENTO (
    id_factor    INTEGER PRIMARY KEY,
    id_alimento  INTEGER NOT NULL REFERENCES ALIMENTO(id_alimento),
    region       VARCHAR(10) NOT NULL,
    factor       DECIMAL(8,4) NOT NULL,
    CHECK (region IN ('ALTIPLANO','VALLE','LLANO'))
);

CREATE TABLE TIPO_DIETA (
    id_dieta     INTEGER PRIMARY KEY,
    nombre       VARCHAR(30) NOT NULL,
    descripcion  TEXT,
    activo       SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE TIEMPO_COMIDA (
    id_tiempo_comida INTEGER PRIMARY KEY,
    nombre           VARCHAR(30) NOT NULL,
    orden            INTEGER NOT NULL,
    activo           SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE CATEGORIA_PREPARACION (
    id_categoria_prep INTEGER PRIMARY KEY,
    nombre            VARCHAR(30) NOT NULL
);

CREATE TABLE PLAN_MENU (
    id_plan      INTEGER PRIMARY KEY,
    id_tipo_dieta INTEGER NOT NULL REFERENCES TIPO_DIETA(id_dieta),
    nombre       VARCHAR(100) NOT NULL,
    fecha_inicio DATE NOT NULL,
    n_semanas    INTEGER NOT NULL DEFAULT 4,
    recurrencia  INTEGER NOT NULL DEFAULT 1,
    activo       SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE COMENSAL_SEMANA (
    id_comensal_semana INTEGER PRIMARY KEY,
    id_plan            INTEGER NOT NULL REFERENCES PLAN_MENU(id_plan),
    numero_semana      INTEGER NOT NULL,
    n_comensales       INTEGER NOT NULL
);

CREATE TABLE SEMANA_MENU (
    id_semana_menu INTEGER PRIMARY KEY,
    id_plan        INTEGER NOT NULL REFERENCES PLAN_MENU(id_plan),
    numero_semana  INTEGER NOT NULL
);

CREATE TABLE DIA_MENU (
    id_dia_menu      INTEGER PRIMARY KEY,
    id_semana_menu   INTEGER NOT NULL REFERENCES SEMANA_MENU(id_semana_menu),
    dia_semana       INTEGER NOT NULL CHECK (dia_semana BETWEEN 1 AND 7)
);

CREATE TABLE ASIGNACION_TIEMPO_COMIDA (
    id_asignacion       INTEGER PRIMARY KEY,
    id_dia_menu         INTEGER NOT NULL REFERENCES DIA_MENU(id_dia_menu),
    id_tiempo_comida    INTEGER NOT NULL REFERENCES TIEMPO_COMIDA(id_tiempo_comida)
);

CREATE TABLE PREPARACION (
    id_preparacion      INTEGER PRIMARY KEY,
    id_asignacion       INTEGER NOT NULL REFERENCES ASIGNACION_TIEMPO_COMIDA(id_asignacion),
    id_categoria_prep   INTEGER NOT NULL REFERENCES CATEGORIA_PREPARACION(id_categoria_prep),
    nombre              VARCHAR(200) NOT NULL,
    orden               INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE INGREDIENTE_PREPARACION (
    id_ingrediente_prep   INTEGER PRIMARY KEY,
    id_preparacion        INTEGER NOT NULL REFERENCES PREPARACION(id_preparacion),
    id_alimento           INTEGER NOT NULL REFERENCES ALIMENTO(id_alimento),
    cantidad_por_comensal DECIMAL(12,4) NOT NULL,
    orden                 INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE CONTRATO (
    id_contrato            INTEGER PRIMARY KEY,
    id_categoria_proveedor INTEGER NOT NULL REFERENCES CATEGORIA_PROVEEDOR(id_categoria),
    nombre_proveedor       VARCHAR(100) NOT NULL,
    fecha_inicio           DATE NOT NULL,
    fecha_fin              DATE NOT NULL,
    activo                 SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE CONTRATO_ALIMENTO (
    id_contrato_alimento  INTEGER PRIMARY KEY,
    id_contrato           INTEGER NOT NULL REFERENCES CONTRATO(id_contrato),
    id_alimento           INTEGER NOT NULL REFERENCES ALIMENTO(id_alimento),
    cantidad_adjudicada   DECIMAL(12,4) NOT NULL,
    precio_unitario       DECIMAL(12,4) NOT NULL,
    saldo_arrastre        DECIMAL(12,4) NOT NULL DEFAULT 0.0
);

CREATE TABLE PEDIDO_SEMANAL (
    id_pedido_semanal     INTEGER PRIMARY KEY,
    id_plan               INTEGER NOT NULL REFERENCES PLAN_MENU(id_plan),
    id_categoria_proveedor INTEGER NOT NULL REFERENCES CATEGORIA_PROVEEDOR(id_categoria),
    numero_semana         INTEGER NOT NULL,
    fecha_generacion      DATE NOT NULL,
    estado                VARCHAR(20) NOT NULL DEFAULT 'BORRADOR'
);

CREATE TABLE DETALLE_PEDIDO_SEMANAL (
    id_detalle            INTEGER PRIMARY KEY,
    id_pedido_semanal     INTEGER NOT NULL REFERENCES PEDIDO_SEMANAL(id_pedido_semanal),
    id_contrato_alimento  INTEGER NOT NULL REFERENCES CONTRATO_ALIMENTO(id_contrato_alimento),
    dia_entrega           VARCHAR(3) NOT NULL,
    cantidad_solicitada   DECIMAL(12,4) NOT NULL,
    cantidad_recepcionada DECIMAL(12,4)
);

CREATE TABLE PEDIDO_DIARIO (
    id_pedido_diario  INTEGER PRIMARY KEY,
    id_plan           INTEGER NOT NULL REFERENCES PLAN_MENU(id_plan),
    numero_semana     INTEGER NOT NULL,
    dia_semana        INTEGER NOT NULL CHECK (dia_semana BETWEEN 1 AND 7),
    fecha             DATE NOT NULL,
    estado            VARCHAR(20) NOT NULL DEFAULT 'BORRADOR'
);

CREATE TABLE DETALLE_PEDIDO_DIARIO (
    id_detalle_diario   INTEGER PRIMARY KEY,
    id_pedido_diario    INTEGER NOT NULL REFERENCES PEDIDO_DIARIO(id_pedido_diario),
    id_alimento         INTEGER NOT NULL REFERENCES ALIMENTO(id_alimento),
    cantidad_calculada  DECIMAL(12,4) NOT NULL,
    cantidad_redondeada DECIMAL(12,4) NOT NULL,
    id_unidad_medida    INTEGER NOT NULL REFERENCES UNIDAD_MEDIDA(id_unidad)
);