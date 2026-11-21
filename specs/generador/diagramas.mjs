// Diagramas de arquitectura y diseño en alta definición (Mermaid renderizado en Edge a 3x).
// Uso: npm run diagramas  →  specs/generador/diagramas/*.png
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const AQUI = dirname(fileURLToPath(import.meta.url))
const SALIDA = join(AQUI, 'diagramas')
mkdirSync(SALIDA, { recursive: true })

// Paleta del proyecto: rellenos pastel con bordes saturados
const ESTILOS = `
  classDef violeta fill:#EDE9FF,stroke:#6D5DFC,stroke-width:2px,color:#1F1B3D
  classDef azul fill:#DCEBFF,stroke:#2F7BEA,stroke-width:2px,color:#10233F
  classDef menta fill:#D8F5E8,stroke:#14A06B,stroke-width:2px,color:#0D3324
  classDef ambar fill:#FFF0D2,stroke:#E39B10,stroke-width:2px,color:#3D2A05
  classDef rosa fill:#FDE3EF,stroke:#DB3F86,stroke-width:2px,color:#3F0F25
  classDef marino fill:#1B3358,stroke:#1B3358,stroke-width:2px,color:#FFFFFF
  classDef dorado fill:#F6ECD7,stroke:#B8903F,stroke-width:2px,color:#3A2A0B
  classDef gris fill:#F1F1F5,stroke:#9C99AE,stroke-width:1.5px,color:#2F2D3A,stroke-dasharray:6 4
`

const D = {}

D['dg-01-contexto'] = `flowchart LR
  subgraph SOL["Solicitantes"]
    direction TB
    E["Estudiante"]:::violeta
    DO["Docente"]:::violeta
    PA["Personal administrativo"]:::violeta
  end
  T["Técnico"]:::azul
  S["Supervisor"]:::ambar
  A["Administrador"]:::rosa
  SIS(["<b>SIGSU-SM</b><br/>Gestión integral de<br/>servicios universitarios"]):::marino
  C["Correo institucional<br/>(SMTP)"]:::menta
  SOL -- "Registran solicitudes y<br/>consultas, confirman la solución" --> SIS
  T -- "Atiende y resuelve" --> SIS
  S -- "Evalúa, prioriza,<br/>asigna y mide" --> SIS
  A -- "Configura usuarios<br/>y catálogos" --> SIS
  SIS -- "Verificación, recuperación<br/>y avisos" --> C
${ESTILOS}`

D['dg-02-arquitectura'] = `flowchart TB
  U["Usuarios · 4 roles<br/>navegador de escritorio o celular"]:::violeta
  SPA["Frontend React 19 + Vite<br/>SPA · React Router 7 · fetch"]:::violeta
  subgraph SV["Servidor Spring Boot"]
    direction LR
    SEC["Spring Security<br/>JWT en cookie HttpOnly"]:::azul
    API["API REST por capas<br/>63 endpoints · /api/v1"]:::azul
  end
  DB[("MySQL 8.4<br/>17 tablas · Flyway")]:::menta
  FS[("Evidencias<br/>archivos adjuntos")]:::menta
  MAIL["Servidor de correo<br/>SMTP · Mailpit en desarrollo"]:::ambar
  TR["<b>Transversal</b>   Git y ramas  ·  Docker  ·  CI/CD  ·  Cloud  ·  Logs, métricas y trazas"]:::dorado
  U --> SPA
  SPA -- "HTTPS · JSON" --> SEC
  SEC --> API
  API -- "JPA / Hibernate" --> DB
  API --> FS
  API -- "SMTP" --> MAIL
  FS ~~~ TR
${ESTILOS}`

D['dg-03-capas'] = `flowchart TB
  REQ(["Petición HTTP · JSON · cookie de sesión"]):::gris
  C["<b>api</b> · Controladores REST<br/>@RestController · rutas y códigos HTTP<br/>DTO record + Bean Validation (@Valid)"]:::violeta
  S["<b>aplicacion</b> · Servicios<br/>@Service @Transactional<br/>casos de uso, permisos por rol y propiedad"]:::azul
  D["<b>dominio</b> · Entidades y reglas<br/>@Entity Solicitud, Usuario, Categoría…<br/>MaquinaEstados: 8 transiciones"]:::ambar
  R["<b>datos</b> · Repositorios<br/>Spring Data JPA · JpaRepository"]:::menta
  DB[("MySQL 8.4")]:::menta
  EV["Eventos de dominio<br/>notificaciones en la app y por correo"]:::rosa
  ERR["ManejadorErrores<br/>Problem Details · 400, 403, 404, 409<br/>con traceId"]:::rosa
  REQ --> C --> S --> D
  S --> R --> DB
  S -. "publica" .-> EV
  C -. "excepciones" .-> ERR
${ESTILOS}`

