# Observabilidad

| Pilar | Cómo se obtiene | Dónde se ve |
| --- | --- | --- |
| **Logs** | Cada línea lleva el `traceId` de la petición; los errores devuelven ese mismo identificador al usuario | Consola del backend o el panel de logs de Render |
| **Métricas** | Micrometer expone `/actuator/prometheus`: tiempos y códigos HTTP, JVM, conexiones a la base de datos y métricas de negocio (`sigsu_solicitudes_pendientes`, `sigsu_solicitudes_vencidas`, `sigsu_solicitudes_eventos_total`) | Prometheus, http://localhost:9090 |
| **Trazas** | Micrometer Tracing + OpenTelemetry, exportadas por OTLP | Jaeger, http://localhost:16686 |
| **Alertas** | Reglas en `infra/observabilidad/alertas.yml` | Prometheus, http://localhost:9090/alerts |

## Cómo levantarlo

```bash
docker compose --profile observabilidad up -d
# Backend en la máquina, enviando trazas a Jaeger:
MANAGEMENT_OPENTELEMETRY_TRACING_EXPORT_OTLP_ENDPOINT=http://localhost:4318/v1/traces ./mvnw spring-boot:run
```

Con el sistema completo en contenedores (`--profile app`) las trazas ya se envían a Jaeger sin configurar nada.

## Alertas

| Alerta | Condición | Severidad | Qué hacer |
| --- | --- | --- | --- |
| BackendCaido | Prometheus no lee las métricas durante 1 minuto | Crítica | Revisar el proceso y la base de datos |
| ErroresDelServidor | Más de 3 respuestas 5xx por minuto durante 2 minutos | Alta | Buscar el `traceId` del error en los logs y en Jaeger |
| RespuestaLenta | El 95 % de las consultas tarda más de 500 ms durante 5 minutos (RNF-05) | Media | Revisar las trazas más lentas |
| SolicitudesVencidas | Más de 10 solicitudes vencidas durante 10 minutos | Media | Revisar Seguimiento con "Solo vencidas" |
| IntentosDeAccesoBloqueados | Más de 20 inicios de sesión rechazados en 5 minutos | Alta | Posible fuerza bruta: revisar Auditoría |

## Identificar un incidente

1. Un usuario reporta un error; el mensaje le muestra un identificador (`traceId`).
2. Con ese identificador se busca la línea en los logs: ahí está la excepción completa.
3. El mismo identificador abre la traza en Jaeger ("Lookup by Trace ID"): se ve en qué paso se fue el tiempo o falló.
4. En Prometheus se comprueba si es un caso aislado o una tendencia (alerta `ErroresDelServidor` o `RespuestaLenta`).

Evidencia: `specs/generador/capturas/ev-10-alertas.png`, `ev-11-trazas.png` y `ev-12-traza-detalle.png`.
