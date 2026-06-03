# ── Stage 1: build ──────────────────────────────────────────────────────────
FROM maven:3.9.10-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B -q
COPY src ./src
RUN mvn package -DskipTests -B -q

# ── Stage 2: runtime ─────────────────────────────────────────────────────────
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S pgr && adduser -S pgr -G pgr
COPY --from=build /app/target/*.jar app.jar
RUN chown pgr:pgr app.jar
USER pgr
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
