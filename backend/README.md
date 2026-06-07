# Backend — PGR Tecnologia

API REST do sistema, em **Java 21 + Spring Boot 3.5**. Persistência em PostgreSQL com Flyway, autenticação JWT + refresh em cookie httpOnly, integração com ViaCEP e tratamento global de exceções.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Linguagem | Java 21 (LTS) |
| Framework | Spring Boot 3.5 (Web, Validation, Data JPA) |
| Segurança | Spring Security + OAuth2 Resource Server (JWT HS256) |
| Banco | PostgreSQL 17 + Flyway migrations |
| Mapeamento | MapStruct 1.6 (DTO ↔ entidade) |
| Cache | Caffeine (ViaCEP — TTL 1h) |
| Rate limiting | Bucket4j (5 logins/min) |
| Documentação | springdoc-openapi 2.8 — Swagger UI em `/swagger-ui.html` |
| Testes | JUnit 5, Mockito, WireMock, Testcontainers |
| Métricas | Spring Boot Actuator + Prometheus |

## Pré-requisitos

- **JDK 21** (Temurin recomendado)
- **Maven Wrapper** (já incluído — não precisa instalar Maven)
- **PostgreSQL 17** rodando local em `localhost:5432` **ou** Docker para usar o `docker-compose.yml` da raiz

## Executar em desenvolvimento

```bash
# 1. Subir só o Postgres via Docker (caminho mais simples)
docker compose -f ../docker-compose.yml up -d postgres

# 2. Configurar variáveis e rodar
export JWT_SECRET="segredo_com_pelo_menos_32_bytes_para_dev_local_xyz"
export COOKIE_SECURE=false
./mvnw spring-boot:run
```

API sobe em <http://localhost:8080>. Swagger UI em <http://localhost:8080/swagger-ui.html>.

### Credenciais iniciais

A migration `V5__inserir_admin_inicial.sql` cria um admin para o primeiro acesso:

| Campo | Valor |
|---|---|
| E-mail | `admin@pgr.com.br` |
| Senha | `Admin@2024!` |
| Papel | `ADMIN` |

## Testes

```bash
# Testes unitários (rápidos, não precisam de Docker)
./mvnw test

# Cobertura JaCoCo (target/site/jacoco/index.html)
./mvnw verify
```

Os testes de repositório usam **Testcontainers** — exigem Docker rodando, mas são puláveis em ambientes sem ele.

| Suite | Tipo | Tecnologia |
|---|---|---|
| `JwtServiceTest` | Unitário | JUnit + Nimbus |
| `AutenticacaoServiceTest` | Unitário | Mockito |
| `TokenAtualizacaoServiceTest` | Unitário | Mockito |
| `ViaCepClientTest` | Unitário | WireMock |
| `UsuarioServiceTest` / `EnderecoServiceTest` / `UsuarioEnderecoServiceTest` | Unitário | Mockito |
| `UsuarioRepositoryTest` / `EnderecoRepositoryTest` | Integração | Testcontainers |
| `TesteApplicationTests` | Smoke | Testcontainers |

## Estrutura

```
backend/src/main/java/br/com/pgr/teste/
├── autenticacao/        # login, refresh, logout (cookie httpOnly)
├── usuario/             # CRUD + RBAC (ADMIN/USER)
├── endereco/            # CRUD + integração ViaCEP
├── usuarioendereco/     # tabela de vínculo N:N entre usuário e endereço
├── viacep/              # cliente externo + cache Caffeine
├── seguranca/           # SecurityConfig, JwtService, rate limit
└── comum/               # @SenhaForte, @CepValido, ManipuladorExcecaoGlobal
```

Convenção: **domínio em português** (DTOs, services, endpoints) — bibliotecas Spring/JPA mantêm os nomes originais.

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `JWT_SECRET` | — (obrigatório) | Segredo HS256 (≥ 32 bytes) |
| `COOKIE_SECURE` | `false` | `true` em HTTPS de produção |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200` | Origens autorizadas para CORS |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/pgr_teste` | URL do banco |
| `SPRING_DATASOURCE_USERNAME` | `pgr` | Usuário do banco |
| `SPRING_DATASOURCE_PASSWORD` | — | Senha do banco |

Perfis disponíveis: `dev` (default em desenvolvimento), `prod` (Docker), `test` (Testcontainers).

## Migrations

Cada arquivo em `src/main/resources/db/migration/` é aplicado em ordem na subida da aplicação. Inclui:

- `V1__criar_usuarios.sql`
- `V2__criar_enderecos.sql`
- `V3__criar_tokens_atualizacao.sql`
- `V5__inserir_admin_inicial.sql`
- `V11__criar_usuario_endereco.sql` — tabela de vínculo N:N

## Endpoints principais

Documentação completa e interativa em **Swagger UI** (`/swagger-ui.html`). Resumo:

| Método | Rota | Acesso |
|---|---|---|
| `POST` | `/autenticacao/login` | Público |
| `POST` | `/autenticacao/atualizar` | Cookie de refresh |
| `POST` | `/autenticacao/sair` | Autenticado |
| `GET/POST/PUT/DELETE` | `/usuarios[/{id}]` | ADMIN (ou dono em `PUT /usuarios/eu`) |
| `GET/POST/PUT/DELETE` | `/enderecos[/{id}]` | ADMIN |
| `GET` | `/enderecos/meus` | Autenticado |
| `GET/POST/DELETE` | `/vinculos[/{usuarioId}/{enderecoId}]` | ADMIN |
| `GET` | `/cep/{cep}` | Autenticado |
| `GET` | `/actuator/health` | Público |

## Links úteis

- [README raiz](../README.md) — execução via Docker Compose e visão geral
- [`frontend/README.md`](../frontend/README.md) — frontend Angular
- [`e2e/README.md`](../e2e/README.md) — suíte Playwright
