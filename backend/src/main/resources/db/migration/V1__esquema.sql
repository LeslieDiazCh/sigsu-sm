-- SIGSU-SM · Esquema inicial
-- Regla general: lo que ya se usó en una solicitud no se borra, se desactiva (columna activo).

CREATE TABLE area (
    id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre  VARCHAR(120) NOT NULL,
    correo  VARCHAR(160) NULL,
    activo  BOOLEAN      NOT NULL DEFAULT TRUE,
    CONSTRAINT uk_area_nombre UNIQUE (nombre)
);

CREATE TABLE prioridad (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    codigo       VARCHAR(20) NOT NULL,
    nombre       VARCHAR(40) NOT NULL,
    color        VARCHAR(9)  NOT NULL,
    plazo_horas  INT         NOT NULL,
    orden        INT         NOT NULL,
    activo       BOOLEAN     NOT NULL DEFAULT TRUE,
    CONSTRAINT uk_prioridad_codigo UNIQUE (codigo)
);

-- Los 6 estados son fijos (reglas de negocio); solo se configura cómo se muestran.
CREATE TABLE estado_config (
    codigo       VARCHAR(20)  PRIMARY KEY,
    nombre       VARCHAR(40)  NOT NULL,
    descripcion  VARCHAR(255) NOT NULL,
    color        VARCHAR(9)   NOT NULL,
    orden        INT          NOT NULL
);

CREATE TABLE categoria (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre        VARCHAR(80)  NOT NULL,
    ejemplos      VARCHAR(255) NOT NULL,
    icono         VARCHAR(40)  NOT NULL,
    tipo          VARCHAR(20)  NOT NULL,          -- SERVICIO | CONSULTA
    area_id       BIGINT       NOT NULL,
    prioridad_id  BIGINT       NOT NULL,          -- prioridad sugerida por defecto
    activo        BOOLEAN      NOT NULL DEFAULT TRUE,
    CONSTRAINT uk_categoria_nombre UNIQUE (nombre),
    CONSTRAINT fk_categoria_area FOREIGN KEY (area_id) REFERENCES area (id),
    CONSTRAINT fk_categoria_prioridad FOREIGN KEY (prioridad_id) REFERENCES prioridad (id)
);

-- Árbol: SEDE → EDIFICIO → PISO → AMBIENTE
CREATE TABLE ubicacion (
    id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    padre_id  BIGINT       NULL,
    nivel     VARCHAR(20)  NOT NULL,
    nombre    VARCHAR(120) NOT NULL,
    activo    BOOLEAN      NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_ubicacion_padre FOREIGN KEY (padre_id) REFERENCES ubicacion (id)
);

CREATE TABLE usuario (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    correo               VARCHAR(160) NOT NULL,
    contrasena_hash      VARCHAR(100) NOT NULL,
    nombres              VARCHAR(80)  NOT NULL,
    apellidos            VARCHAR(80)  NOT NULL,
    rol                  VARCHAR(20)  NOT NULL,   -- SOLICITANTE | TECNICO | SUPERVISOR | ADMINISTRADOR
    tipo_solicitante     VARCHAR(30)  NULL,       -- ESTUDIANTE | DOCENTE | PERSONAL_ADMINISTRATIVO
    dependencia          VARCHAR(160) NULL,
    telefono             VARCHAR(30)  NULL,
    avatar_estilo        VARCHAR(30)  NOT NULL,
    avatar_semilla       VARCHAR(60)  NOT NULL,
    avatar_elegido       BOOLEAN      NOT NULL DEFAULT FALSE,
    estado               VARCHAR(30)  NOT NULL,   -- PENDIENTE_VERIFICACION | ACTIVO | INACTIVO
    contrasena_temporal  BOOLEAN      NOT NULL DEFAULT FALSE,
    intentos_fallidos    INT          NOT NULL DEFAULT 0,
    bloqueado_hasta      DATETIME     NULL,
    ultimo_acceso        DATETIME     NULL,
    creado_en            DATETIME     NOT NULL,
    CONSTRAINT uk_usuario_correo UNIQUE (correo)
);