D['dg-04-modulos'] = `flowchart LR
  AUTH["auth<br/>5 clases · 7 endpoints"]:::violeta
  USR["usuarios<br/>14 clases · 11 endpoints"]:::violeta
  CAT["catalogos<br/>20 clases · 24 endpoints"]:::azul
  SOL["solicitudes<br/>32 clases · 14 endpoints"]:::marino
  NOT["notificaciones<br/>8 clases · 3 endpoints"]:::ambar
  IND["indicadores<br/>4 clases · 1 endpoint"]:::menta
  AUD["auditoria<br/>4 clases · 2 endpoints"]:::rosa
  ASI["asistente<br/>7 clases · 1 endpoint"]:::dorado
  COM["comun<br/>seguridad, errores, correo,<br/>archivos, configuración"]:::gris
  AUTH --> USR
  SOL --> CAT
  SOL --> USR
  SOL -- "eventos" --> NOT
  IND -- "lee" --> SOL
  ASI -- "consulta con los permisos del usuario" --> SOL
  USR -- "carga de trabajo" --> SOL
  AUD -. "registra acciones" .- USR
  AUD -. "registra acciones" .- CAT
${ESTILOS}`

D['dg-05-frontend'] = `flowchart TB
  MAIN["main.jsx"]:::gris
  APP["App.jsx<br/>React Router · 40 rutas · guardas por rol"]:::violeta
  PROV["Contextos<br/>SesionProvider · ToastProvider"]:::violeta
  subgraph LAY["Layouts"]
    L1["AccesoLayout<br/>login, registro, recuperación"]:::azul
    L2["AppLayout<br/>menú lateral, barra, notificaciones"]:::azul
  end
  subgraph FEA["features · vistas"]
    F1["auth"]:::ambar
    F2["solicitudes"]:::ambar
    F3["gestion"]:::ambar
    F4["admin"]:::ambar
    F5["perfil · notificaciones · errores"]:::ambar
  end
  subgraph UI["components/ui"]
    U1["Boton · Campo · Modal · Toast"]:::rosa
    U2["Insignias · LineaTiempo · Navegacion · Estados"]:::rosa
  end
  HK["hooks<br/>useCarga · useCatalogos"]:::menta
  CLI["api/cliente.js<br/>fetch + ApiError"]:::menta
  BE(["API REST /api/v1"]):::marino
  MAIN --> PROV --> APP --> L1 & L2
  L1 --> F1
  L2 --> F2 & F3 & F4 & F5
  FEA --> UI
  FEA --> HK --> CLI --> BE
${ESTILOS}`

