# Redesign Visual Frontend — Angular Material Customizado (dark-only)

**Data:** 2026-06-05
**Status:** Spec aprovada — pronta para writing-plans
**Escopo:** Camada visual do frontend Angular 21. Zero impacto no backend, rotas, services, guards ou contratos de API.

---

## 1. Contexto e motivação

O frontend atual usa Angular Material 21 com Material 3, palette `azure` padrão, tipografia Roboto, density 0 e light theme único. O resultado é o "demo do Material Design" — funcional, mas indistinguível de qualquer CRUD Angular do mundo.

Um redesign anterior (PR #1, descartado) trocou Material por Tailwind v4 + Spartan/ng. Essa abordagem foi rejeitada porque **o projeto deve permanecer 100% Angular** — Angular Material é a única lib de UI permitida, sem libs auxiliares de styling (Tailwind, PrimeNG, Spartan, etc.).

Este redesign mantém **Angular Material 21 intocado** e melhora drasticamente a aparência através de customização agressiva do tema M3: paleta indigo + ciano, dark-only, tipografia Inter, identidade visual com logo SVG, ajustes pontuais por tela (espaçamento, hierarquia, polish).

## 2. Princípios e restrições firmes

| Princípio | Detalhe |
|---|---|
| **Full Angular** | Angular 21 + Angular Material 21 + Angular CDK 21 — única stack de UI |
| **Zero libs novas** | Sem Tailwind, sem Spartan, sem PrimeNG, sem NgZorro, sem Nebular, sem Bootstrap |
| **SCSS para tudo** | Estilo via SCSS + Material tokens. Sem PostCSS, sem CSS-in-JS, sem utility CSS frameworks |
| **Zero regressão funcional** | Toda funcionalidade atual permanece. Apenas a camada visual muda |
| **Preservar `data-testid`** | Todos os atributos `data-testid` usados pelos testes E2E Playwright continuam no mesmo lugar (ou equivalente óbvio) |

## 3. Direção visual (decisões consolidadas)

| Eixo | Decisão | Justificativa |
|---|---|---|
| Estética geral | Tech moderno suave dentro do espírito Material 3 | Distintivo sem violar Material Design |
| Modo de tema | **Dark only** (sem light, sem toggle) | Menos escopo, mais consistência |
| Densidade | 0 (padrão Material) | Familiar, acessível, evita aparência apertada |
| Paleta primária | **Indigo (#6366F1)** | Cor da marca |
| Paleta accent/tertiary | **Cyan (#22D3EE)** | Acento pontual em destaques |
| Tipografia | **Inter** (display + body) via Google Fonts | Substitui Roboto padrão Material |
| Identidade | Logo gerado em SVG (mark geométrico + wordmark) | Sem dependência de arte profissional |
| Material Icons | **Mantém** (`mat-icon` + ícones Material Icons font) | Já está integrado, é parte do Material |

## 4. Stack técnica (sem mudança de pacotes)

| Camada | Status |
|---|---|
| `@angular/core@21` | mantido |
| `@angular/material@21` | **mantido** (oposto do PR anterior) |
| `@angular/cdk@21` | mantido |
| `@angular/animations@21` | mantido |
| Tipografia (CSS) | Roboto → **Inter** (Google Fonts CDN) |
| Build | `@angular/build` sem alteração |
| Pacotes a adicionar | **nenhum** |
| Pacotes a remover | **nenhum** |

## 5. Fundação visual (via `mat.theme()` + custom CSS variables)

### 5.1 Tema Material 3 customizado em `styles.scss`

```scss
@use '@angular/material' as mat;

html {
  color-scheme: dark;
  @include mat.theme((
    color: (
      primary: mat.$violet-palette,    // indigo é alcançado via overrides
      tertiary: mat.$cyan-palette,
      theme-type: dark,
    ),
    typography: Inter,
    density: 0,
  ), $overrides: (
    // Cores principais (indigo)
    primary: #6366F1,
    on-primary: #FFFFFF,
    primary-container: #312E81,
    on-primary-container: #C7D2FE,

    // Tertiary (cyan)
    tertiary: #22D3EE,
    on-tertiary: #083344,
    tertiary-container: #164E63,
    on-tertiary-container: #67E8F9,

    // Superfícies dark customizadas
    surface: #181B23,
    surface-dim: #0F1117,
    surface-bright: #1F232D,
    surface-container-lowest: #0F1117,
    surface-container-low: #15171F,
    surface-container: #181B23,
    surface-container-high: #1F232D,
    surface-container-highest: #2A2F3A,
    on-surface: #E4E6EA,
    on-surface-variant: #9BA0AA,
    outline: #2A2F3A,
    outline-variant: #1F232D,

    // Background
    background: #0F1117,
    on-background: #E4E6EA,

    // Estados
    error: #EF4444,
    on-error: #FFFFFF,
    error-container: rgba(239,68,68,0.18),
    on-error-container: #FCA5A5,

    // Shape (raios)
    corner-extra-small: 6px,
    corner-small: 8px,
    corner-medium: 12px,
    corner-large: 16px,
    corner-extra-large: 24px,
  ));
}

body {
  background: var(--mat-sys-background);
  color: var(--mat-sys-on-surface);
  font: var(--mat-sys-body-medium);
  margin: 0;
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
}
```

### 5.2 CSS variables custom (complementares)

```scss
:root {
  // Cores derivadas (uso direto em componentes custom)
  --pgr-grad-brand: linear-gradient(135deg, #6366F1 0%, #22D3EE 100%);
  --pgr-glow-indigo: 0 8px 20px rgba(99, 102, 241, 0.30);
  --pgr-shadow-deep: 0 20px 60px rgba(0, 0, 0, 0.40);

  // Status cores semânticas (além do error de Material)
  --pgr-ok: #10B981;
  --pgr-warn: #F59E0B;

  // Motion
  --pgr-motion-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);

  // Fontes
  --pgr-font-mono: "JetBrains Mono", ui-monospace, monospace;
}

// prefers-reduced-motion: derruba transições
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

// Scrollbar discreta dark
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-track { background: var(--mat-sys-surface-dim); }
::-webkit-scrollbar-thumb { background: var(--mat-sys-outline); border-radius: 5px; }
::-webkit-scrollbar-thumb:hover { background: var(--mat-sys-on-surface-variant); }
```

### 5.3 Carregamento de fontes (em `index.html`)

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
<link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet" />
```

Roboto sai. Material Icons font **fica** (mat-icon depende).

## 6. Identidade — logo

**Mark:** SVG inline 32×32 — pentágono assimétrico (`M6 6 L16 6 L26 16 L16 26 L6 26 Z`) com stroke branco 2.5 + ponto central 3px, sobre fundo `--pgr-grad-brand`. Borda arredondada 8-14px (varia por variante).

**Wordmark:** `PGR Tecnologia` em Inter 600, kerning -0.02em.

**Variantes:**
- Sidebar header: mark 30px + wordmark 14px
- Login card: mark 40px + wordmark 16px, mais glow
- Favicon: mark escalado em SVG (`frontend/public/favicon.svg`)

Componente Angular standalone: `frontend/src/app/shared/ui/logo/logo.component.ts` com `input()` para variante.

## 7. Componentes shared/ (custom over Material)

Wrappers visuais sobre componentes Material. Tudo standalone Angular, SCSS local.

| Componente | Função | Built on |
|---|---|---|
| `AppLogoComponent` | Logo (mark + wordmark) | SVG inline |
| `AvatarComponent` | Círculo gradient com iniciais | `<span>` estilizado |
| `PageHeaderComponent` | Crumb + título + sub padronizado | HTML semântico + SCSS |
| `StatCardComponent` | Card de estatística do dashboard | wrapper sobre `mat-card` |
| `ActionCardComponent` | Card de ação navegável do dashboard | wrapper sobre `mat-card` + `routerLink` |
| `EmptyStateComponent` | Estado vazio padronizado | HTML + ng-content slot |

Util compartilhado: `avatar-gradient.util.ts` — função pura `gradientFromString(str)` que retorna 1 de 5 paletas, e `initialsFrom(str)` para extrair iniciais. Com testes Vitest.

## 8. Telas — redesign (mantendo componentes Material)

### 8.1 Login (`/login`)

- `mat-card` centralizada com max-width 420px, padding 36px 32px, raio 16px
- Logo no topo (variante `login-card`) acima de divisor sutil
- H1 "Entrar na sua conta" + subtítulo
- 2 `mat-form-field appearance="outline"`: E-mail, Senha
- Toggle de mostrar senha via `mat-icon-button` matSuffix
- `mat-raised-button color="primary"` full-width "Entrar"
- Link "Cadastre-se" no rodapé via `<a routerLink>`
- **Fundo**: gradiente radial duplo (indigo top-right + cyan bottom-left) sobre `--mat-sys-background` + grid sutil 32px com linhas brancas a 1.5% opacidade
- **Estados**: erro vermelho via `--mat-sys-error-container` acima do form; carregando = `mat-spinner` inline no botão

### 8.2 Cadastro (`/cadastro`)

Mesma estrutura do login. 4 `mat-form-field`: nome, e-mail, senha, confirmar senha. Indicador de senha forte ao vivo (4 critérios com check verde quando atendido) via lista semântica + `mat-icon` "check_circle".

### 8.3 Shell (`/app/*` wrapper)

- `mat-sidenav-container` 100vh
- `mat-sidenav` 240px modo `side` em desktop, `over` em mobile
  - Brand (mark + wordmark) no topo com divisor `mat-divider`
  - 2 seções rotuladas via `<span class="nav-section-label">` ("Principal", "Administração" só se admin)
  - Cada item: `<a mat-list-item routerLink routerLinkActive="active-nav">` com `<mat-icon matListItemIcon>` + texto
  - Item ativo: borda esquerda 3px indigo + `--mat-sys-primary-container` como background
  - Rodapé: `<app-avatar>` + nome/email + `mat-icon-button` logout
- **Sem `mat-toolbar` azul gigante** — só uma topbar minimalista mobile com hamburguer (`mat-icon-button` + `mat-icon menu`)
- Conteúdo principal `mat-sidenav-content` com padding 24-32px e max-width 1280px

### 8.4 Dashboard (`/app/dashboard`)

- `<app-page-header>` com crumb "Dashboard" + título "Bem-vindo(a), {nome}" + subtítulo
- 3 `<app-stat-card>` (wrappers sobre `mat-card`): Usuários ativos, Endereços, Eventos auditoria (24h)
  - Cada card: label uppercase + número grande (28px 700) + delta com ícone
- 2-4 `<app-action-card>` (wrappers sobre `mat-card`): Minha Conta, Endereços, (admin) Usuários, Auditoria
  - Hover: borda primary + `translateY(-1px)` via SCSS transition

Stats consumidos via novo `EstatisticasService` (forkJoin sobre `/usuarios`, `/enderecos`, `/auditoria` com `size=1` lendo `totalElementos`). Falha silenciosa → 0.

### 8.5 Lista de usuários (`/app/usuarios` — admin)

- `<app-page-header>` crumb "Administração" + título "Usuários" + sub
- Toolbar customizada: campo de busca (`mat-form-field appearance="outline"` compacto) + `mat-raised-button color="primary"` "+ Novo usuário"
- `mat-table` com 5 colunas: Nome (com `<app-avatar>` à esquerda), E-mail, Papel (`mat-chip` customizado), Status (dot colorido + texto), Cadastrado (data), ações (`mat-icon-button` "more_vert" com `mat-menu` "Excluir")
- Header da tabela: bg `--mat-sys-surface-container-high`, label uppercase
- Linhas com hover sutil
- `mat-paginator` no rodapé, estilizado dark

Busca + filtros **client-side** sobre a página atualmente carregada (consistente com volume atual de dados). Paginação no backend permanece.

### 8.6 Lista de endereços (`/app/enderecos`)

Mesmo padrão da lista de usuários. Colunas: CEP (font-mono), Logradouro+Número, Bairro, Cidade, UF, ações (editar + excluir).

**Empty state** (lista vazia): `<app-empty-state>` com ícone `mat-icon` "location_off" em círculo indigo + texto + `mat-raised-button` "+ Adicionar endereço".

### 8.7 Form de endereço (`mat-dialog`)

`mat-dialog` customizada via override de tokens (`--mat-dialog-container-color`, etc.) para superfície dark. Max-width 480px.

- Header: título "Novo/Editar endereço" + `mat-icon-button` close (X)
- Form com `mat-form-field` para todos os campos
- CEP busca ViaCEP automaticamente (debounce 600ms) — indicador `mat-spinner` matSuffix
- Footer: `mat-button` "Cancelar" + `mat-raised-button color="primary"` "Salvar"

### 8.8 Minha conta (`/app/minha-conta`)

`<app-page-header>` + `mat-card` max-width 560px.

- `<app-avatar size="64">` + nome/email/papel `<mat-chip>` no topo do card
- Form `mat-form-field`: Nome, E-mail
- `mat-raised-button` "Salvar alterações" no rodapé
- Feedback de sucesso/erro via `MatSnackBar` (Material puro) — mantém comportamento original

### 8.9 Auditoria (`/app/auditoria` — admin)

`mat-table` padrão (mesmo template das outras listas). Colunas: Ação, Entidade (com ID curto em font-mono), Sucesso (dot verde/vermelho), Data/Hora. `mat-paginator` no rodapé.

## 9. Microinterações

Tudo via SCSS transitions e `mat.theme()` motion tokens.

- **Hover em card customizado:** transição 150ms (border-color + translateY)
- **Hover em botão Material:** comportamento padrão (ripple) preservado
- **Foco em `mat-form-field`:** ring indigo do próprio Material
- **Dialog open/close:** animação padrão Material preservada
- **Loading inicial:** `mat-spinner` (Material puro)
- **Toast:** `MatSnackBar` (Material puro)

Sem libs de animação extras. Sem `tw-animate-css`.

## 10. Responsividade

Via `@angular/cdk/layout` `BreakpointObserver` e media queries SCSS.

| Breakpoint | Comportamento |
|---|---|
| `< 768px` (mobile) | `mat-sidenav` modo `over` (drawer com hamburguer). Login: card único centralizado, fundo gradiente preservado. Tabelas: scroll horizontal natural. Dashboard: cards em 1 coluna. |
| `768px – 1024px` (tablet) | Sidenav modo `side`. Dashboard 3 stats em linha + 2 action cards. Tabelas com colunas opcionalmente ocultas via `*ngIf` baseado em viewport. |
| `≥ 1024px` (desktop) | Layout completo. Max-width 1280px no conteúdo. |

## 11. Acessibilidade

- Componentes Material trazem semântica/ARIA corretos
- Contraste WCAG AA garantido pelos tokens dark (`on-surface` sobre `surface` = ~13:1)
- `mat-button`, `mat-icon-button` têm focus ring nativo do Material
- `mat.theme` motion tokens caem para 0ms em `prefers-reduced-motion`
- Labels associadas a inputs via `mat-label` (Material)

## 12. Escopo

### Está no escopo
- Customizar tema Material 3 via `mat.theme()` + `mat.theme-overrides`
- Trocar fonte Roboto → Inter (Google Fonts CDN)
- Logo SVG inline + favicon SVG
- Componentes shared/ (Logo, Avatar, PageHeader, StatCard, ActionCard, EmptyState) + util avatarGradient com testes
- Redesign visual das 9 telas existentes mantendo componentes Material
- Adicionar `EstatisticasService` para dashboard
- Manter funcionalidade idêntica e todos os `data-testid` existentes

### NÃO está no escopo
- Qualquer mudança no backend
- Mudanças em rotas, guards, interceptors, services Angular (exceto adicionar EstatisticasService)
- **Trocar ou adicionar lib UI** (Tailwind, Spartan, PrimeNG, etc.) — proibido por decisão firme
- Light mode
- i18n
- Novas features funcionais
- Testes E2E novos

## 13. Critérios de aceite

1. **Build limpo:** `npm run build` em `frontend/` passa sem warnings novos
2. **Stack inalterada:** `package.json` continua com `@angular/material@21`; nenhum pacote novo (Tailwind, Spartan, PrimeNG, etc.) presente
3. **Tema customizado:** `styles.scss` usa `mat.theme()` com paleta indigo+ciano dark; Inter como typography
4. **9 telas redesenhadas:** todas com a fundação visual desta spec
5. **Logo presente:** mark SVG + wordmark em login + sidebar; favicon trocado
6. **Funcionalidade preservada:** login, cadastro, CRUD usuários/endereços, ViaCEP, auditoria, logout — todos funcionam
7. **`data-testid` preservados:** todos os atributos usados pelos testes E2E permanecem (mesmo lugar ou equivalente óbvio)
8. **Responsivo:** viewport 375px (mobile) sem overflow, sidebar vira drawer
9. **Acessível:** Tab funciona em todas as telas, focus visível
10. **Docker:** `docker compose up` sobe os 3 services e a aplicação carrega corretamente

## 14. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| `mat.theme-overrides` não aceitar todos os tokens listados | Doc Angular Material confirma suporte para tokens de cor, shape e typography. Caso algum token específico não exista no Material 3 atual, usar `::ng-deep` em styles globais como fallback |
| Customização não chega ao visual desejado | Aceitar gap conhecido: Material customizado vai ficar ~80% do "Linear/Vercel". O cheiro Material persiste em alguns componentes (raised button arredondado, mat-form-field com label flutuante) — é trade-off explícito por manter a stack |
| Inter como tipografia Material exige config especial | `mat.theme` aceita string em `typography` (e.g. `typography: Inter`). Validar se precisa de mixin custom para mapear escala |
| Mudanças visuais quebram testes existentes | `data-testid` preservados explicitamente. Smoke + E2E após cada fase |

---

**Próximo passo:** plano de implementação enxuto via writing-plans, dividido em fases ordenadas por dependência, mantendo o app funcional em cada commit.
