# Teste Técnico — PGR Tecnologia

Sistema fullstack de gerenciamento de usuários e endereços com autenticação JWT e integração com ViaCEP.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Backend | Java 21 · Spring Boot 3.5 · Spring Security (OAuth2 JWT) |
| Banco de dados | PostgreSQL 17 · Flyway migrations |
| ORM / Mapeamento | Spring Data JPA · MapStruct 1.6 |
| Frontend | Angular 21 · Angular Material 21 · Signals |
| Segurança | JWT HS256 (access 15min) + refresh rotativo httpOnly (7d) |
| Rate limiting | Bucket4j (5/min login) |
| Cache | Caffeine para ViaCEP (1h TTL) |
| Testes | JUnit 5 · Mockito 5 · WireMock · Testcontainers · Playwright |
| CI/CD | GitHub Actions |
| Containers | Docker multi-stage · Docker Compose |

## Execução rápida

```bash
# 1. Configure as variáveis de ambiente
cp .env.example .env
# Edite .env: defina JWT_SECRET (mínimo 32 bytes)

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

> **Cadastro de novos usuários é feito pelo ADMIN** via `POST /usuarios` (ou pela tela `/app/usuarios`). Não há rota pública de auto-registro.

## Desenvolvimento local

### Backend

```bash
# Requer PostgreSQL em localhost:5432
cd backend
export JWT_SECRET="segredo_com_pelo_menos_32_bytes_aqui"
./mvnw spring-boot:run
# API em http://localhost:8080
# Swagger em http://localhost:8080/swagger-ui.html
```

Ver [`backend/README.md`](backend/README.md) para detalhes.

### Frontend

```bash
cd frontend
npm install
npm start
# App em http://localhost:4200
```

Ver [`frontend/README.md`](frontend/README.md) para detalhes.

## Testes

```bash
cd backend
./mvnw test
# Testes unitários passam sempre
# Testes de repositório (Testcontainers) executam quando Docker está disponível
```

| Suite | Tecnologia |
|-------|------------|
| JwtServiceTest | JUnit 5 + Nimbus |
| AutenticacaoServiceTest | Mockito |
| TokenAtualizacaoServiceTest | Mockito |
| ViaCepClientTest | WireMock |
| EnderecoServiceTest / UsuarioServiceTest / UsuarioEnderecoServiceTest | Mockito |
| UsuarioRepositoryTest / EnderecoRepositoryTest | Testcontainers |
| TesteApplicationTests | Testcontainers |

### Testes E2E

Com a stack Docker em execução:

```bash
cd e2e
npm ci
npx playwright install chromium firefox webkit
npm test
```

A suíte cobre os fluxos críticos em Chromium e Firefox no CI. WebKit fica disponível localmente. Consulte [`e2e/README.md`](e2e/README.md).

## Funcionalidades

### Autenticação
- Login com proteção anti-timing attack (BCrypt dummy em e-mail inexistente)
- Access token JWT HS256 (15min) — em memória no Angular Signal
- Refresh token rotativo (7d) — cookie httpOnly/SameSite=Strict, hash SHA-256 no banco
- Detecção de replay attack (revoga todos os tokens ao detectar reutilização)
- Logout com revogação imediata do token

### Usuários
- CRUD completo gerenciado por ADMIN; USER edita apenas seus próprios dados (`PUT /usuarios/eu`)
- Senha forte na criação (mín. 8 chars, maiúscula, minúscula, especial), armazenada com BCrypt custo 12
- Controle de acesso baseado em papel (RBAC): `ADMIN` / `USER`

### Endereços e Vínculos
- ADMIN mantém o catálogo de endereços e os vínculos (relação N:N entre usuários e endereços) com filtros opcionais por usuário/endereço
- USER acessa apenas os endereços vinculados a si via `GET /enderecos/meus`
- Autocomplete de CEP via ViaCEP com debounce (600ms) e cache Caffeine (1h)
- Paginação e ordenação por nome, e-mail e data de criação com Spring Data

## Segurança

- **CORS** configurável via `CORS_ALLOWED_ORIGINS`
- **CSP** headers (Content-Security-Policy) via Spring Security
- **Rate limiting** por IP com Bucket4j (login: 5/min)
- **CSRF** desabilitado (API stateless com JWT)
- **BCrypt** custo 12 para hashing de senhas

## Variáveis de Ambiente

| Variável | Descrição | Obrigatório |
|----------|-----------|-------------|
| `POSTGRES_PASSWORD` | Senha do banco | Sim |
| `JWT_SECRET` | Secret HS256 (mín. 32 bytes) | Sim |
| `POSTGRES_DB` | Nome do banco | Não (padrão: `pgr_teste`) |
| `POSTGRES_USER` | Usuário do banco | Não (padrão: `pgr`) |
| `CORS_ALLOWED_ORIGINS` | Origens CORS permitidas | Não (padrão: `http://localhost:4200`) |
| `COOKIE_SECURE` | Flag Secure no cookie de refresh | Não (padrão: `false`) |

