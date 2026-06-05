# Teste Técnico — PGR Tecnologia

Sistema fullstack de gerenciamento de usuários e endereços com autenticação JWT, integração com ViaCEP e auditoria de ações.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Backend | Java 21 · Spring Boot 3.5 · Spring Security (OAuth2 JWT) |
| Banco de dados | PostgreSQL 17 · Flyway migrations |
| ORM / Mapeamento | Spring Data JPA · MapStruct 1.6 |
| Frontend | Angular 21 · Angular Material 21 · Signals |
| Segurança | JWT HS256 (access 15min) + refresh rotativo httpOnly (7d) |
| Rate limiting | Bucket4j (5/min login, 3/min cadastro) |
| Cache | Caffeine para ViaCEP (1h TTL) |
| Testes | JUnit 5 · Mockito 5 · WireMock · Testcontainers |
| CI/CD | GitHub Actions |
| Containers | Docker multi-stage · Docker Compose |

## Execução rápida

```bash
# 1. Configure as variáveis de ambiente
cp .env.example .env
# Edite .env: defina JWT_SECRET e AUDIT_HASH_SECRET (mínimo 32 bytes cada)

# 2. Suba a stack completa
docker compose up --build

# 3. Acesse
# Frontend:   http://localhost:4200
# Backend:    http://localhost:8080
# Swagger UI: http://localhost:8080/swagger-ui.html
```

### Credenciais padrão (admin)

| Campo | Valor |
|-------|-------|
| E-mail | `admin@pgr.com.br` |
| Senha | `Admin@2024!` |
| Papel | ADMIN |

## Desenvolvimento local

### Backend

```bash
# Requer PostgreSQL em localhost:5432
cd backend
export JWT_SECRET="segredo_com_pelo_menos_32_bytes_aqui"
export AUDIT_HASH_SECRET="outro_segredo_com_pelo_menos_32_bytes"
./mvnw spring-boot:run
# API em http://localhost:8080
# Swagger em http://localhost:8080/swagger-ui.html
```

### Frontend

```bash
cd frontend
npm install
npm start
# App em http://localhost:4200
```

## Testes

```bash
cd backend
./mvnw test
# 40 testes unitários passam sempre
# Testes de repositório (Testcontainers) executam quando Docker está disponível
```

| Suite | Testes | Tecnologia |
|-------|--------|------------|
| JwtServiceTest | 4 | JUnit 5 + Nimbus |
| AutenticacaoServiceTest | 5 | Mockito |
| TokenAtualizacaoServiceTest | 4 | Mockito |
| ViaCepClientTest | 5 | WireMock |
| EnderecoServiceTest | 7 | Mockito |
| UsuarioServiceTest | 6 | Mockito |
| UsuarioRepositoryTest | 5 | Testcontainers (CI) |
| EnderecoRepositoryTest | 3 | Testcontainers (CI) |
| TesteApplicationTests | 1 | Testcontainers (CI) |

### Testes E2E

Com a stack Docker em execução:

```bash
cd e2e
npm ci
npx playwright install chromium firefox webkit
npm test
```

A suíte cobre 32 cenários em Chromium e Firefox no CI. WebKit fica disponível localmente. Consulte [`e2e/README.md`](e2e/README.md) para os comandos e variáveis.

## Funcionalidades

### Autenticação
- Cadastro com validação de senha forte (min 8 chars, maiúscula, minúscula, especial)
- Login com proteção anti-timing attack (BCrypt dummy em e-mail inexistente)
- Access token JWT HS256 (15min) — em memória no Angular Signal
- Refresh token rotativo (7d) — cookie httpOnly/SameSite=Strict, hash SHA-256 no banco
- Detecção de replay attack (revoga todos os tokens ao detectar reutilização)
- Logout com revogação imediata do token

### Usuários
- CRUD completo: ADMIN gerencia todos; USER edita apenas seus próprios dados
- Controle de acesso baseado em papel (RBAC): `ADMIN` / `USER`