D['dg-06-entidad-relacion'] = `erDiagram
  USUARIO ||--o{ SOLICITUD : "registra"
  USUARIO |o--o{ SOLICITUD : "atiende (técnico)"
  CATEGORIA ||--o{ SOLICITUD : "clasifica"
  UBICACION ||--o{ SOLICITUD : "ocurre en"
  PRIORIDAD ||--o{ SOLICITUD : "define plazo"
  SOLICITUD ||--o{ HISTORIAL_ESTADO : "registra transiciones"
  SOLICITUD ||--o{ COMENTARIO : "tiene"
  SOLICITUD ||--o{ EVIDENCIA : "adjunta"
  EVIDENCIA ||--|| ARCHIVO : "guarda su contenido en"
  SOLICITUD ||--o{ SEGUIDOR : "es seguida por"
  SOLICITUD |o--o{ SOLICITUD : "duplicada de"
  AREA ||--o{ CATEGORIA : "es responsable de"
  PRIORIDAD ||--o{ CATEGORIA : "sugerida para"
  UBICACION |o--o{ UBICACION : "contiene"
  USUARIO ||--o{ USUARIO_AREA : "pertenece"
  AREA ||--o{ USUARIO_AREA : "agrupa"
  USUARIO ||--o{ HISTORIAL_ESTADO : "ejecuta"
  USUARIO ||--o{ COMENTARIO : "escribe"
  USUARIO ||--o{ NOTIFICACION : "recibe"
  USUARIO ||--o{ TOKEN_USUARIO : "usa"
  USUARIO |o--o{ AUDITORIA : "genera"
  SOLICITUD {
    bigint id PK
    varchar codigo UK
    bigint solicitante_id FK
    bigint categoria_id FK
    bigint ubicacion_id FK
    bigint prioridad_id FK
    bigint tecnico_id FK
    varchar descripcion
    varchar estado
    datetime fecha_registro
    datetime fecha_limite
    tinyint calificacion
    bigint version
  }
  USUARIO {
    bigint id PK
    varchar correo UK
    varchar contrasena_hash
    varchar nombres
    varchar apellidos
    varchar rol
    varchar tipo_solicitante
    varchar estado
  }
  CATEGORIA {
    bigint id PK
    varchar nombre
    varchar tipo
    bigint area_id FK
    bigint prioridad_id FK
  }
  AREA {
    bigint id PK
    varchar nombre
    varchar correo
  }
  PRIORIDAD {
    bigint id PK
    varchar nombre
    int plazo_horas
  }
  UBICACION {
    bigint id PK
    bigint padre_id FK
    varchar nivel
    varchar nombre
  }
  HISTORIAL_ESTADO {
    bigint id PK
    bigint solicitud_id FK
    varchar estado_anterior
    varchar estado_nuevo
    bigint usuario_id FK
    datetime fecha
  }
  COMENTARIO {
    bigint id PK
    bigint solicitud_id FK
    bigint autor_id FK
    boolean interno
  }
  EVIDENCIA {
    bigint id PK
    bigint solicitud_id FK
    varchar ruta
    varchar tipo_contenido
    bigint tamano
  }
  ARCHIVO {
    varchar ruta PK
    longblob contenido
  }
  NOTIFICACION {
    bigint id PK
    bigint usuario_id FK
    boolean leida
  }
`

D['dg-07-estados'] = `stateDiagram-v2
  direction TB
  [*] --> Registrada: Solicitante registra
  Registrada --> EnEvaluacion: Evaluar · Supervisor
  EnEvaluacion --> Asignada: Asignar técnico · Supervisor
  EnEvaluacion --> Cerrada: Cerrar duplicada o improcedente · Supervisor
  Asignada --> EnAtencion: Iniciar · Técnico
  Asignada --> EnEvaluacion: Devolver · Técnico
  EnAtencion --> Resuelta: Resolver con nota · Técnico
  Resuelta --> Cerrada: Confirmar y calificar · Solicitante
  Resuelta --> EnAtencion: Rechazar solución · Solicitante
  Resuelta --> Cerrada: Sin respuesta en 3 días hábiles · Sistema
  Cerrada --> [*]
  EnEvaluacion: En evaluación
  EnAtencion: En atención
  classDef reg fill:#DCEBFF,stroke:#2F7BEA,stroke-width:2px,color:#10233F
  classDef eva fill:#FFF0D2,stroke:#E39B10,stroke-width:2px,color:#3D2A05
  classDef asg fill:#EDE9FF,stroke:#6D5DFC,stroke-width:2px,color:#1F1B3D
  classDef ate fill:#FDE3EF,stroke:#DB3F86,stroke-width:2px,color:#3F0F25
  classDef res fill:#D8F5E8,stroke:#14A06B,stroke-width:2px,color:#0D3324
  classDef cer fill:#1B3358,stroke:#1B3358,stroke-width:2px,color:#FFFFFF
  class Registrada reg
  class EnEvaluacion eva
  class Asignada asg
  class EnAtencion ate
  class Resuelta res
  class Cerrada cer
`

