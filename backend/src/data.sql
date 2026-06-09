            -- =========================================================
            -- Modelo relacional para PostgreSQL 9.x
            -- Listo para importar en PowerDesigner 16.5
            -- =========================================================

            BEGIN;

            -- =========================
            -- GRUPO 1 - Catálogo base
            -- =========================

            CREATE TABLE unidad_medida (
                id           SERIAL PRIMARY KEY,
                nombre       VARCHAR(50) NOT NULL UNIQUE,
                simbolo      VARCHAR(10)
            );

            CREATE TABLE categoria_alimento (
                id           SERIAL PRIMARY KEY,
                nombre       VARCHAR(100) NOT NULL UNIQUE
            );

            CREATE TABLE alimento (
                id               SERIAL PRIMARY KEY,
                codigo           VARCHAR(20)  NOT NULL UNIQUE,
                nombre           VARCHAR(255) NOT NULL,
                categoria_id     INTEGER NULL,
                costo_vigente_bs DECIMAL(12,2) NULL,
                activo           BOOLEAN NOT NULL DEFAULT TRUE
            );

            CREATE TABLE alimento_um (
                id                SERIAL PRIMARY KEY,
                alimento_id       INTEGER NOT NULL,
                um_id             INTEGER NOT NULL,
                tipo_uso          VARCHAR(20) NOT NULL,
                factor            DECIMAL(12,4) NOT NULL,
                nombre_porcion    VARCHAR(100) NULL,

                CONSTRAINT ck_alimento_um_tipo_uso
                    CHECK (tipo_uso IN ('RACION', 'DIA', 'COMPRA', 'ADICIONAL'))
            );

            -- =========================
            -- GRUPO 2 - Catálogos del menú
            -- =========================

            CREATE TABLE tipo_dieta (
                id          SERIAL PRIMARY KEY,
                nombre      VARCHAR(100) NOT NULL UNIQUE,
                descripcion TEXT NULL
            );

            CREATE TABLE tiempo_comida (
                id      SERIAL PRIMARY KEY,
                nombre  VARCHAR(100) NOT NULL UNIQUE,
                orden   SMALLINT NOT NULL
            );

            CREATE TABLE categoria_preparacion (
                id      SERIAL PRIMARY KEY,
                nombre  VARCHAR(100) NOT NULL UNIQUE
            );

            -- =========================
            -- GRUPO 3 - Preparaciones
            -- =========================

            CREATE TABLE preparacion (
                id               SERIAL PRIMARY KEY,
                nombre           VARCHAR(255) NOT NULL,
                categoria_prep_id INTEGER NULL,
                activo           BOOLEAN NOT NULL DEFAULT TRUE
            );

            CREATE TABLE preparacion_alimento (
                preparacion_id           INTEGER NOT NULL,
                alimento_id              INTEGER NOT NULL,
                cantidad_porcion_default DECIMAL(10,4) NULL,
                orden                    SMALLINT NOT NULL DEFAULT 1,

                CONSTRAINT pk_preparacion_alimento PRIMARY KEY (preparacion_id, alimento_id)
            );

            -- =========================
            -- GRUPO 4 - Planificación del menú
            -- =========================

            CREATE TABLE plan_menu (
                id             SERIAL PRIMARY KEY,
                nombre         VARCHAR(255) NOT NULL,
                tipo_dieta_id  INTEGER NOT NULL,
                fecha_inicio   DATE NOT NULL,
                n_semanas      SMALLINT NOT NULL DEFAULT 4,
                recurrencia    SMALLINT NOT NULL DEFAULT 1,
                activo         BOOLEAN NOT NULL DEFAULT TRUE
            );

            CREATE TABLE elemento_menu (
                id                 SERIAL PRIMARY KEY,
                plan_menu_id       INTEGER NOT NULL,
                numero_semana      SMALLINT NOT NULL,
                dia_semana         SMALLINT NOT NULL,
                tiempo_comida_id   INTEGER NOT NULL,
                preparacion_id     INTEGER NULL,
                nombre_preparacion VARCHAR(255) NOT NULL,
                categoria_prep_id  INTEGER NULL,
                comensales         INTEGER NOT NULL,
                orden              SMALLINT NOT NULL DEFAULT 1,

                CONSTRAINT uq_elemento_menu UNIQUE
                    (plan_menu_id, numero_semana, dia_semana, tiempo_comida_id, orden),

                CONSTRAINT ck_elemento_menu_dia_semana
                    CHECK (dia_semana BETWEEN 1 AND 7)
            );

            CREATE TABLE elemento_menu_alimento (
                id               SERIAL PRIMARY KEY,
                elemento_menu_id  INTEGER NOT NULL,
                alimento_id       INTEGER NOT NULL,
                cantidad_porcion  DECIMAL(12,4) NOT NULL,
                orden             SMALLINT NOT NULL DEFAULT 1
            );

            -- =========================
            -- GRUPO 5 - Contratos
            -- =========================

            CREATE TABLE tipo_contrato (
                id      SERIAL PRIMARY KEY,
                nombre  VARCHAR(100) NOT NULL UNIQUE
            );

            CREATE TABLE dia_entrega_tipo_contrato (
                tipo_contrato_id INTEGER NOT NULL,
                dia_semana       SMALLINT NOT NULL,

                CONSTRAINT pk_dia_entrega_tipo_contrato PRIMARY KEY (tipo_contrato_id, dia_semana),
                CONSTRAINT ck_dia_entrega_tipo_contrato_dia_semana
                    CHECK (dia_semana BETWEEN 1 AND 7)
            );

            CREATE TABLE contrato (
                id               SERIAL PRIMARY KEY,
                tipo_contrato_id  INTEGER NOT NULL,
                nombre_proveedor  VARCHAR(255) NOT NULL,
                fecha_inicio      DATE NOT NULL,
                fecha_fin         DATE NOT NULL
            );

            CREATE TABLE contrato_item (
                id                    SERIAL PRIMARY KEY,
                contrato_id           INTEGER NOT NULL,
                alimento_id           INTEGER NOT NULL,
                cantidad_adjudicada   DECIMAL(12,4) NOT NULL,
                precio_unitario_bs    DECIMAL(12,2) NOT NULL,
                saldo_arrastre        DECIMAL(12,4) NOT NULL DEFAULT 0,

                CONSTRAINT uq_contrato_item UNIQUE (contrato_id, alimento_id)
            );

            -- =========================
            -- GRUPO 6 - Pedidos semanales
            -- =========================

            CREATE TABLE pedido_semanal (
                id               SERIAL PRIMARY KEY,
                plan_menu_id     INTEGER NOT NULL,
                contrato_id      INTEGER NOT NULL,
                numero_semana    SMALLINT NOT NULL,
                fecha_generacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                estado           VARCHAR(20) NOT NULL DEFAULT 'BORRADOR',

                CONSTRAINT ck_pedido_semanal_estado
                    CHECK (estado IN ('BORRADOR', 'EMITIDO'))
            );

            CREATE TABLE pedido_semanal_detalle (
                id                    SERIAL PRIMARY KEY,
                pedido_semanal_id      INTEGER NOT NULL,
                contrato_item_id       INTEGER NOT NULL,
                dia_entrega            SMALLINT NOT NULL,
                cantidad_solicitada    DECIMAL(12,4) NOT NULL,

                CONSTRAINT uq_pedido_semanal_detalle UNIQUE
                    (pedido_semanal_id, contrato_item_id, dia_entrega),

                CONSTRAINT ck_pedido_semanal_detalle_dia_entrega
                    CHECK (dia_entrega BETWEEN 1 AND 7)
            );

            -- =========================
            -- GRUPO 7 - Sistema
            -- =========================

            CREATE TABLE usuario (
                id            SERIAL PRIMARY KEY,
                nombre        VARCHAR(255) NOT NULL,
                rol           VARCHAR(50) NOT NULL DEFAULT 'NUTRICIONISTA',

                email         VARCHAR(255) NOT NULL UNIQUE,
                confirmado    BOOLEAN NOT NULL DEFAULT FALSE,
                token         VARCHAR(255) NULL,
                
                password_hash VARCHAR(255) NOT NULL,
                activo        BOOLEAN NOT NULL DEFAULT TRUE,
                created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                
                CONSTRAINT ck_usuario_rol CHECK (rol IN ('NUTRICIONISTA', 'ADMIN'))
            );

            CREATE TABLE log_acceso (
                id           SERIAL PRIMARY KEY,
                usuario_id   INTEGER NOT NULL,
                direccion_ip  INET NOT NULL,
                evento       VARCHAR(10) NOT NULL,
                browser      TEXT NOT NULL,
                fecha_hora   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

                CONSTRAINT ck_log_acceso_evento
                    CHECK (evento IN ('INGRESO', 'SALIDA'))
            );

            -- =========================================================
            -- FOREIGN KEYS
            -- =========================================================

            ALTER TABLE alimento
                ADD CONSTRAINT fk_alimento_categoria
                FOREIGN KEY (categoria_id)
                REFERENCES categoria_alimento(id)
                ON UPDATE CASCADE
                ON DELETE SET NULL;

            ALTER TABLE alimento_um
                ADD CONSTRAINT fk_alimento_um_alimento
                FOREIGN KEY (alimento_id)
                REFERENCES alimento(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE alimento_um
                ADD CONSTRAINT fk_alimento_um_unidad_medida
                FOREIGN KEY (um_id)
                REFERENCES unidad_medida(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE preparacion
                ADD CONSTRAINT fk_preparacion_categoria
                FOREIGN KEY (categoria_prep_id)
                REFERENCES categoria_preparacion(id)
                ON UPDATE CASCADE
                ON DELETE SET NULL;

            ALTER TABLE preparacion_alimento
                ADD CONSTRAINT fk_preparacion_alimento_preparacion
                FOREIGN KEY (preparacion_id)
                REFERENCES preparacion(id)
                ON UPDATE CASCADE
                ON DELETE CASCADE;

            ALTER TABLE preparacion_alimento
                ADD CONSTRAINT fk_preparacion_alimento_alimento
                FOREIGN KEY (alimento_id)
                REFERENCES alimento(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE plan_menu
                ADD CONSTRAINT fk_plan_menu_tipo_dieta
                FOREIGN KEY (tipo_dieta_id)
                REFERENCES tipo_dieta(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE elemento_menu
                ADD CONSTRAINT fk_elemento_menu_plan_menu
                FOREIGN KEY (plan_menu_id)
                REFERENCES plan_menu(id)
                ON UPDATE CASCADE
                ON DELETE CASCADE;

            ALTER TABLE elemento_menu
                ADD CONSTRAINT fk_elemento_menu_tiempo_comida
                FOREIGN KEY (tiempo_comida_id)
                REFERENCES tiempo_comida(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE elemento_menu
                ADD CONSTRAINT fk_elemento_menu_preparacion
                FOREIGN KEY (preparacion_id)
                REFERENCES preparacion(id)
                ON UPDATE CASCADE
                ON DELETE SET NULL;

            ALTER TABLE elemento_menu
                ADD CONSTRAINT fk_elemento_menu_categoria_prep
                FOREIGN KEY (categoria_prep_id)
                REFERENCES categoria_preparacion(id)
                ON UPDATE CASCADE
                ON DELETE SET NULL;

            ALTER TABLE elemento_menu_alimento
                ADD CONSTRAINT fk_elemento_menu_alimento_elemento
                FOREIGN KEY (elemento_menu_id)
                REFERENCES elemento_menu(id)
                ON UPDATE CASCADE
                ON DELETE CASCADE;

            ALTER TABLE elemento_menu_alimento
                ADD CONSTRAINT fk_elemento_menu_alimento_alimento
                FOREIGN KEY (alimento_id)
                REFERENCES alimento(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE dia_entrega_tipo_contrato
                ADD CONSTRAINT fk_dia_entrega_tipo_contrato_tipo
                FOREIGN KEY (tipo_contrato_id)
                REFERENCES tipo_contrato(id)
                ON UPDATE CASCADE
                ON DELETE CASCADE;

            ALTER TABLE contrato
                ADD CONSTRAINT fk_contrato_tipo_contrato
                FOREIGN KEY (tipo_contrato_id)
                REFERENCES tipo_contrato(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE contrato_item
                ADD CONSTRAINT fk_contrato_item_contrato
                FOREIGN KEY (contrato_id)
                REFERENCES contrato(id)
                ON UPDATE CASCADE
                ON DELETE CASCADE;

            ALTER TABLE contrato_item
                ADD CONSTRAINT fk_contrato_item_alimento
                FOREIGN KEY (alimento_id)
                REFERENCES alimento(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE pedido_semanal
                ADD CONSTRAINT fk_pedido_semanal_plan_menu
                FOREIGN KEY (plan_menu_id)
                REFERENCES plan_menu(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE pedido_semanal
                ADD CONSTRAINT fk_pedido_semanal_contrato
                FOREIGN KEY (contrato_id)
                REFERENCES contrato(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE pedido_semanal_detalle
                ADD CONSTRAINT fk_pedido_semanal_detalle_pedido
                FOREIGN KEY (pedido_semanal_id)
                REFERENCES pedido_semanal(id)
                ON UPDATE CASCADE
                ON DELETE CASCADE;

            ALTER TABLE pedido_semanal_detalle
                ADD CONSTRAINT fk_pedido_semanal_detalle_contrato_item
                FOREIGN KEY (contrato_item_id)
                REFERENCES contrato_item(id)
                ON UPDATE CASCADE
                ON DELETE RESTRICT;

            ALTER TABLE log_acceso
                ADD CONSTRAINT fk_log_acceso_usuario
                FOREIGN KEY (usuario_id)
                REFERENCES usuario(id)
                ON UPDATE CASCADE
                ON DELETE CASCADE;

            -- =========================================================
            -- Índices recomendados para FKs
            -- =========================================================

            CREATE INDEX idx_alimento_categoria_id                ON alimento(categoria_id);
            CREATE INDEX idx_alimento_um_alimento_id              ON alimento_um(alimento_id);
            CREATE INDEX idx_alimento_um_um_id                    ON alimento_um(um_id);
            CREATE INDEX idx_preparacion_categoria_prep_id        ON preparacion(categoria_prep_id);
            CREATE INDEX idx_preparacion_alimento_alimento_id     ON preparacion_alimento(alimento_id);
            CREATE INDEX idx_plan_menu_tipo_dieta_id              ON plan_menu(tipo_dieta_id);
            CREATE INDEX idx_elemento_menu_plan_menu_id           ON elemento_menu(plan_menu_id);
            CREATE INDEX idx_elemento_menu_tiempo_comida_id       ON elemento_menu(tiempo_comida_id);
            CREATE INDEX idx_elemento_menu_preparacion_id         ON elemento_menu(preparacion_id);
            CREATE INDEX idx_elemento_menu_categoria_prep_id      ON elemento_menu(categoria_prep_id);
            CREATE INDEX idx_elemento_menu_alimento_elemento_id    ON elemento_menu_alimento(elemento_menu_id);
            CREATE INDEX idx_elemento_menu_alimento_alimento_id    ON elemento_menu_alimento(alimento_id);
            CREATE INDEX idx_dia_entrega_tipo_contrato_tipo_id     ON dia_entrega_tipo_contrato(tipo_contrato_id);
            CREATE INDEX idx_contrato_tipo_contrato_id             ON contrato(tipo_contrato_id);
            CREATE INDEX idx_contrato_item_contrato_id             ON contrato_item(contrato_id);
            CREATE INDEX idx_contrato_item_alimento_id             ON contrato_item(alimento_id);
            CREATE INDEX idx_pedido_semanal_plan_menu_id           ON pedido_semanal(plan_menu_id);
            CREATE INDEX idx_pedido_semanal_contrato_id            ON pedido_semanal(contrato_id);
            CREATE INDEX idx_pedido_semanal_detalle_pedido_id      ON pedido_semanal_detalle(pedido_semanal_id);
            CREATE INDEX idx_pedido_semanal_detalle_contrato_item  ON pedido_semanal_detalle(contrato_item_id);
            CREATE INDEX idx_log_acceso_usuario_id                 ON log_acceso(usuario_id);

            COMMIT;