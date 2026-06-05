# Testes E2E

Suíte Playwright para os fluxos de autenticação, dashboard, conta, endereços, usuários, auditoria, RBAC e segurança.

## Pré-requisitos

- Node.js 22
- Docker com Docker Compose
- Stack disponível em `http://localhost:4200` e `http://localhost:8080`

```bash
docker compose up -d --build
cd e2e
npm ci
npx playwright install chromium firefox webkit
```

## Comandos

```bash
npm test
npm run test:chromium
npm run test:firefox
npm run test:webkit
npm run test:headed
npm run test:debug
npm run report
```

Chromium e Firefox são executados no CI. WebKit fica disponível para validação local.

## Variáveis

| Variável | Padrão |
|---|---|
| `E2E_BASE_URL` | `http://localhost:4200` |
| `E2E_API_URL` | `http://localhost:8080` |
| `E2E_ADMIN_EMAIL` | `admin@pgr.com.br` |
| `E2E_ADMIN_SENHA` | `Admin@2024!` |

## Estrutura

```text
e2e/
├── fixtures/       # Personas e contextos autenticados
├── helpers/        # API, massa e limpeza
├── tests/          # Specs por área funcional
├── global-setup.ts
└── playwright.config.ts
```

Os testes criam usuários com prefixo `e2e-` e removem a massa por API. A execução usa um único worker para impedir contaminação entre specs.

## ViaCEP

Os casos de endereço consultam o serviço ViaCEP real. O arquivo `enderecos.spec.ts` usa uma repetição adicional para reduzir falhas transitórias de rede. Uma falha externa pode exigir nova execução do spec:

```bash
npx playwright test tests/enderecos.spec.ts --project=chromium
```

## Relatórios

Em falhas, a suíte retém screenshot, vídeo e trace. O relatório HTML fica em `playwright-report/` e pode ser aberto com:

```bash
npm run report
```