D['dg-08-flujo-demo'] = `sequenceDiagram
  autonumber
  actor SO as Solicitante
  actor SU as Supervisor
  participant FE as React
  participant API as API Spring Boot
  participant DB as MySQL
  rect rgb(237, 233, 255)
  SO->>FE: Ingresa correo y contraseña
  FE->>API: POST /auth/login
  API->>DB: Busca usuario y verifica BCrypt
  API-->>FE: 200 · Set-Cookie SIGSU_SESION (JWT HttpOnly)
  end
  rect rgb(220, 235, 255)
  SO->>FE: Completa el formulario de 3 pasos
  FE->>FE: Valida campos y archivos
  FE->>API: POST /solicitudes (JSON) + evidencias
  API->>API: @Valid · reglas · código SOL-AAAA-NNNNNN
  API->>DB: INSERT solicitud e historial (Registrada)
  API-->>FE: 201 Created · Location
  end
  rect rgb(216, 245, 232)
  SO->>FE: Abre Mis solicitudes y el detalle
  FE->>API: GET /solicitudes/{codigo}
  API->>DB: SELECT con historial, comentarios y evidencias
  API-->>FE: 200 · detalle y línea de tiempo
  end
  rect rgb(255, 240, 210)
  SU->>FE: Evalúa, prioriza y asigna técnico
  FE->>API: POST /solicitudes/{codigo}/transiciones
  API->>API: MaquinaEstados valida rol y estado
  API->>DB: UPDATE estado + INSERT historial
  API-->>FE: 200 · nuevo estado
  API--)SO: Notificación en la app y correo
  end
`

D['dg-09-autenticacion'] = `sequenceDiagram
  autonumber
  participant N as Navegador
  participant F as Filtros de Spring Security
  participant C as Controlador
  participant S as Servicio
  N->>F: Petición con cookie SIGSU_SESION
  F->>F: CookieTokenResolver extrae el JWT
  F->>F: Verifica firma HS256 y expiración (8 h)
  alt Token válido
    F->>C: Usuario autenticado y su rol
    C->>S: Caso de uso
    S->>S: Verifica rol y propiedad del recurso
    alt Permitido
      S-->>N: 200 / 201 con los datos
    else Rol no autorizado
      S-->>N: 403 Prohibido
    else Recurso ajeno
      S-->>N: 404 No encontrado
    end
  else Sin token o vencido
    F-->>N: 401 · el frontend redirige al login
  end
`

D['dg-10-casos-uso'] = `flowchart LR
  SO["Solicitante"]:::violeta
  TE["Técnico"]:::azul
  SU["Supervisor"]:::ambar
  AD["Administrador"]:::rosa
  TO["Todos los roles"]:::gris2
  SO --> SO1(["Registrar solicitud o consulta"]):::violeta
  SO --> SO2(["Seguir el avance"]):::violeta
  SO --> SO3(["Confirmar o rechazar la solución"]):::violeta
  TE --> TE1(["Iniciar la atención"]):::azul
  TE --> TE2(["Resolver con nota de solución"]):::azul
  TE --> TE3(["Devolver al supervisor"]):::azul
  SU --> SU1(["Evaluar y priorizar"]):::ambar
  SU --> SU2(["Asignar o reasignar técnico"]):::ambar
  SU --> SU3(["Ver dashboard e indicadores"]):::ambar
  AD --> AD1(["Gestionar usuarios y roles"]):::rosa
  AD --> AD2(["Gestionar catálogos y configuración"]):::rosa
  AD --> AD3(["Revisar auditoría"]):::rosa
  TO --> TO1(["Iniciar sesión y gestionar perfil"]):::gris2
  TO --> TO2(["Comentar y recibir notificaciones"]):::gris2
  classDef gris2 fill:#F1F1F5,stroke:#9C99AE,stroke-width:1.5px,color:#2F2D3A
${ESTILOS}`

D['dg-11-ramas'] = `gitGraph
  commit id: "Fase I · MVP"
  branch develop
  checkout develop
  branch feature/pulir-vistas-acceso
  checkout feature/pulir-vistas-acceso
  commit id: "Foto, logo y bienvenida"
  checkout develop
  merge feature/pulir-vistas-acceso
  branch feature/pulir-vistas-roles
  checkout feature/pulir-vistas-roles
  commit id: "Vistas por rol"
  checkout develop
  merge feature/pulir-vistas-roles
  checkout main
  merge develop id: "Entrega semana 10" tag: "v1.0"
`

