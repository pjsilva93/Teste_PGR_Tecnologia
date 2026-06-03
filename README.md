# Teste Técnico — PGR Tecnologia

Sistema fullstack de gerenciamento de usuários e endereços com autenticação JWT, integração com ViaCEP e auditoria de ações.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Backend | Java 21 LTS + Spring Boot 3.5 + Spring Security OAuth2 |
| Banco | PostgreSQL 17 |
| Build | Maven 3.9 + Maven Wrapper |
| Frontend | Angular 21 + Angular Material 21 |
| E2E | Playwright |
| Container | Docker Compose |

## Pré-requisitos

- Docker e Docker Compose
- (Para desenvolvimento local) Java 21, Node 22, npm

## Execução rápida

```bash
# 1. Copie e configure as variáveis de ambiente
cp .env.example .env
# Edite .env: defina JWT_SECRET e AUDIT_HASH_SECRET (mínimo 32 bytes cada)

# 2. Suba a stack
docker compose up --build

# 3. Acesse
# Frontend: http://localhost:4200
# Swagger:  http://localhost:8080/swagger-ui.html
```

### Credenciais seed

| Campo | Valor |
|-------|-------|
| Email | `admin@pgr.com.br` |
| Senha | `Admin@123` |
| Papel | ADMIN |

## Desenvolvimento local

```bash
# Backend
cd backend
./mvnw spring-boot:run

# Frontend (outro terminal)
cd frontend
npm install
npm start
```

## Testes

```bash
# Backend (unit + integração + JaCoCo)
cd backend && ./mvnw verify

# Frontend
cd frontend && npm test -- --watch=false

# E2E (requer stack rodando)
cd e2e && npm ci && npx playwright test
```

## Estrutura

```
.
├── backend/          # Spring Boot 3.5 — API REST
├── frontend/         # Angular 21 — SPA
├── e2e/              # Playwright — testes E2E
├── docs/
│   └── arquitetura/  # ADRs
├── docker-compose.yml
└── .env.example
```

## Arquitetura e decisões

Veja os [ADRs em docs/arquitetura/](docs/arquitetura/README.md).

### Endpoints principais

| Método | Endpoint | Descrição | Acesso |
|--------|----------|-----------|--------|
| POST | `/autenticacao/login` | Login | Público |
| POST | `/autenticacao/cadastro` | Cadastro | Público |
| POST | `/autenticacao/atualizar` | Refresh token | Cookie |
| POST | `/autenticacao/sair` | Logout | Autenticado |
| GET | `/usuarios` | Listar usuários | ADMIN |
| GET | `/usuarios/eu` | Perfil próprio | Autenticado |
| GET/PUT/DELETE | `/usuarios/{id}` | CRUD usuário | ADMIN / dono |
| GET/POST | `/enderecos` | CRUD endereços | Autenticado |
| GET | `/cep/{cep}` | Consulta ViaCEP | Autenticado |
| GET | `/auditoria` | Logs de auditoria | ADMIN |

### Segurança

- JWT Access (15min, HS256) em memória + Refresh opaco (7d, hash no banco)
- Refresh rotativo com detecção de replay
- Cookie `token_atualizacao` HttpOnly + SameSite=Strict
- Rate limiting via Bucket4j (5/min em login)
- Auditoria com HMAC-SHA256 (LGPD)
- BCrypt cost 12 + anti-timing attack