## Estrutura do Projeto

```
Teste_PGR_Tecnologia/
├── backend/              # Spring Boot 3.5 — API REST
│   ├── src/main/java/br/com/pgr/teste/
│   │   ├── autenticacao/    # Login, refresh, logout (cookie httpOnly)
│   │   ├── usuario/         # CRUD de usuários + RBAC
│   │   ├── endereco/        # CRUD de endereços
│   │   ├── usuarioendereco/ # Tabela de vínculo N:N
│   │   ├── seguranca/       # JWT, SecurityConfig, rate limiting
│   │   ├── viacep/          # Cliente ViaCEP com cache Caffeine
│   │   └── comum/           # Exceções, validadores (@SenhaForte, @CepValido)
│   └── src/test/         # Testes unitários + Testcontainers
├── frontend/             # Angular 21 standalone
│   └── src/app/
│       ├── core/         # AuthService (Signals), interceptores, guards, modelos
│       ├── features/     # Login, Shell, Dashboard, CRUD de usuário, endereço, vínculo
│       └── shared/ui/    # Componentes visuais reutilizáveis (avatar, logo, confirm-dialog)
├── e2e/                  # Playwright: fluxos de tela, RBAC e segurança
├── docs/
│   └── Teste.docx        # Enunciado original do teste técnico
├── .github/workflows/    # CI com GitHub Actions
├── docker-compose.yml
├── .env.example
└── README.md
```

## Endpoints da API

| Método | Endpoint | Descrição | Acesso |
|--------|----------|-----------|--------|
| POST | `/autenticacao/login` | Autenticação | Público |
| POST | `/autenticacao/atualizar` | Refresh token | Cookie |
| POST | `/autenticacao/sair` | Logout | Autenticado |
| GET | `/usuarios` | Listar | ADMIN |
| POST | `/usuarios` | Criar (somente ADMIN) | ADMIN |
| GET/PUT | `/usuarios/{id}` | Buscar/editar | ADMIN ou dono |
| PUT | `/usuarios/eu` | Atualizar próprio perfil | Autenticado |
| DELETE | `/usuarios/{id}` | Remover | ADMIN |
| GET/POST/PUT/DELETE | `/enderecos[/{id}]` | CRUD do catálogo | ADMIN |
| GET | `/enderecos/meus` | Endereços do usuário autenticado | Autenticado |
| GET/POST/DELETE | `/vinculos[/{usuarioId}/{enderecoId}]` | Gerência de vínculos N:N | ADMIN |
| GET | `/cep/{cep}` | Consulta ViaCEP | Autenticado |

Documentação interativa em **Swagger UI**: <http://localhost:8080/swagger-ui.html>.

## Documentação por módulo

- [`backend/README.md`](backend/README.md) — execução, testes e detalhes do backend
- [`frontend/README.md`](frontend/README.md) — stack, customização visual e estrutura do frontend
- [`e2e/README.md`](e2e/README.md) — suíte Playwright (fluxos, RBAC, segurança)