D['dg-12-clases'] = `classDiagram
  direction LR
  class Solicitud {
    -String codigo
    -EstadoSolicitud estado
    -String descripcion
    -LocalDateTime fechaLimite
    -Integer calificacion
    +aplicarPrioridad(Prioridad)
    +estaVencida(LocalDateTime) boolean
    +estaPorVencer(LocalDateTime, int) boolean
  }
  class Usuario {
    -String correo
    -Rol rol
    -TipoSolicitante tipoSolicitante
    -EstadoCuenta estado
    +perteneceAArea(Long) boolean
    +estaBloqueado(LocalDateTime) boolean
  }
  class Categoria {
    -String nombre
    -TipoCategoria tipo
  }
  class Area {
    -String nombre
  }
  class Prioridad {
    -String nombre
    -int plazoHoras
  }
  class Ubicacion {
    -String nombre
    -NivelUbicacion nivel
  }
  class HistorialEstado {
    -AccionSolicitud accion
    -EstadoSolicitud anterior
    -EstadoSolicitud nuevo
    -LocalDateTime fecha
  }
  class MaquinaEstados {
    <<regla de dominio>>
    +regla(AccionSolicitud) Regla
    +disponibles(EstadoSolicitud, Rol) List
  }
  class EstadoSolicitud {
    <<enumeration>>
    REGISTRADA
    EN_EVALUACION
    ASIGNADA
    EN_ATENCION
    RESUELTA
    CERRADA
  }
  Solicitud "*" --> "1" Usuario : solicitante
  Solicitud "*" --> "0..1" Usuario : técnico
  Solicitud "*" --> "1" Categoria
  Solicitud "*" --> "1" Prioridad
  Solicitud "*" --> "1" Ubicacion
  Solicitud "1" *-- "*" HistorialEstado
  Categoria "*" --> "1" Area
  Ubicacion "*" --> "0..1" Ubicacion : padre
  Solicitud ..> MaquinaEstados : valida transición
  Solicitud --> EstadoSolicitud
`

D['dg-13-pipeline'] = `flowchart LR
  DEV["Rama feature/...<br/>commit y push"]:::violeta
  PR["Pull Request<br/>a develop"]:::violeta
  subgraph CI["CI · cada Pull Request"]
    direction TB
    B["Backend<br/>compilar + 54 pruebas<br/>MySQL con Testcontainers"]:::azul
    F["Frontend<br/>lint + 32 pruebas + build"]:::azul
    S["Seguridad<br/>Semgrep OWASP + npm audit"]:::rosa
    I["Imágenes Docker<br/>backend y frontend"]:::ambar
    B --> I
    F --> I
  end
  M["Merge a develop<br/>y luego a main"]:::violeta
  subgraph CD["CD · tras la CI de main"]
    direction TB
    R["Render<br/>despliega el backend"]:::menta
    V["Vercel<br/>despliega el frontend"]:::menta
    H["Verificación<br/>/actuator/health"]:::menta
    R --> H
  end
  DEV --> PR --> CI --> M --> CD
${ESTILOS}`

D['dg-14-despliegue'] = `flowchart TB
  U["Usuarios<br/>navegador de escritorio o celular"]:::violeta
  subgraph VER["Vercel"]
    FE["Frontend React (estático)<br/>HTTPS · cabeceras de seguridad"]:::violeta
    RW["Rewrite /api → backend<br/>mismo origen para la cookie"]:::violeta
  end
  subgraph REN["Render"]
    BE["Backend Spring Boot<br/>imagen Docker · perfiles prod y demo"]:::azul
  end
  DB[("Aiven<br/>MySQL administrado · TLS")]:::menta
  SMTP["Brevo<br/>SMTP · correos reales"]:::ambar
  IA["Google Gemini<br/>asistente"]:::dorado
  GH["GitHub<br/>repositorio y Actions"]:::gris
  U -- "HTTPS" --> FE
  FE --> RW
  RW -- "HTTPS" --> BE
  BE -- "JDBC cifrado" --> DB
  BE -- "SMTP + STARTTLS" --> SMTP
  BE -- "HTTPS · clave en el servidor" --> IA
  GH -. "despliegue automático" .-> VER
  GH -. "deploy hook tras la CI" .-> REN
${ESTILOS}`

D['dg-15-observabilidad'] = `flowchart LR
  APP["Backend SIGSU-SM<br/>Micrometer + OpenTelemetry"]:::azul
  LOG["Logs<br/>cada línea con traceId"]:::violeta
  PROM["Prometheus<br/>métricas HTTP, JVM y de negocio"]:::ambar
  JAE["Jaeger<br/>trazas de cada petición"]:::menta
  ALE["Alertas<br/>caída, errores 5xx, lentitud,<br/>vencidas, intentos de acceso"]:::rosa
  INC(["Incidente identificado<br/>traceId → log → traza"]):::marino
  APP -- "consola" --> LOG
  APP -- "/actuator/prometheus" --> PROM
  APP -- "OTLP" --> JAE
  PROM --> ALE
  LOG --> INC
  JAE --> INC
  ALE --> INC
${ESTILOS}`