CREATE TABLE usuario_area (
    usuario_id  BIGINT NOT NULL,
    area_id     BIGINT NOT NULL,
    PRIMARY KEY (usuario_id, area_id),
    CONSTRAINT fk_usuario_area_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    CONSTRAINT fk_usuario_area_area FOREIGN KEY (area_id) REFERENCES area (id)
);

-- Tokens de un solo uso (verificación de correo y recuperación). Se guarda solo su hash.
CREATE TABLE token_usuario (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id  BIGINT      NOT NULL,
    tipo        VARCHAR(20) NOT NULL,             -- VERIFICACION | RECUPERACION
    token_hash  CHAR(64)    NOT NULL,
    expira_en   DATETIME    NOT NULL,
    usado_en    DATETIME    NULL,
    CONSTRAINT uk_token_hash UNIQUE (token_hash),
    CONSTRAINT fk_token_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
);

-- Correlativo anual para el código SOL-AAAA-NNNNNN
CREATE TABLE secuencia_codigo (
    anio    INT PRIMARY KEY,
    ultimo  INT NOT NULL
);

CREATE TABLE solicitud (
    id                         BIGINT AUTO_INCREMENT PRIMARY KEY,
    codigo                     VARCHAR(20)   NOT NULL,
    solicitante_id             BIGINT        NOT NULL,
    categoria_id               BIGINT        NOT NULL,
    ubicacion_id               BIGINT        NOT NULL,
    referencia                 VARCHAR(160)  NULL,
    descripcion                VARCHAR(1000) NOT NULL,
    impide_uso                 BOOLEAN       NOT NULL DEFAULT FALSE,
    prioridad_id               BIGINT        NOT NULL,
    estado                     VARCHAR(20)   NOT NULL,
    tecnico_id                 BIGINT        NULL,
    indicaciones               VARCHAR(500)  NULL,
    nota_solucion              VARCHAR(1000) NULL,
    fecha_registro             DATETIME      NOT NULL,
    fecha_limite               DATETIME      NOT NULL,
    fecha_resolucion           DATETIME      NULL,
    fecha_cierre               DATETIME      NULL,
    motivo_cierre              VARCHAR(20)   NULL,   -- CONFIRMADA | AUTOMATICA | DUPLICADA | IMPROCEDENTE
    detalle_cierre             VARCHAR(500)  NULL,
    duplicada_de_id            BIGINT        NULL,
    calificacion               TINYINT       NULL,
    comentario_calificacion    VARCHAR(500)  NULL,
    reaperturas                INT           NOT NULL DEFAULT 0,
    aviso_por_vencer           BOOLEAN       NOT NULL DEFAULT FALSE,
    aviso_vencida              BOOLEAN       NOT NULL DEFAULT FALSE,
    actualizado_en             DATETIME      NOT NULL,
    version                    BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT uk_solicitud_codigo UNIQUE (codigo),
    CONSTRAINT fk_solicitud_solicitante FOREIGN KEY (solicitante_id) REFERENCES usuario (id),
    CONSTRAINT fk_solicitud_categoria FOREIGN KEY (categoria_id) REFERENCES categoria (id),
    CONSTRAINT fk_solicitud_ubicacion FOREIGN KEY (ubicacion_id) REFERENCES ubicacion (id),
    CONSTRAINT fk_solicitud_prioridad FOREIGN KEY (prioridad_id) REFERENCES prioridad (id),
    CONSTRAINT fk_solicitud_tecnico FOREIGN KEY (tecnico_id) REFERENCES usuario (id),
    CONSTRAINT fk_solicitud_duplicada FOREIGN KEY (duplicada_de_id) REFERENCES solicitud (id)
);