### Endereços
- Cada usuário gerencia seus próprios endereços (isolamento por `usuarioId`)
- Autocomplete de CEP via ViaCEP com debounce (600ms) e cache Caffeine (1h)
- Paginação e ordenação com Spring Data

### Auditoria (somente ADMIN)
- Registro assíncrono de todas as ações relevantes
- IP e User-Agent protegidos por HMAC-SHA256 (conformidade LGPD)
- Visualização paginada no painel de administração

## Segurança

- **CORS** configurável via `CORS_ALLOWED_ORIGINS`
- **CSP** headers (Content-Security-Policy) via Spring Security
- **Rate limiting** por IP com Bucket4j (login: 5/min; cadastro: 3/min)
- **CSRF** desabilitado (API stateless com JWT)
- **BCrypt** custo 12 para hashing de senhas

## Variáveis de Ambiente

| Variável | Descrição | Obrigatório |
|----------|-----------|-------------|
| `POSTGRES_PASSWORD` | Senha do banco | Sim |
| `JWT_SECRET` | Secret HS256 (mín. 32 bytes) | Sim |
| `AUDIT_HASH_SECRET` | Secret HMAC-SHA256 auditoria (mín. 32 bytes) | Sim |
| `POSTGRES_DB` | Nome do banco | Não (padrão: `pgr_teste`) |
| `POSTGRES_USER` | Usuário do banco | Não (padrão: `pgr`) |
| `CORS_ALLOWED_ORIGINS` | Origens CORS permitidas | Não (padrão: `http://localhost:4200`) |
| `COOKIE_SECURE` | Flag Secure no cookie de refresh | Não (padrão: `false`) |

## Estrutura do Projeto

```
Teste_PGR_Tecnologia/
├── backend/              # Spring Boot 3.5 — API REST
│   ├── src/main/java/br/com/pgr/teste/
│   │   ├── autenticacao/ # Login, cadastro, refresh, tokens
│   │   ├── usuario/      # CRUD de usuários + RBAC
│   │   ├── endereco/     # CRUD de endereços
│   │   ├── auditoria/    # Registro e listagem de auditoria
│   │   ├── seguranca/    # JWT, SecurityConfig, rate limiting
│   │   ├── viacep/       # Cliente ViaCEP com cache Caffeine
│   │   └── comum/        # Exceções, validadores (@SenhaForte, @CepValido)
│   └── src/test/         # 40 testes unitários + Testcontainers
├── frontend/             # Angular 21 standalone
│   └── src/app/
│       ├── core/         # AuthService (Signals), interceptores, guards, modelos
│       └── features/     # Login, Shell, Dashboard, CRUD, Auditoria
├── e2e/                  # Playwright: fluxos de tela, RBAC e segurança
├── docs/arquitetura/     # ADRs (Architecture Decision Records)
├── .github/workflows/    # CI com GitHub Actions
├── docker-compose.yml
├── .env.example
└── README.md
```

## Endpoints da API

| Método | Endpoint | Descrição | Acesso |
|--------|----------|-----------|--------|
| POST | `/autenticacao/login` | Autenticação | Público |
| POST | `/autenticacao/cadastro` | Registro | Público |
| POST | `/autenticacao/atualizar` | Refresh token | Cookie |
| POST | `/autenticacao/sair` | Logout | Autenticado |
| GET | `/usuarios` | Listar todos | ADMIN |
| GET/PUT | `/usuarios/{id}` | Buscar/editar | ADMIN ou dono |
| DELETE | `/usuarios/{id}` | Remover | ADMIN |
| GET/POST | `/enderecos` | Listar/criar endereços do usuário autenticado | Autenticado |
| GET/PUT/DELETE | `/enderecos/{id}` | CRUD de endereço com ownership | Dono |
| GET | `/cep/{cep}` | Consulta ViaCEP | Autenticado |
| GET | `/auditoria` | Logs de auditoria | ADMIN |

Ver [ADR-0001](docs/arquitetura/ADR-0001-stack-e-arquitetura.md) para decisões de arquitetura.