D['dg-16-asistente'] = `sequenceDiagram
  autonumber
  actor U as Usuario
  participant FE as Panel del asistente
  participant AS as AsistenteService
  participant SO as SolicitudService
  participant IA as Gemini
  participant GU as Modo guiado
  U->>FE: Escribe una pregunta
  FE->>AS: POST /asistente/mensajes
  AS->>AS: Límite de mensajes por usuario
  AS->>SO: Solicitudes visibles para este usuario
  SO-->>AS: Datos ya filtrados por rol y propiedad
  AS->>IA: Reglas + contexto + pregunta
  alt Gemini responde
    IA-->>AS: Texto de la respuesta
  else Sin clave, sin cupo o con error
    AS->>GU: Pregunta y contexto
    GU-->>AS: Respuesta por preguntas frecuentes
  end
  AS->>AS: Agrega enlaces solo a solicitudes visibles
  AS-->>FE: Respuesta, enlaces y motor
  FE-->>U: Muestra la respuesta con sus enlaces
`

const CONFIG = {
  startOnLoad: false,
  theme: 'base',
  securityLevel: 'loose',
  fontFamily: 'Segoe UI, Arial, sans-serif',
  themeVariables: {
    fontFamily: 'Segoe UI, Arial, sans-serif',
    fontSize: '16px',
    primaryColor: '#EDE9FF',
    primaryBorderColor: '#6D5DFC',
    primaryTextColor: '#1F1B3D',
    secondaryColor: '#DCEBFF',
    tertiaryColor: '#F7F6FC',
    lineColor: '#5B5876',
    clusterBkg: '#FAF9FF',
    clusterBorder: '#C9C2EE',
    edgeLabelBackground: '#FFFFFF',
    actorBkg: '#EDE9FF',
    actorBorder: '#6D5DFC',
    signalColor: '#3B3850',
    noteBkgColor: '#FFF0D2',
    noteBorderColor: '#E39B10',
    attributeBackgroundColorOdd: '#FFFFFF',
    attributeBackgroundColorEven: '#F7F6FC',
    git0: '#1B3358', git1: '#6D5DFC', git2: '#14A06B', git3: '#DB3F86', git4: '#E39B10',
    gitBranchLabel0: '#FFFFFF', gitBranchLabel1: '#FFFFFF', gitBranchLabel2: '#FFFFFF', gitBranchLabel3: '#FFFFFF',
  },
  flowchart: { useMaxWidth: false, htmlLabels: true, curve: 'basis', padding: 18, nodeSpacing: 45, rankSpacing: 60 },
  sequence: { useMaxWidth: false, mirrorActors: false, actorMargin: 60, messageFontSize: 15 },
  er: { useMaxWidth: false, fontSize: 14 },
  state: { useMaxWidth: false },
  class: { useMaxWidth: false },
  gitGraph: { useMaxWidth: false, mainBranchName: 'main', rotateCommitLabel: false },
}

const navegador = await chromium.launch({ channel: 'msedge' })
const pagina = await navegador.newPage({ viewport: { width: 2400, height: 1600 }, deviceScaleFactor: 3 })
await pagina.setContent('<html><body style="margin:0;background:#fff"><div id="lienzo" style="display:inline-block;padding:28px;background:#fff"></div></body></html>')
await pagina.addScriptTag({ path: join(AQUI, 'node_modules', 'mermaid', 'dist', 'mermaid.min.js') })
await pagina.evaluate((c) => window.mermaid.initialize(c), CONFIG)

console.log('Diagramas')
for (const [nombre, codigo] of Object.entries(D)) {
  await pagina.evaluate(async ({ nombre, codigo }) => {
    const { svg } = await window.mermaid.render(nombre, codigo)
    document.getElementById('lienzo').innerHTML = svg
  }, { nombre, codigo })
  await pagina.locator('#lienzo').screenshot({ path: join(SALIDA, `${nombre}.png`) })
  console.log('  ', nombre)
}
await navegador.close()