CREATE INDEX ix_solicitud_estado ON solicitud (estado);
CREATE INDEX ix_solicitud_tecnico ON solicitud (tecnico_id, estado);
CREATE INDEX ix_solicitud_solicitante ON solicitud (solicitante_id);
CREATE INDEX ix_solicitud_limite ON solicitud (fecha_limite);
CREATE INDEX ix_solicitud_duplicados ON solicitud (ubicacion_id, categoria_id, estado);

CREATE TABLE historial_estado (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    solicitud_id     BIGINT       NOT NULL,
    accion           VARCHAR(30)  NOT NULL,
    estado_anterior  VARCHAR(20)  NULL,
    estado_nuevo     VARCHAR(20)  NOT NULL,
    usuario_id       BIGINT       NULL,     -- NULL = acción automática del sistema
    motivo           VARCHAR(1000) NULL,
    fecha            DATETIME     NOT NULL,
    CONSTRAINT fk_historial_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitud (id),
    CONSTRAINT fk_historial_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
);
CREATE INDEX ix_historial_solicitud ON historial_estado (solicitud_id, fecha);

CREATE TABLE comentario (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    solicitud_id  BIGINT        NOT NULL,
    autor_id      BIGINT        NOT NULL,
    texto         VARCHAR(1000) NOT NULL,
    interno       BOOLEAN       NOT NULL DEFAULT FALSE,
    fecha         DATETIME      NOT NULL,
    CONSTRAINT fk_comentario_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitud (id),
    CONSTRAINT fk_comentario_autor FOREIGN KEY (autor_id) REFERENCES usuario (id)
);
CREATE INDEX ix_comentario_solicitud ON comentario (solicitud_id, fecha);

CREATE TABLE evidencia (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    solicitud_id     BIGINT       NOT NULL,
    autor_id         BIGINT       NOT NULL,
    nombre_original  VARCHAR(200) NOT NULL,
    ruta             VARCHAR(255) NOT NULL,
    tipo_contenido   VARCHAR(60)  NOT NULL,
    tamano           BIGINT       NOT NULL,
    fecha            DATETIME     NOT NULL,
    CONSTRAINT fk_evidencia_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitud (id),
    CONSTRAINT fk_evidencia_autor FOREIGN KEY (autor_id) REFERENCES usuario (id)
);

CREATE TABLE seguidor (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    solicitud_id  BIGINT   NOT NULL,
    usuario_id    BIGINT   NOT NULL,
    desde         DATETIME NOT NULL,
    CONSTRAINT uk_seguidor UNIQUE (solicitud_id, usuario_id),
    CONSTRAINT fk_seguidor_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitud (id),
    CONSTRAINT fk_seguidor_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
);

CREATE TABLE notificacion (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id  BIGINT       NOT NULL,
    titulo      VARCHAR(160) NOT NULL,
    mensaje     VARCHAR(500) NOT NULL,
    enlace      VARCHAR(255) NULL,
    leida       BOOLEAN      NOT NULL DEFAULT FALSE,
    fecha       DATETIME     NOT NULL,
    CONSTRAINT fk_notificacion_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
);
CREATE INDEX ix_notificacion_usuario ON notificacion (usuario_id, leida, fecha);

CREATE TABLE auditoria (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id  BIGINT        NULL,
    accion      VARCHAR(60)   NOT NULL,
    entidad     VARCHAR(60)   NULL,
    entidad_id  VARCHAR(60)   NULL,
    detalle     VARCHAR(1000) NULL,
    ip          VARCHAR(60)   NULL,
    fecha       DATETIME      NOT NULL
);
CREATE INDEX ix_auditoria_fecha ON auditoria (fecha);

CREATE TABLE configuracion (
    clave        VARCHAR(60)  PRIMARY KEY,
    valor        VARCHAR(255) NOT NULL,
    descripcion  VARCHAR(255) NOT NULL
);
