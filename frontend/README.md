# Frontend — PGR Tecnologia

Aplicação Angular 21 do sistema de gestão da PGR Tecnologia. Camada visual customizada sobre Angular Material 21.

## Stack

- **Angular 21** (standalone components, signals, control flow)
- **Angular Material 21** com tema M3 customizado (paleta indigo + ciano, dark-only)
- **Angular CDK 21** (BreakpointObserver, etc.)
- **Tipografia:** Inter + JetBrains Mono via Google Fonts CDN
- **SCSS** para tudo (sem Tailwind, sem PostCSS extras, sem Spartan, sem PrimeNG)
- **Build:** `@angular/build`
- **Testes:** Vitest

## Customização visual

Toda a aparência vem de:

- `src/styles.scss` — tema Material 3 customizado via `mat.theme()` + `mat.theme-overrides()` + CSS variables custom (`--pgr-*`)
- `src/index.html` — fontes Inter/JetBrains Mono + Material Icons + favicon SVG
- `public/favicon.svg` — favicon com gradiente da marca
- `src/app/shared/ui/` — componentes wrappers sobre Material:
  - `avatar/` — círculo gradient com iniciais (+ util `gradientFromString` com testes)
  - `logo/` — mark SVG + wordmark, 3 variantes
  - `page-header/` — cabeçalho de página padronizado (crumb + título + sub)
  - `empty-state/` — estado vazio padronizado
  - `stat-card/` — card de estatística (wrapper sobre `mat-card`)
  - `action-card/` — card de ação navegável (wrapper sobre `mat-card`)
  - `confirm-dialog/` — diálogo de confirmação Material (substitui `confirm()` nativo); use o serviço `ConfirmService` em `core/services/`

## Estrutura

```
src/
├── app/
│   ├── core/
│   │   ├── guards/        # auth.guard.ts
│   │   ├── interceptors/  # auth.interceptor.ts
│   │   ├── models/        # *.model.ts
│   │   └── services/      # auth/usuario/endereco/vinculo/estatisticas
│   ├── features/          # telas: login, shell, dashboard, minha-conta, usuarios, enderecos, vinculos
│   ├── shared/ui/         # componentes wrappers visuais (avatar, logo, page-header, etc.)
│   ├── app.config.ts
│   └── app.routes.ts
├── environments/
├── index.html
├── styles.scss            # tema Material customizado
└── main.ts
public/
└── favicon.svg
```

## Scripts

```bash
npm start              # ng serve (http://localhost:4200)
npm run build          # build production
npm test -- --run      # testes Vitest
```

## Notas

- **Stack 100% Angular** — `@angular/material` é a única lib de UI. Não usamos Tailwind, Spartan, PrimeNG ou similares.
- **Dark only** — não há toggle de tema.
- **Identidade visual** gerada (logo SVG inline + gradiente indigo/ciano) — não depende de assets externos.
- **Defaults de `MatDialog`** centralizados em `app.config.ts` via `MAT_DIALOG_DEFAULT_OPTIONS`: largura padrão `560px`, `maxWidth: 92vw` (responsivo), `panelClass: 'pgr-dialog-panel'` (estilos compartilhados em `src/styles.scss` — classes `.pgr-dialog__header`, `.pgr-dialog__content`, `.pgr-dialog__section`, `.pgr-dialog__row`, `.pgr-dialog__actions`).
