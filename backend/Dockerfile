# Imagen del backend. Etapa 1 compila con Maven; etapa 2 solo lleva el JRE y el .jar (imagen pequeña).
FROM eclipse-temurin:21-jdk-alpine AS construccion
WORKDIR /fuente
COPY .mvn .mvn
COPY mvnw pom.xml ./
# El wrapper puede llegar con fin de línea de Windows; se normaliza antes de usarlo
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw -q -B dependency:go-offline
COPY src src
RUN ./mvnw -q -B package -DskipTests

FROM eclipse-temurin:21-jre-alpine
# La aplicación no corre como administrador del contenedor
RUN addgroup -S sigsu && adduser -S sigsu -G sigsu && mkdir -p /app/data/evidencias && chown -R sigsu:sigsu /app
WORKDIR /app
COPY --from=construccion /fuente/target/sigsu-*.jar app.jar
USER sigsu
ENV SPRING_PROFILES_ACTIVE=prod \
    APP_UPLOADS_DIR=/app/data/evidencias \
    TZ=America/Lima
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s \
  CMD wget -qO- "http://localhost:${PORT:-8080}/actuator/health" || exit 1
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
