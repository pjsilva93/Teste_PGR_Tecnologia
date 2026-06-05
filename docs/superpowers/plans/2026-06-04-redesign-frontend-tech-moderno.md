# Redesign Frontend Tech Moderno — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir Angular Material 21 por Tailwind CSS v4 + Spartan/ng no frontend, redesenhar as 9 telas existentes com identidade visual "Tech Moderno" (indigo + ciano, dark-only) preservando toda funcionalidade atual.

**Architecture:** Migração incremental tela-por-tela. Tailwind + Spartan instalados primeiro, conviver com Material durante migração, remover Material apenas quando última tela for migrada. Tokens CSS centralizados em `styles.css`. Componentes compartilhados (logo, avatar, page-header) extraídos para `src/app/shared/`. Sem mudanças no backend, services, rotas ou guards.

**Tech Stack:** Angular 21 · Tailwind CSS v4 · Spartan/ng (`@spartan-ng/brain` + `@spartan-ng/ui-*` copy-paste) · Angular CDK (mantém) · Inter + JetBrains Mono via Google Fonts · SVG inline (Lucide) para ícones.

**Spec de referência:** `docs/superpowers/specs/2026-06-04-redesign-frontend-tech-moderno-design.md`

---

## File Structure

### Arquivos a CRIAR

| Caminho | Responsabilidade |
|---|---|
| `frontend/.postcssrc.json` | Config PostCSS para Tailwind v4 |
| `frontend/src/styles.css` | Estilos globais + tokens CSS + imports Tailwind (substitui `styles.scss`) |
| `frontend/src/app/shared/ui/logo/logo.component.ts` | Logo (mark SVG + wordmark) com variantes de tamanho |
| `frontend/src/app/shared/ui/avatar/avatar.component.ts` | Avatar circular com gradient hash + iniciais |
| `frontend/src/app/shared/ui/avatar/avatar-gradient.util.ts` | Função pura `gradientFromString(str)` — hash → uma de 5 paletas |
| `frontend/src/app/shared/ui/avatar/avatar-gradient.util.spec.ts` | Testes do util |
| `frontend/src/app/shared/ui/page-header/page-header.component.ts` | Cabeçalho de página (crumb + título + sub) |
| `frontend/src/app/shared/ui/badge/badge.component.ts` | Badge colorido (papel, status) — wrapper de `hlm-badge` com presets |
| `frontend/src/app/shared/ui/stat-card/stat-card.component.ts` | Card de estatística do dashboard |
| `frontend/src/app/shared/ui/action-card/action-card.component.ts` | Card de ação navegável do dashboard |
| `frontend/src/app/shared/ui/empty-state/empty-state.component.ts` | Empty state padronizado |
| `frontend/src/app/shared/ui/search-toolbar/search-toolbar.component.ts` | Toolbar de lista (busca + filtros + CTA) |
| `frontend/src/app/shared/ui/pagination/pagination.component.ts` | Paginação compacta |
| `frontend/src/app/shared/ui/drawer/drawer.component.ts` | Wrapper de drawer mobile sobre CDK overlay |
| `frontend/src/app/shared/icons/icon-*.component.ts` | 1 componente Angular por ícone SVG inline |
| `frontend/src/app/shared/icons/index.ts` | Re-export de todos os ícones |
| `frontend/src/app/core/services/estatisticas.service.ts` | Service que agrega counts para dashboard |
| `frontend/public/favicon.svg` | Favicon SVG (logo mark) |

### Arquivos a MODIFICAR

| Caminho | Mudança |
|---|---|
| `frontend/package.json` | Adicionar Tailwind v4 + Spartan; remover `@angular/material` no fim |
| `frontend/angular.json` | Trocar `styles.scss` → `styles.css`; `inlineStyleLanguage: scss` → `css` |
| `frontend/src/index.html` | Trocar Roboto/Material Icons por Inter + JetBrains Mono; trocar favicon |
| `frontend/src/app/features/autenticacao/login/login.component.{ts,html,scss}` | Reescrever com Tailwind + Spartan |
| `frontend/src/app/features/autenticacao/cadastro/cadastro.component.{ts,html,scss}` | Reescrever idem |
| `frontend/src/app/features/shell/shell.component.{ts,html,scss}` | Reescrever idem |
| `frontend/src/app/features/dashboard/dashboard.component.ts` | Reescrever (template inline) |
| `frontend/src/app/features/usuarios/lista/usuarios-lista.component.{ts,html,scss}` | Reescrever idem |
| `frontend/src/app/features/usuarios/minha-conta/minha-conta.component.{ts,html,scss}` | Reescrever idem |
| `frontend/src/app/features/enderecos/lista/enderecos-lista.component.{ts,html,scss}` | Reescrever idem |
| `frontend/src/app/features/enderecos/form/endereco-form-dialog.component.{ts,html,scss}` | Reescrever idem |
| `frontend/src/app/features/auditoria/auditoria.component.{ts,html,scss}` | Reescrever idem |

### Arquivos a DELETAR (após migração completa)

| Caminho | Razão |
|---|---|
| `frontend/src/styles.scss` | Substituído por `styles.css` |
| `frontend/src/app/features/**/*.scss` | Tudo vira Tailwind utility; SCSS por feature deixa de ser necessário |

---

## Convenções do plano

- **Testes:** o frontend usa **Vitest** (`@angular/build:unit-test`). Comando: `npm test` em `frontend/`. Testes vão em `*.spec.ts` ao lado do código.
- **TDD pragmático:** para *utilities puras* (ex: `avatarGradient`), escrever teste primeiro. Para *componentes visuais*, o "teste" é o build limpo + smoke manual descrito em cada task. Não fingir TDD onde ele não faz sentido.
- **Commits:** após cada task. Mensagens curtas em PT-BR (segue convenção do repo: `feat(escopo): ação`, `style:`, `chore:`, `refactor:`).
- **Working directory:** todos os comandos rodam de `frontend/` salvo nota em contrário.
- **Coexistência Material/Spartan:** durante Fases 1-10, ambas as libs convivem. Material só sai na Fase 12. Build e app devem continuar funcionais entre tasks.
- **Quando o comando esperado falhar:** parar, reportar erro real, não fingir sucesso. O usuário tem `/verify` disponível para validar manualmente cada fase.

---

## Fase 0 — Preparação

### Task 0.1: Criar branch de trabalho

**Files:**
- Modify: `(git)` — apenas branch

- [ ] **Step 1: Garantir working tree limpo**

Run a partir da raiz do repo:
```bash
git status
```
Expected: `nothing to commit, working tree clean` (ignorar `docs/.~lock.Teste.docx#` que é arquivo de lock do Word).

- [ ] **Step 2: Criar e checkout branch**

```bash
git checkout -b redesign/frontend-tech-moderno
```
Expected: `Switched to a new branch 'redesign/frontend-tech-moderno'`

- [ ] **Step 3: Push inicial para rastrear remote**

```bash
git push -u origin redesign/frontend-tech-moderno
```
Expected: branch criada no remote.

---

### Task 0.2: Smoke baseline (app atual funciona)

**Files:**
- Read only: tudo

- [ ] **Step 1: Subir backend + frontend com Docker**

A partir da raiz:
```bash
docker compose up -d
```
Expected: 3 services (db, backend, frontend) saudáveis. Esperar ~30s.

- [ ] **Step 2: Smoke manual**

Abrir `http://localhost` no navegador. Verificar:
1. Página de login carrega
2. Login com `admin@pgr.com.br / Admin@123` funciona
3. Dashboard, Usuários, Endereços, Auditoria abrem sem console error
4. Logout funciona

- [ ] **Step 3: Parar containers**

```bash
docker compose down
```

- [ ] **Step 4: Nada a commitar** — esta task é só baseline. Seguir para Fase 1.

---

## Fase 1 — Tailwind v4 + tokens CSS

### Task 1.1: Instalar Tailwind v4 + PostCSS

**Files:**
- Modify: `frontend/package.json`

- [ ] **Step 1: Instalar dependências**

`cd frontend/` e:
```bash
npm install -D tailwindcss@^4 @tailwindcss/postcss postcss
```
Expected: pacotes em `devDependencies`, `npm install` sai sem erro.

- [ ] **Step 2: Criar `.postcssrc.json`**

Conteúdo de `frontend/.postcssrc.json`:
```json
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/package.json frontend/package-lock.json frontend/.postcssrc.json
git commit -m "chore(frontend): adicionar tailwind v4 e postcss"
```

---

### Task 1.2: Renomear styles.scss → styles.css e configurar layers

**Files:**
- Delete: `frontend/src/styles.scss`
- Create: `frontend/src/styles.css`
- Modify: `frontend/angular.json`

- [ ] **Step 1: Deletar `styles.scss`**

```bash
git rm frontend/src/styles.scss
```

- [ ] **Step 2: Criar `frontend/src/styles.css`**

Conteúdo completo:
```css
@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "tailwindcss/utilities.css";

@import "@spartan-ng/brain/hlm-tailwind-preset.css";

/* === TOKENS DE COR — superfícies (dark only) === */
:root {
  --bg-0: #08080F;
  --bg-1: #0F1117;
  --bg-2: #15171F;
  --border: #1F2937;
  --border-soft: #1A1D26;

  /* Marca */
  --primary: #6366F1;
  --primary-2: #818CF8;
  --primary-dim: #312E81;
  --accent: #22D3EE;

  /* Estado */
  --ok: #10B981;
  --warn: #F59E0B;
  --err: #EF4444;

  /* Texto */
  --text-1: #E5E7EB;
  --text-2: #9CA3AF;
  --text-3: #6B7280;

  /* Gradiente da marca */
  --grad-brand: linear-gradient(135deg, #6366F1 0%, #22D3EE 100%);

  /* Forma */
  --radius-sm: 4px;
  --radius: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;

  /* Sombras */
  --shadow-glow: 0 8px 20px rgba(99, 102, 241, 0.30);
  --shadow-ring: 0 0 0 3px rgba(99, 102, 241, 0.20);
  --shadow-deep: 0 20px 60px rgba(0, 0, 0, 0.40);

  /* Motion */
  --motion-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --motion-medium: 200ms cubic-bezier(0.4, 0, 0.2, 1);

  /* Fontes */
  --font-sans: "Inter", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}

/* Aliases Tailwind utility — usados via theme inline abaixo */
@theme inline {
  --color-bg-0: var(--bg-0);
  --color-bg-1: var(--bg-1);
  --color-bg-2: var(--bg-2);
  --color-border-strong: var(--border);
  --color-border-soft: var(--border-soft);
  --color-primary: var(--primary);
  --color-primary-2: var(--primary-2);
  --color-primary-dim: var(--primary-dim);
  --color-accent: var(--accent);
  --color-ok: var(--ok);
  --color-warn: var(--warn);
  --color-err: var(--err);
  --color-text-1: var(--text-1);
  --color-text-2: var(--text-2);
  --color-text-3: var(--text-3);
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);
}

/* === BASE === */
html, body {
  height: 100%;
  margin: 0;
  background: var(--bg-0);
  color: var(--text-1);
  font-family: var(--font-sans);
  font-feature-settings: "cv11", "ss01";
  -webkit-font-smoothing: antialiased;
  color-scheme: dark;
}

/* Scrollbar discreta dark */
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-track { background: var(--bg-0); }
::-webkit-scrollbar-thumb { background: var(--border); border-radius: 5px; }
::-webkit-scrollbar-thumb:hover { background: var(--text-3); }

/* prefers-reduced-motion: derruba todas as transições */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

- [ ] **Step 3: Atualizar `angular.json`**

Em `frontend/angular.json`, alterar 2 linhas:

`"inlineStyleLanguage": "scss"` → `"inlineStyleLanguage": "css"`

E na lista `"styles"`:
```json
"styles": [
  "src/styles.css"
]
```

- [ ] **Step 4: Build de verificação**

`cd frontend/` e:
```bash
npm run build
```
Expected: build sucede sem erro. Pode aparecer warning sobre `mat.theme()` não existir mais (esperado e ignorado — vamos lidar quando consumirmos novamente os tokens Material no Fase 12).

Se Material quebrar build agora, **STOP** e reportar erro real (não tentar mascarar).

- [ ] **Step 5: Commit**

```bash
git add frontend/src/styles.css frontend/angular.json
git rm frontend/src/styles.scss
git commit -m "style(frontend): substituir styles.scss por styles.css com tokens dark"
```

---

### Task 1.3: Trocar fontes em index.html

**Files:**
- Modify: `frontend/src/index.html`

- [ ] **Step 1: Substituir bloco de fontes**

Em `frontend/src/index.html`, substituir as 3 linhas:
```html
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500&display=swap" rel="stylesheet" />
<link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet" />
```

Por:
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
```

(Material Icons font REMOVIDO — vamos usar SVG inline. Roboto REMOVIDO.)

- [ ] **Step 2: Build de verificação**

```bash
npm run build
```
Expected: build passa.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/index.html
git commit -m "style(frontend): trocar fontes para Inter + JetBrains Mono"
```

---

## Fase 2 — Spartan/ng setup

### Task 2.1: Instalar Spartan brain + CLI

**Files:**
- Modify: `frontend/package.json`

- [ ] **Step 1: Instalar pacotes**

`cd frontend/` e:
```bash
npm install @spartan-ng/brain
npm install -D @spartan-ng/cli
```
Expected: `@spartan-ng/brain` em deps, `@spartan-ng/cli` em devDeps.

- [ ] **Step 2: Verificar `@angular/cdk` continua presente**

`grep '@angular/cdk' frontend/package.json` deve listar `@angular/cdk` (já estava).

- [ ] **Step 3: Build de verificação**

```bash
npm run build
```
Expected: passa.

- [ ] **Step 4: Commit**

```bash
git add frontend/package.json frontend/package-lock.json
git commit -m "chore(frontend): instalar @spartan-ng/brain + cli"
```

---

### Task 2.2: Gerar componentes Spartan necessários

**Files:**
- Create: `frontend/src/app/shared/spartan/**` (gerados pelo CLI)

- [ ] **Step 1: Rodar gerador para cada componente da spec**

`cd frontend/` e gerar os componentes listados (responder ao prompt do CLI com o caminho `src/app/shared/spartan` quando perguntar):

```bash
ng g @spartan-ng/cli:ui --name=button
ng g @spartan-ng/cli:ui --name=input
ng g @spartan-ng/cli:ui --name=label
ng g @spartan-ng/cli:ui --name=badge
ng g @spartan-ng/cli:ui --name=table
ng g @spartan-ng/cli:ui --name=dialog
ng g @spartan-ng/cli:ui --name=sonner
ng g @spartan-ng/cli:ui --name=popover
ng g @spartan-ng/cli:ui --name=spinner
ng g @spartan-ng/cli:ui --name=skeleton
ng g @spartan-ng/cli:ui --name=pagination
```

Se o CLI não aceitar `--name=`, rodar `ng g @spartan-ng/cli:ui` interativamente e selecionar cada componente.

Expected: arquivos criados em `src/app/shared/spartan/ui/<componente>/` (ou caminho similar — adaptar referências futuras se o CLI escolher outro lugar).

- [ ] **Step 2: Build de verificação**

```bash
npm run build
```
Expected: passa. Se algum componente Spartan falhar import, verificar caminho gerado e ajustar.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/shared/spartan
git commit -m "feat(frontend): gerar componentes spartan-ng (button, input, table, dialog, ...)"
```

---

## Fase 3 — Componentes compartilhados

### Task 3.1: Util `avatarGradient` com TDD

**Files:**
- Create: `frontend/src/app/shared/ui/avatar/avatar-gradient.util.ts`
- Create: `frontend/src/app/shared/ui/avatar/avatar-gradient.util.spec.ts`

- [ ] **Step 1: Criar test file PRIMEIRO**

Conteúdo de `frontend/src/app/shared/ui/avatar/avatar-gradient.util.spec.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { gradientFromString, initialsFrom } from './avatar-gradient.util';

describe('gradientFromString', () => {
  it('retorna uma string CSS linear-gradient', () => {
    const result = gradientFromString('Ana Silva');
    expect(result).toMatch(/^linear-gradient\(135deg, #[0-9A-F]{6} 0%, #[0-9A-F]{6} 100%\)$/);
  });

  it('é determinístico para a mesma entrada', () => {
    expect(gradientFromString('Bruno Costa')).toBe(gradientFromString('Bruno Costa'));
  });

  it('escolhe paletas diferentes para entradas diferentes (provavelmente)', () => {
    const a = gradientFromString('Ana');
    const b = gradientFromString('Bruno');
    const c = gradientFromString('Carlos');
    const d = gradientFromString('Daniela');
    const e = gradientFromString('Eduardo');
    const distintos = new Set([a, b, c, d, e]).size;
    expect(distintos).toBeGreaterThanOrEqual(3);
  });

  it('lida com string vazia sem quebrar', () => {
    expect(() => gradientFromString('')).not.toThrow();
    expect(gradientFromString('')).toMatch(/^linear-gradient/);
  });
});

describe('initialsFrom', () => {
  it('retorna duas iniciais maiúsculas de nome composto', () => {
    expect(initialsFrom('Ana Silva')).toBe('AS');
  });

  it('retorna uma inicial quando só há um nome', () => {
    expect(initialsFrom('Ana')).toBe('A');
  });

  it('retorna as iniciais do primeiro e último em nomes longos', () => {
    expect(initialsFrom('Ana Maria de Souza Lima')).toBe('AL');
  });

  it('retorna ? para entrada vazia', () => {
    expect(initialsFrom('')).toBe('?');
    expect(initialsFrom('   ')).toBe('?');
  });
});
```

- [ ] **Step 2: Rodar teste para confirmar que falha**

```bash
npm test -- --run avatar-gradient.util
```
Expected: FAIL — módulo `./avatar-gradient.util` não existe.

- [ ] **Step 3: Implementar o util**

Conteúdo de `frontend/src/app/shared/ui/avatar/avatar-gradient.util.ts`:
```typescript
const PALETAS: readonly [string, string][] = [
  ['#6366F1', '#22D3EE'], // indigo → cyan
  ['#A855F7', '#EC4899'], // violet → pink
  ['#10B981', '#22D3EE'], // emerald → cyan
  ['#F59E0B', '#EF4444'], // amber → red
  ['#3B82F6', '#A855F7'], // blue → violet
];

function djb2(input: string): number {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = ((h << 5) + h + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function gradientFromString(input: string): string {
  const idx = djb2(input) % PALETAS.length;
  const [a, b] = PALETAS[idx];
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
}

export function initialsFrom(input: string): string {
  const limpo = (input ?? '').trim();
  if (!limpo) return '?';
  const partes = limpo.split(/\s+/);
  if (partes.length === 1) return partes[0][0]!.toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}
```

- [ ] **Step 4: Rodar teste para confirmar que passa**

```bash
npm test -- --run avatar-gradient.util
```
Expected: PASS — todos os testes verdes.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/app/shared/ui/avatar/avatar-gradient.util.ts frontend/src/app/shared/ui/avatar/avatar-gradient.util.spec.ts
git commit -m "feat(frontend): util gradientFromString + initialsFrom com testes"
```

---

### Task 3.2: Componente `Avatar`

**Files:**
- Create: `frontend/src/app/shared/ui/avatar/avatar.component.ts`

- [ ] **Step 1: Criar componente**

Conteúdo de `frontend/src/app/shared/ui/avatar/avatar.component.ts`:
```typescript
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { gradientFromString, initialsFrom } from './avatar-gradient.util';

@Component({
  selector: 'app-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center justify-center rounded-full font-semibold select-none text-white"
      [style.width.px]="size()"
      [style.height.px]="size()"
      [style.fontSize.px]="fontSize()"
      [style.background]="bg()">
      {{ iniciais() }}
    </span>
  `
})
export class AvatarComponent {
  readonly nome = input.required<string>();
  readonly size = input<number>(32);

  readonly bg = computed(() => gradientFromString(this.nome()));
  readonly iniciais = computed(() => initialsFrom(this.nome()));
  readonly fontSize = computed(() => Math.max(10, Math.floor(this.size() * 0.4)));
}
```

- [ ] **Step 2: Smoke test — rodar build**

```bash
npm run build
```
Expected: passa.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/shared/ui/avatar/avatar.component.ts
git commit -m "feat(frontend): componente Avatar com gradient hash"
```

---

### Task 3.3: Componente `LogoComponent` (mark + wordmark)

**Files:**
- Create: `frontend/src/app/shared/ui/logo/logo.component.ts`

- [ ] **Step 1: Criar componente**

Conteúdo de `frontend/src/app/shared/ui/logo/logo.component.ts`:
```typescript
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type LogoVariant = 'sidebar' | 'login-aside' | 'login-hero' | 'mark-only';

@Component({
  selector: 'app-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center" [class.gap-3]="showWordmark()">
      <span
        class="relative inline-flex items-center justify-center overflow-hidden"
        [style.width.px]="markSize()"
        [style.height.px]="markSize()"
        [style.borderRadius.px]="radius()"
        [style.background]="'var(--grad-brand)'"
        [style.boxShadow]="glow() ? '0 8px 24px rgba(99,102,241,0.4)' : 'none'">
        <span class="absolute inset-0" style="background: radial-gradient(circle at 30% 20%, rgba(255,255,255,0.3), transparent 50%);"></span>
        <svg [attr.width]="markSize() * 0.6" [attr.height]="markSize() * 0.6" viewBox="0 0 32 32" fill="none" class="relative">
          <path d="M6 6 L16 6 L26 16 L16 26 L6 26 Z" stroke="white" stroke-width="2.5" stroke-linejoin="round" fill="rgba(255,255,255,0.1)"/>
          <circle cx="16" cy="16" r="3" fill="white"/>
        </svg>
      </span>
      @if (showWordmark()) {
        <span class="font-bold tracking-tight" [style.fontSize.px]="wordSize()">
          PGR<span class="font-medium" style="color: var(--text-3)"> · Tecnologia</span>
        </span>
      }
    </span>
  `
})
export class LogoComponent {
  readonly variant = input<LogoVariant>('sidebar');

  readonly markSize = computed(() => {
    switch (this.variant()) {
      case 'sidebar': return 28;
      case 'login-aside': return 32;
      case 'login-hero': return 56;
      case 'mark-only': return 40;
    }
  });
  readonly wordSize = computed(() => this.variant() === 'login-hero' ? 24 : 15);
  readonly radius = computed(() => this.variant() === 'login-hero' ? 14 : 8);
  readonly glow = computed(() => this.variant() === 'login-hero');
  readonly showWordmark = computed(() => this.variant() !== 'mark-only');
}
```

- [ ] **Step 2: Build**

```bash
npm run build
```
Expected: passa.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/shared/ui/logo/logo.component.ts
git commit -m "feat(frontend): componente Logo (mark SVG + wordmark) com variantes"
```

---

### Task 3.4: Trocar favicon

**Files:**
- Create: `frontend/public/favicon.svg`
- Modify: `frontend/src/index.html`

- [ ] **Step 1: Criar `frontend/public/favicon.svg`**

Conteúdo:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6366F1"/>
      <stop offset="100%" stop-color="#22D3EE"/>
    </linearGradient>
  </defs>
  <rect width="32" height="32" rx="6" fill="url(#g)"/>
  <path d="M6 6 L16 6 L26 16 L16 26 L6 26 Z" stroke="white" stroke-width="2.5" stroke-linejoin="round" fill="rgba(255,255,255,0.1)"/>
  <circle cx="16" cy="16" r="3" fill="white"/>
</svg>
```

- [ ] **Step 2: Atualizar `index.html`**

Em `frontend/src/index.html`, substituir:
```html
<link rel="icon" type="image/x-icon" href="favicon.ico" />
```
Por:
```html
<link rel="icon" type="image/svg+xml" href="favicon.svg" />
```

- [ ] **Step 3: Build**

```bash
npm run build
```
Expected: passa.

- [ ] **Step 4: Commit**

```bash
git add frontend/public/favicon.svg frontend/src/index.html
git commit -m "feat(frontend): favicon SVG com gradiente da marca"
```

---

### Task 3.5: Componentes de ícone SVG (lucide)

**Files:**
- Create: `frontend/src/app/shared/icons/icon-dashboard.component.ts`
- Create: `frontend/src/app/shared/icons/icon-user.component.ts`
- Create: `frontend/src/app/shared/icons/icon-map-pin.component.ts`
- Create: `frontend/src/app/shared/icons/icon-users.component.ts`
- Create: `frontend/src/app/shared/icons/icon-clock.component.ts`
- Create: `frontend/src/app/shared/icons/icon-menu.component.ts`
- Create: `frontend/src/app/shared/icons/icon-logout.component.ts`
- Create: `frontend/src/app/shared/icons/icon-plus.component.ts`
- Create: `frontend/src/app/shared/icons/icon-search.component.ts`
- Create: `frontend/src/app/shared/icons/icon-eye.component.ts`
- Create: `frontend/src/app/shared/icons/icon-eye-off.component.ts`
- Create: `frontend/src/app/shared/icons/icon-trash.component.ts`
- Create: `frontend/src/app/shared/icons/icon-edit.component.ts`
- Create: `frontend/src/app/shared/icons/icon-check.component.ts`
- Create: `frontend/src/app/shared/icons/icon-x.component.ts`
- Create: `frontend/src/app/shared/icons/icon-more.component.ts`
- Create: `frontend/src/app/shared/icons/icon-arrow-right.component.ts`
- Create: `frontend/src/app/shared/icons/icon-trending-up.component.ts`
- Create: `frontend/src/app/shared/icons/index.ts`

- [ ] **Step 1: Criar template comum — escrever o primeiro ícone**

Conteúdo de `frontend/src/app/shared/icons/icon-dashboard.component.ts`:
```typescript
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-icon-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
         [attr.aria-label]="'Dashboard'">
      <rect x="3" y="3" width="7" height="9" rx="1"/>
      <rect x="14" y="3" width="7" height="5" rx="1"/>
      <rect x="14" y="12" width="7" height="9" rx="1"/>
      <rect x="3" y="16" width="7" height="5" rx="1"/>
    </svg>
  `
})
export class IconDashboardComponent {
  readonly size = input<number>(16);
}
```

- [ ] **Step 2: Criar os demais ícones — mesmo padrão, mudando selector, class name, viewBox content, aria-label**

Use o template acima como base. Para cada ícone, copie o SVG path do site **lucide.dev** (mesmo formato — viewBox 24×24, stroke-width 2). Cada arquivo é UM componente standalone que aceita `size` input.

**Paths para copiar:**

- `icon-user`: `<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>`
- `icon-map-pin`: `<path d="M12 21s-7-5-7-12a7 7 0 0 1 14 0c0 7-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>`
- `icon-users`: `<circle cx="9" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5"/><path d="M13 20c0-3 3-5 6-5"/>`
- `icon-clock`: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`
- `icon-menu`: `<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>`
- `icon-logout`: `<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>`
- `icon-plus`: `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`
- `icon-search`: `<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>`
- `icon-eye`: `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`
- `icon-eye-off`: `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>`
- `icon-trash`: `<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>`
- `icon-edit`: `<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>`
- `icon-check`: `<polyline points="20 6 9 17 4 12"/>`
- `icon-x`: `<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`
- `icon-more`: `<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>`
- `icon-arrow-right`: `<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`
- `icon-trending-up`: `<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>`

- [ ] **Step 3: Criar `index.ts` agregador**

Conteúdo de `frontend/src/app/shared/icons/index.ts`:
```typescript
export * from './icon-dashboard.component';
export * from './icon-user.component';
export * from './icon-map-pin.component';
export * from './icon-users.component';
export * from './icon-clock.component';
export * from './icon-menu.component';
export * from './icon-logout.component';
export * from './icon-plus.component';
export * from './icon-search.component';
export * from './icon-eye.component';
export * from './icon-eye-off.component';
export * from './icon-trash.component';
export * from './icon-edit.component';
export * from './icon-check.component';
export * from './icon-x.component';
export * from './icon-more.component';
export * from './icon-arrow-right.component';
export * from './icon-trending-up.component';
```

- [ ] **Step 4: Build**

```bash
npm run build
```
Expected: passa.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/app/shared/icons
git commit -m "feat(frontend): 18 icones SVG inline estilo Lucide"
```

---

### Task 3.6: PageHeader component

**Files:**
- Create: `frontend/src/app/shared/ui/page-header/page-header.component.ts`

- [ ] **Step 1: Criar componente**

Conteúdo:
```typescript
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="mb-6">
      @if (crumb()) {
        <div class="text-[11px] uppercase tracking-wider mb-1" style="color: var(--text-3)">{{ crumb() }}</div>
      }
      <h1 class="text-2xl font-semibold tracking-tight" style="color: var(--text-1)">{{ titulo() }}</h1>
      @if (sub()) {
        <p class="text-sm mt-1" style="color: var(--text-2)">{{ sub() }}</p>
      }
    </header>
  `
})
export class PageHeaderComponent {
  readonly crumb = input<string>('');
  readonly titulo = input.required<string>();
  readonly sub = input<string>('');
}
```

- [ ] **Step 2: Build + commit**

```bash
npm run build
git add frontend/src/app/shared/ui/page-header
git commit -m "feat(frontend): componente PageHeader padronizado"
```

---

### Task 3.7: EmptyState component

**Files:**
- Create: `frontend/src/app/shared/ui/empty-state/empty-state.component.ts`

- [ ] **Step 1: Criar componente**

Conteúdo:
```typescript
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div class="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
           style="background: rgba(99,102,241,0.12)">
        <ng-content select="[slot=icon]"></ng-content>
      </div>
      <h3 class="text-base font-semibold" style="color: var(--text-1)">{{ titulo() }}</h3>
      @if (sub()) {
        <p class="text-sm mt-1" style="color: var(--text-3)">{{ sub() }}</p>
      }
      @if (acaoLabel()) {
        <button
          type="button"
          class="mt-4 px-4 py-2 rounded-md text-sm font-medium text-white transition-colors"
          style="background: var(--primary)"
          (click)="acao.emit()">
          {{ acaoLabel() }}
        </button>
      }
    </div>
  `
})
export class EmptyStateComponent {
  readonly titulo = input.required<string>();
  readonly sub = input<string>('');
  readonly acaoLabel = input<string>('');
  readonly acao = output<void>();
}
```

- [ ] **Step 2: Build + commit**

```bash
npm run build
git add frontend/src/app/shared/ui/empty-state
git commit -m "feat(frontend): componente EmptyState"
```

---

### Task 3.8: StatCard e ActionCard (dashboard)

**Files:**
- Create: `frontend/src/app/shared/ui/stat-card/stat-card.component.ts`
- Create: `frontend/src/app/shared/ui/action-card/action-card.component.ts`

- [ ] **Step 1: StatCard**

Conteúdo de `frontend/src/app/shared/ui/stat-card/stat-card.component.ts`:
```typescript
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-lg p-4 border" style="background: var(--bg-1); border-color: var(--border-soft)">
      <div class="text-[11px] uppercase tracking-wider font-medium mb-2" style="color: var(--text-3)">
        {{ label() }}
      </div>
      <div class="text-[26px] font-bold tracking-tight" style="color: var(--text-1)">
        @if (loading()) { <span class="inline-block w-16 h-7 rounded animate-pulse" style="background: var(--bg-2)"></span> }
        @else { {{ valor() }} }
      </div>
      @if (delta()) {
        <div class="text-xs mt-1 flex items-center gap-1" [style.color]="deltaColor()">
          {{ delta() }}
        </div>
      }
    </div>
  `
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly valor = input<string | number>('');
  readonly delta = input<string>('');
  readonly deltaColor = input<string>('var(--ok)');
  readonly loading = input<boolean>(false);
}
```

- [ ] **Step 2: ActionCard**

Conteúdo de `frontend/src/app/shared/ui/action-card/action-card.component.ts`:
```typescript
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-action-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <a [routerLink]="link()" class="group rounded-lg p-4 border flex items-center gap-3 cursor-pointer transition-all duration-150"
       style="background: var(--bg-1); border-color: var(--border-soft); text-decoration: none"
       (mouseenter)="$any($event.target).style.borderColor='var(--primary)'; $any($event.target).style.transform='translateY(-1px)'"
       (mouseleave)="$any($event.target).style.borderColor='var(--border-soft)'; $any($event.target).style.transform='translateY(0)'">
      <div class="w-10 h-10 rounded-md flex items-center justify-center"
           style="background: rgba(99,102,241,0.12); color: var(--primary-2)">
        <ng-content select="[slot=icon]"></ng-content>
      </div>
      <div class="flex-1">
        <div class="font-semibold text-sm" style="color: var(--text-1)">{{ titulo() }}</div>
        <div class="text-xs" style="color: var(--text-3)">{{ descricao() }}</div>
      </div>
      <div style="color: var(--text-3)">→</div>
    </a>
  `
})
export class ActionCardComponent {
  readonly titulo = input.required<string>();
  readonly descricao = input<string>('');
  readonly link = input.required<string>();
}
```

- [ ] **Step 3: Build + commit**

```bash
npm run build
git add frontend/src/app/shared/ui/stat-card frontend/src/app/shared/ui/action-card
git commit -m "feat(frontend): StatCard e ActionCard para dashboard"
```

---

## Fase 4 — Shell (sidebar + topbar + drawer mobile)

### Task 4.1: Reescrever ShellComponent (versão desktop primeiro)

**Files:**
- Modify: `frontend/src/app/features/shell/shell.component.ts`
- Modify: `frontend/src/app/features/shell/shell.component.html`
- Delete: `frontend/src/app/features/shell/shell.component.scss`

- [ ] **Step 1: Reescrever `shell.component.ts`**

Conteúdo completo de `frontend/src/app/features/shell/shell.component.ts`:
```typescript
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LogoComponent } from '../../shared/ui/logo/logo.component';
import { AvatarComponent } from '../../shared/ui/avatar/avatar.component';
import {
  IconDashboardComponent, IconUserComponent, IconMapPinComponent,
  IconUsersComponent, IconClockComponent, IconMenuComponent, IconLogoutComponent
} from '../../shared/icons';

@Component({
  selector: 'app-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    LogoComponent, AvatarComponent,
    IconDashboardComponent, IconUserComponent, IconMapPinComponent,
    IconUsersComponent, IconClockComponent, IconMenuComponent, IconLogoutComponent
  ],
  templateUrl: './shell.component.html'
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  readonly drawerOpen = signal(false);

  toggleDrawer() { this.drawerOpen.update(v => !v); }
  fecharDrawer() { this.drawerOpen.set(false); }
  sair() { this.auth.sair(); }
}
```

- [ ] **Step 2: Reescrever `shell.component.html`**

Conteúdo completo:
```html
<div class="flex h-screen overflow-hidden" style="background: var(--bg-0)">

  <!-- Sidebar (desktop) -->
  <aside
    class="hidden md:flex flex-col w-60 border-r"
    style="background: var(--bg-1); border-color: var(--border-soft)">

    <div class="px-4 pt-5 pb-6">
      <app-logo variant="sidebar"></app-logo>
    </div>

    <nav class="flex-1 px-2 flex flex-col gap-1 overflow-y-auto">
      <div class="text-[10px] uppercase tracking-wider font-semibold px-3 pt-3 pb-1.5" style="color: var(--text-3)">
        Principal
      </div>
      <a routerLink="/app/dashboard" routerLinkActive="active-link" class="nav-item">
        <app-icon-dashboard [size]="16"></app-icon-dashboard><span>Dashboard</span>
      </a>
      <a routerLink="/app/minha-conta" routerLinkActive="active-link" class="nav-item">
        <app-icon-user [size]="16"></app-icon-user><span>Minha Conta</span>
      </a>
      <a routerLink="/app/enderecos" routerLinkActive="active-link" class="nav-item">
        <app-icon-map-pin [size]="16"></app-icon-map-pin><span>Endereços</span>
      </a>

      @if (auth.isAdmin()) {
        <div class="text-[10px] uppercase tracking-wider font-semibold px-3 pt-4 pb-1.5" style="color: var(--text-3)">
          Administração
        </div>
        <a routerLink="/app/usuarios" routerLinkActive="active-link" class="nav-item">
          <app-icon-users [size]="16"></app-icon-users><span>Usuários</span>
        </a>
        <a routerLink="/app/auditoria" routerLinkActive="active-link" class="nav-item">
          <app-icon-clock [size]="16"></app-icon-clock><span>Auditoria</span>
        </a>
      }
    </nav>

    <div class="p-3 mt-auto border-t flex items-center gap-2" style="border-color: var(--border-soft)">
      <app-avatar [nome]="auth.usuario()?.nome ?? '?'" [size]="32"></app-avatar>
      <div class="flex-1 min-w-0">
        <div class="text-xs font-medium truncate" style="color: var(--text-1)">{{ auth.usuario()?.nome }}</div>
        <div class="text-[10px] truncate" style="color: var(--text-3)">{{ auth.usuario()?.email }}</div>
      </div>
      <button type="button" (click)="sair()"
              class="p-1.5 rounded-md transition-colors"
              style="color: var(--text-3)"
              title="Sair">
        <app-icon-logout [size]="16"></app-icon-logout>
      </button>
    </div>
  </aside>

  <!-- Drawer mobile -->
  @if (drawerOpen()) {
    <div class="md:hidden fixed inset-0 z-40" style="background: rgba(0,0,0,0.6)" (click)="fecharDrawer()"></div>
    <aside class="md:hidden fixed inset-y-0 left-0 z-50 w-60 flex flex-col border-r"
           style="background: var(--bg-1); border-color: var(--border-soft)">
      <div class="px-4 pt-5 pb-6 flex justify-between items-center">
        <app-logo variant="sidebar"></app-logo>
        <button (click)="fecharDrawer()" class="p-1" style="color: var(--text-3)">
          ✕
        </button>
      </div>
      <nav class="flex-1 px-2 flex flex-col gap-1 overflow-y-auto" (click)="fecharDrawer()">
        <a routerLink="/app/dashboard" routerLinkActive="active-link" class="nav-item">
          <app-icon-dashboard [size]="16"></app-icon-dashboard><span>Dashboard</span>
        </a>
        <a routerLink="/app/minha-conta" routerLinkActive="active-link" class="nav-item">
          <app-icon-user [size]="16"></app-icon-user><span>Minha Conta</span>
        </a>
        <a routerLink="/app/enderecos" routerLinkActive="active-link" class="nav-item">
          <app-icon-map-pin [size]="16"></app-icon-map-pin><span>Endereços</span>
        </a>
        @if (auth.isAdmin()) {
          <a routerLink="/app/usuarios" routerLinkActive="active-link" class="nav-item">
            <app-icon-users [size]="16"></app-icon-users><span>Usuários</span>
          </a>
          <a routerLink="/app/auditoria" routerLinkActive="active-link" class="nav-item">
            <app-icon-clock [size]="16"></app-icon-clock><span>Auditoria</span>
          </a>
        }
      </nav>
      <button (click)="sair()" class="m-3 px-3 py-2 rounded-md text-sm flex items-center gap-2"
              style="background: var(--bg-2); color: var(--text-1)">
        <app-icon-logout [size]="16"></app-icon-logout> Sair
      </button>
    </aside>
  }

  <!-- Conteúdo -->
  <main class="flex-1 overflow-y-auto">
    <!-- Topbar mobile -->
    <header class="md:hidden flex items-center px-4 py-3 border-b" style="border-color: var(--border-soft); background: var(--bg-1)">
      <button (click)="toggleDrawer()" class="p-1.5 rounded-md" style="color: var(--text-1)">
        <app-icon-menu [size]="20"></app-icon-menu>
      </button>
      <div class="ml-3"><app-logo variant="sidebar"></app-logo></div>
    </header>

    <div class="px-6 py-6 md:px-8 md:py-8 max-w-[1280px] mx-auto">
      <router-outlet></router-outlet>
    </div>
  </main>
</div>
```

- [ ] **Step 3: Adicionar classe `.nav-item` em `styles.css`**

Adicionar ao final de `frontend/src/styles.css`:
```css
.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 6px;
  color: var(--text-2);
  font-size: 13px;
  text-decoration: none;
  cursor: pointer;
  transition: background var(--motion-fast), color var(--motion-fast);
  position: relative;
}
.nav-item:hover { background: var(--bg-2); color: var(--text-1); }
.nav-item.active-link {
  background: rgba(99, 102, 241, 0.12);
  color: white;
}
.nav-item.active-link::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 16px;
  background: var(--primary);
  border-radius: 2px;
}
.nav-item app-icon-dashboard, .nav-item app-icon-user, .nav-item app-icon-map-pin,
.nav-item app-icon-users, .nav-item app-icon-clock, .nav-item app-icon-logout { opacity: 0.7; }
.nav-item.active-link app-icon-dashboard, .nav-item.active-link app-icon-user,
.nav-item.active-link app-icon-map-pin, .nav-item.active-link app-icon-users,
.nav-item.active-link app-icon-clock { opacity: 1; color: var(--primary-2); }
```

- [ ] **Step 4: Deletar SCSS antigo**

```bash
git rm frontend/src/app/features/shell/shell.component.scss
```

- [ ] **Step 5: Build**

```bash
npm run build
```
Expected: passa.

- [ ] **Step 6: Smoke manual**

```bash
docker compose up -d
```
Abrir `http://localhost`, fazer login. Verificar:
- Sidebar nova aparece com 5 itens (3 + 2 admin)
- Item ativo tem barra indigo à esquerda
- Avatar + nome + email no rodapé do sidebar
- Botão logout funciona
- Em viewport 375px, sidebar some, botão hamburger aparece, abre drawer

```bash
docker compose down
```

- [ ] **Step 7: Commit**

```bash
git add frontend/src/app/features/shell frontend/src/styles.css
git commit -m "feat(frontend): redesign Shell com sidebar tech moderno + drawer mobile"
```

---

## Fase 5 — Login e Cadastro

### Task 5.1: Reescrever LoginComponent

**Files:**
- Modify: `frontend/src/app/features/autenticacao/login/login.component.ts`
- Modify: `frontend/src/app/features/autenticacao/login/login.component.html`
- Delete: `frontend/src/app/features/autenticacao/login/login.component.scss`

- [ ] **Step 1: Reescrever `login.component.ts`**

Conteúdo completo:
```typescript
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LogoComponent } from '../../../shared/ui/logo/logo.component';
import { IconEyeComponent, IconEyeOffComponent } from '../../../shared/icons';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LogoComponent, IconEyeComponent, IconEyeOffComponent],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]]
  });
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);
  readonly mostrarSenha = signal(false);

  entrar() {
    if (this.form.invalid) return;
    this.carregando.set(true);
    this.erro.set(null);
    const { email, senha } = this.form.getRawValue();
    this.auth.entrar(email!, senha!).subscribe({
      next: () => this.router.navigateByUrl('/app/dashboard'),
      error: (err) => {
        this.erro.set(err?.error?.message ?? 'Não foi possível entrar. Verifique suas credenciais.');
        this.carregando.set(false);
      }
    });
  }
}
```

- [ ] **Step 2: Reescrever `login.component.html`**

Conteúdo completo:
```html
<div class="grid md:grid-cols-2 min-h-screen" style="background: var(--bg-1)">

  <!-- Lado esquerdo: aside -->
  <aside
    class="relative hidden md:flex flex-col justify-between overflow-hidden p-12"
    style="
      background:
        radial-gradient(800px circle at 80% 20%, rgba(99,102,241,0.25), transparent 50%),
        radial-gradient(600px circle at 20% 80%, rgba(34,211,238,0.18), transparent 50%),
        #0A0B12;
      border-right: 1px solid var(--border-soft);
    ">
    <div class="absolute inset-0 pointer-events-none"
         style="background-image: linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px); background-size: 28px 28px;"></div>

    <div class="relative">
      <app-logo variant="login-aside"></app-logo>
    </div>
    <div class="relative max-w-sm">
      <h2 class="text-3xl font-bold leading-tight" style="color: var(--text-1)">
        Gestão de usuários, <em class="not-italic" style="color: var(--accent)">do jeito certo</em>.
      </h2>
      <p class="mt-4 text-sm" style="color: var(--text-2)">
        Acesso seguro com JWT, auditoria completa, integração ViaCEP e tudo o que sua equipe precisa em um único lugar.
      </p>
    </div>
    <div class="relative flex gap-3 text-xs" style="color: var(--text-3)">
      <span>v1.0.0</span><span>·</span><span>Spring Boot 3.5 · Angular 21</span>
    </div>
  </aside>

  <!-- Lado direito: form -->
  <section class="flex flex-col justify-center p-8 md:p-12">
    <!-- Logo mobile -->
    <div class="md:hidden mb-8 flex justify-center">
      <app-logo variant="login-aside"></app-logo>
    </div>

    <form [formGroup]="form" (ngSubmit)="entrar()" class="w-full max-w-xs mx-auto">
      <div class="mb-7">
        <h1 class="text-[22px] font-semibold tracking-tight" style="color: var(--text-1)">Entrar na sua conta</h1>
        <p class="text-sm mt-1" style="color: var(--text-2)">Use seu e-mail e senha cadastrados</p>
      </div>

      @if (erro()) {
        <div class="mb-4 px-3 py-2.5 rounded-md text-sm border"
             style="background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.3); color: #FCA5A5">
          {{ erro() }}
        </div>
      }

      <div class="mb-4">
        <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">E-mail</label>
        <input
          type="email"
          formControlName="email"
          autocomplete="email"
          placeholder="voce@empresa.com.br"
          class="ui-input"/>
        @if (form.get('email')?.touched && form.get('email')?.hasError('required')) {
          <p class="mt-1 text-xs" style="color: var(--err)">E-mail é obrigatório</p>
        }
        @if (form.get('email')?.touched && form.get('email')?.hasError('email')) {
          <p class="mt-1 text-xs" style="color: var(--err)">E-mail inválido</p>
        }
      </div>

      <div class="mb-5">
        <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">Senha</label>
        <div class="relative">
          <input
            [type]="mostrarSenha() ? 'text' : 'password'"
            formControlName="senha"
            autocomplete="current-password"
            placeholder="••••••••"
            class="ui-input pr-10"/>
          <button type="button" (click)="mostrarSenha.set(!mostrarSenha())"
                  class="absolute inset-y-0 right-2 flex items-center px-1.5"
                  style="color: var(--text-3)"
                  [attr.aria-label]="mostrarSenha() ? 'Ocultar senha' : 'Mostrar senha'">
            @if (mostrarSenha()) {
              <app-icon-eye-off [size]="16"></app-icon-eye-off>
            } @else {
              <app-icon-eye [size]="16"></app-icon-eye>
            }
          </button>
        </div>
        @if (form.get('senha')?.touched && form.get('senha')?.hasError('required')) {
          <p class="mt-1 text-xs" style="color: var(--err)">Senha é obrigatória</p>
        }
      </div>

      <button type="submit" [disabled]="form.invalid || carregando()" class="ui-btn-primary w-full">
        @if (carregando()) {
          <span class="inline-block w-3 h-3 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          Entrando…
        } @else {
          Entrar →
        }
      </button>

      <p class="text-xs text-center mt-5" style="color: var(--text-3)">
        Ainda não tem conta? <a routerLink="/cadastro" style="color: var(--primary-2)" class="hover:underline">Cadastre-se</a>
      </p>
    </form>
  </section>
</div>
```

- [ ] **Step 3: Adicionar classes `.ui-input` e `.ui-btn-primary` em `styles.css`**

Adicionar ao final de `frontend/src/styles.css`:
```css
.ui-input {
  width: 100%;
  background: var(--bg-2);
  border: 1px solid var(--border);
  color: var(--text-1);
  padding: 10px 12px;
  border-radius: var(--radius);
  font-size: 14px;
  font-family: inherit;
  transition: border-color var(--motion-fast), box-shadow var(--motion-fast);
}
.ui-input:focus { outline: none; border-color: var(--primary); box-shadow: var(--shadow-ring); }
.ui-input::placeholder { color: var(--text-3); }
.ui-input:disabled { opacity: 0.5; cursor: not-allowed; }

.ui-btn-primary {
  background: var(--primary);
  color: white;
  border: 0;
  padding: 11px 16px;
  border-radius: var(--radius);
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: background var(--motion-fast), transform 100ms;
  box-shadow: 0 1px 0 rgba(255,255,255,0.1) inset, var(--shadow-glow);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ui-btn-primary:hover:not(:disabled) { background: var(--primary-2); }
.ui-btn-primary:active:not(:disabled) { transform: scale(0.98); }
.ui-btn-primary:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }

.ui-btn-secondary {
  background: var(--bg-1);
  color: var(--text-1);
  border: 1px solid var(--border);
  padding: 10px 14px;
  border-radius: var(--radius);
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: background var(--motion-fast), border-color var(--motion-fast);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.ui-btn-secondary:hover { background: var(--bg-2); border-color: var(--text-3); }

.ui-btn-ghost {
  background: transparent;
  color: var(--text-2);
  border: 0;
  padding: 8px 12px;
  border-radius: var(--radius);
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: color var(--motion-fast), background var(--motion-fast);
}
.ui-btn-ghost:hover { color: var(--text-1); background: var(--bg-2); }

.ui-btn-danger {
  background: rgba(239,68,68,0.1);
  color: var(--err);
  border: 1px solid rgba(239,68,68,0.3);
  padding: 10px 14px;
  border-radius: var(--radius);
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: background var(--motion-fast);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.ui-btn-danger:hover { background: rgba(239,68,68,0.18); }
```

- [ ] **Step 4: Deletar SCSS antigo**

```bash
git rm frontend/src/app/features/autenticacao/login/login.component.scss
```

- [ ] **Step 5: Build**

```bash
npm run build
```

- [ ] **Step 6: Smoke manual**

```bash
docker compose up -d
```
Abrir `http://localhost`, fazer login com `admin@pgr.com.br / Admin@123`. Verificar:
- Split 50/50 desktop
- Coluna única + logo no topo em mobile (viewport 375px)
- Erro vermelho aparece se senha errada
- Botão "Entrar" mostra spinner durante request
- Toggle de mostrar/ocultar senha funciona

```bash
docker compose down
```

- [ ] **Step 7: Commit**

```bash
git add frontend/src/app/features/autenticacao/login frontend/src/styles.css
git commit -m "feat(frontend): redesign Login com split 50/50 dark + glow indigo"
```

---

### Task 5.2: Reescrever CadastroComponent

**Files:**
- Modify: `frontend/src/app/features/autenticacao/cadastro/cadastro.component.ts`
- Modify: `frontend/src/app/features/autenticacao/cadastro/cadastro.component.html`
- Delete: `frontend/src/app/features/autenticacao/cadastro/cadastro.component.scss`

- [ ] **Step 1: Ler cadastro atual para entender lógica**

```bash
cat frontend/src/app/features/autenticacao/cadastro/cadastro.component.ts
```
Note: a lógica de submit, validação, etc., **deve ser preservada** — só o template/estilo muda.

- [ ] **Step 2: Reescrever `cadastro.component.ts`**

Substituir imports Material por nossos componentes (`LogoComponent`, ícones). A estrutura da classe (form group, signals) permanece a mesma. Template inline ou external — manter padrão atual (external HTML).

Esqueleto:
```typescript
import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LogoComponent } from '../../../shared/ui/logo/logo.component';
import { IconEyeComponent, IconEyeOffComponent, IconCheckComponent } from '../../../shared/icons';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LogoComponent, IconEyeComponent, IconEyeOffComponent, IconCheckComponent],
  templateUrl: './cadastro.component.html'
})
export class CadastroComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(8)]],
    confirmar: ['', [Validators.required]]
  });
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);
  readonly mostrarSenha = signal(false);

  readonly senha = computed(() => this.form.get('senha')?.value ?? '');
  readonly temMaiuscula = computed(() => /[A-Z]/.test(this.senha()));
  readonly temMinuscula = computed(() => /[a-z]/.test(this.senha()));
  readonly temEspecial = computed(() => /[^A-Za-z0-9]/.test(this.senha()));
  readonly tem8Chars = computed(() => this.senha().length >= 8);
  readonly senhaForte = computed(() => this.temMaiuscula() && this.temMinuscula() && this.temEspecial() && this.tem8Chars());
  readonly senhasIguais = computed(() => this.senha() === (this.form.get('confirmar')?.value ?? ''));

  cadastrar() {
    if (this.form.invalid || !this.senhaForte() || !this.senhasIguais()) return;
    this.carregando.set(true);
    this.erro.set(null);
    const { nome, email, senha } = this.form.getRawValue();
    this.auth.cadastrar(nome!, email!, senha!).subscribe({
      next: () => this.router.navigateByUrl('/app/dashboard'),
      error: (err) => {
        this.erro.set(err?.error?.message ?? 'Não foi possível cadastrar.');
        this.carregando.set(false);
      }
    });
  }
}
```

**Importante:** verificar nome real do método em `AuthService` (`cadastrar`, `registrar`, etc.) e ajustar. Se a assinatura for diferente, ajustar.

- [ ] **Step 3: Reescrever `cadastro.component.html`**

Conteúdo completo (mesma estrutura do login):
```html
<div class="grid md:grid-cols-2 min-h-screen" style="background: var(--bg-1)">

  <aside class="relative hidden md:flex flex-col justify-between overflow-hidden p-12"
    style="background: radial-gradient(800px circle at 80% 20%, rgba(99,102,241,0.25), transparent 50%), radial-gradient(600px circle at 20% 80%, rgba(34,211,238,0.18), transparent 50%), #0A0B12; border-right: 1px solid var(--border-soft);">
    <div class="absolute inset-0 pointer-events-none" style="background-image: linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px); background-size: 28px 28px;"></div>
    <div class="relative"><app-logo variant="login-aside"></app-logo></div>
    <div class="relative max-w-sm">
      <h2 class="text-3xl font-bold leading-tight" style="color: var(--text-1)">
        Crie sua <em class="not-italic" style="color: var(--accent)">conta</em>.
      </h2>
      <p class="mt-4 text-sm" style="color: var(--text-2)">
        Em menos de um minuto você está dentro. Senha forte protegida com BCrypt(12) e cookie httpOnly seguro.
      </p>
    </div>
    <div class="relative flex gap-3 text-xs" style="color: var(--text-3)">
      <span>v1.0.0</span><span>·</span><span>Spring Boot 3.5 · Angular 21</span>
    </div>
  </aside>

  <section class="flex flex-col justify-center p-8 md:p-12">
    <div class="md:hidden mb-8 flex justify-center"><app-logo variant="login-aside"></app-logo></div>

    <form [formGroup]="form" (ngSubmit)="cadastrar()" class="w-full max-w-xs mx-auto">
      <div class="mb-7">
        <h1 class="text-[22px] font-semibold tracking-tight" style="color: var(--text-1)">Criar conta</h1>
        <p class="text-sm mt-1" style="color: var(--text-2)">Preencha os campos abaixo</p>
      </div>

      @if (erro()) {
        <div class="mb-4 px-3 py-2.5 rounded-md text-sm border"
             style="background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.3); color: #FCA5A5">{{ erro() }}</div>
      }

      <div class="mb-3">
        <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">Nome</label>
        <input type="text" formControlName="nome" autocomplete="name" class="ui-input" placeholder="Seu nome completo"/>
      </div>

      <div class="mb-3">
        <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">E-mail</label>
        <input type="email" formControlName="email" autocomplete="email" class="ui-input" placeholder="voce@empresa.com.br"/>
      </div>

      <div class="mb-3">
        <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">Senha</label>
        <div class="relative">
          <input [type]="mostrarSenha() ? 'text' : 'password'" formControlName="senha" autocomplete="new-password" class="ui-input pr-10" placeholder="••••••••"/>
          <button type="button" (click)="mostrarSenha.set(!mostrarSenha())" class="absolute inset-y-0 right-2 flex items-center px-1.5" style="color: var(--text-3)">
            @if (mostrarSenha()) { <app-icon-eye-off [size]="16"></app-icon-eye-off> }
            @else { <app-icon-eye [size]="16"></app-icon-eye> }
          </button>
        </div>
        @if (senha()) {
          <ul class="mt-2 text-[11px] space-y-1">
            <li class="flex items-center gap-1.5" [style.color]="tem8Chars() ? 'var(--ok)' : 'var(--text-3)'">
              <app-icon-check [size]="12"></app-icon-check> Pelo menos 8 caracteres
            </li>
            <li class="flex items-center gap-1.5" [style.color]="temMaiuscula() ? 'var(--ok)' : 'var(--text-3)'">
              <app-icon-check [size]="12"></app-icon-check> 1 letra maiúscula
            </li>
            <li class="flex items-center gap-1.5" [style.color]="temMinuscula() ? 'var(--ok)' : 'var(--text-3)'">
              <app-icon-check [size]="12"></app-icon-check> 1 letra minúscula
            </li>
            <li class="flex items-center gap-1.5" [style.color]="temEspecial() ? 'var(--ok)' : 'var(--text-3)'">
              <app-icon-check [size]="12"></app-icon-check> 1 caractere especial
            </li>
          </ul>
        }
      </div>

      <div class="mb-5">
        <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">Confirmar senha</label>
        <input type="password" formControlName="confirmar" autocomplete="new-password" class="ui-input" placeholder="••••••••"/>
        @if (form.get('confirmar')?.touched && senha() && !senhasIguais()) {
          <p class="mt-1 text-xs" style="color: var(--err)">As senhas não conferem</p>
        }
      </div>

      <button type="submit" [disabled]="form.invalid || !senhaForte() || !senhasIguais() || carregando()" class="ui-btn-primary w-full">
        @if (carregando()) {
          <span class="inline-block w-3 h-3 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          Cadastrando…
        } @else { Cadastrar → }
      </button>

      <p class="text-xs text-center mt-5" style="color: var(--text-3)">
        Já tem conta? <a routerLink="/login" style="color: var(--primary-2)" class="hover:underline">Entrar</a>
      </p>
    </form>
  </section>
</div>
```

- [ ] **Step 4: Deletar SCSS antigo**

```bash
git rm frontend/src/app/features/autenticacao/cadastro/cadastro.component.scss
```

- [ ] **Step 5: Build + smoke**

```bash
npm run build
docker compose up -d
```
Abrir `http://localhost/cadastro`, preencher form, verificar:
- Indicadores de senha forte ficam verdes conforme tipa
- Botão desabilitado até senha forte e iguais
- Cadastro funciona e redireciona para dashboard
```bash
docker compose down
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src/app/features/autenticacao/cadastro
git commit -m "feat(frontend): redesign Cadastro com indicador de senha forte ao vivo"
```

---

## Fase 6 — Dashboard

### Task 6.1: Service de estatísticas

**Files:**
- Create: `frontend/src/app/core/services/estatisticas.service.ts`

- [ ] **Step 1: Criar service**

Conteúdo:
```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Estatisticas {
  usuariosAtivos: number;
  enderecosCadastrados: number;
  eventosAuditoria24h: number;
}

@Injectable({ providedIn: 'root' })
export class EstatisticasService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  carregar(): Observable<Estatisticas> {
    const params = new HttpParams().set('page', 0).set('size', 1);

    const usuarios$ = this.http.get<{ totalElementos: number }>(`${this.api}/usuarios`, { params }).pipe(
      map(r => r.totalElementos ?? 0),
      catchError(() => of(0))
    );
    const enderecos$ = this.http.get<{ totalElementos: number }>(`${this.api}/enderecos`, { params }).pipe(
      map(r => r.totalElementos ?? 0),
      catchError(() => of(0))
    );
    const auditoria$ = this.http.get<{ totalElementos: number }>(`${this.api}/auditoria`, { params }).pipe(
      map(r => r.totalElementos ?? 0),
      catchError(() => of(0))
    );

    return forkJoin({
      usuariosAtivos: usuarios$,
      enderecosCadastrados: enderecos$,
      eventosAuditoria24h: auditoria$
    });
  }
}
```

Nota: as chaves do backend Spring são tipicamente `totalElements` (EN) ou `totalElementos` (PT, conforme spec). Conferir resposta real chamando `GET /api/usuarios?page=0&size=1` autenticado — ajustar o tipo se necessário.

- [ ] **Step 2: Build + commit**

```bash
npm run build
git add frontend/src/app/core/services/estatisticas.service.ts
git commit -m "feat(frontend): service EstatisticasService que agrega counts para dashboard"
```

---

### Task 6.2: Reescrever DashboardComponent

**Files:**
- Modify: `frontend/src/app/features/dashboard/dashboard.component.ts`

- [ ] **Step 1: Reescrever**

Conteúdo completo (template inline, segue padrão do arquivo atual):
```typescript
import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { EstatisticasService, Estatisticas } from '../../core/services/estatisticas.service';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { StatCardComponent } from '../../shared/ui/stat-card/stat-card.component';
import { ActionCardComponent } from '../../shared/ui/action-card/action-card.component';
import { IconUsersComponent, IconMapPinComponent, IconUserComponent, IconClockComponent } from '../../shared/icons';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, PageHeaderComponent, StatCardComponent, ActionCardComponent,
    IconUsersComponent, IconMapPinComponent, IconUserComponent, IconClockComponent
  ],
  template: `
    <app-page-header
      crumb="Dashboard"
      [titulo]="'Bem-vindo' + (genero() === 'f' ? 'a' : '') + ', ' + (auth.usuario()?.nome ?? '')"
      sub="Aqui está o que está acontecendo hoje">
    </app-page-header>

    <section class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <app-stat-card label="Usuários ativos" [valor]="stats()?.usuariosAtivos ?? '—'" [loading]="carregando()"></app-stat-card>
      <app-stat-card label="Endereços cadastrados" [valor]="stats()?.enderecosCadastrados ?? '—'" [loading]="carregando()"></app-stat-card>
      <app-stat-card label="Eventos auditoria (24h)" [valor]="stats()?.eventosAuditoria24h ?? '—'" [loading]="carregando()"></app-stat-card>
    </section>

    <section class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <app-action-card titulo="Minha conta" descricao="Atualize seus dados pessoais" link="/app/minha-conta">
        <span slot="icon"><app-icon-user [size]="20"></app-icon-user></span>
      </app-action-card>
      <app-action-card titulo="Meus endereços" descricao="Adicione e edite endereços com integração ViaCEP" link="/app/enderecos">
        <span slot="icon"><app-icon-map-pin [size]="20"></app-icon-map-pin></span>
      </app-action-card>
      @if (auth.isAdmin()) {
        <app-action-card titulo="Gerenciar usuários" descricao="Cadastre, edite, atribua papéis" link="/app/usuarios">
          <span slot="icon"><app-icon-users [size]="20"></app-icon-users></span>
        </app-action-card>
        <app-action-card titulo="Auditoria" descricao="Veja todos os eventos do sistema" link="/app/auditoria">
          <span slot="icon"><app-icon-clock [size]="20"></app-icon-clock></span>
        </app-action-card>
      }
    </section>
  `
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly statsService = inject(EstatisticasService);

  readonly stats = signal<Estatisticas | null>(null);
  readonly carregando = signal(true);

  ngOnInit(): void {
    this.statsService.carregar().subscribe({
      next: (s) => { this.stats.set(s); this.carregando.set(false); },
      error: () => { this.carregando.set(false); }
    });
  }

  genero(): 'f' | 'm' {
    // heurística simples baseada na última letra do primeiro nome
    const primeiro = (this.auth.usuario()?.nome ?? '').trim().split(/\s+/)[0] ?? '';
    return primeiro.toLowerCase().endsWith('a') ? 'f' : 'm';
  }
}
```

- [ ] **Step 2: Build + smoke**

```bash
npm run build
docker compose up -d
```
Login com admin. Verificar dashboard:
- 3 stat cards mostram skeleton pulsando, depois números reais
- 4 action cards (admin) navegam corretamente
- "Bem-vinda, Administrador" (terminou em "or" → masculino "Bem-vindo")
```bash
docker compose down
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/app/features/dashboard
git commit -m "feat(frontend): redesign Dashboard com stat cards reais + action cards navegaveis"
```

---

## Fase 7 — Lista de Usuários

### Task 7.1: Componentes SearchToolbar e Pagination

**Files:**
- Create: `frontend/src/app/shared/ui/search-toolbar/search-toolbar.component.ts`
- Create: `frontend/src/app/shared/ui/pagination/pagination.component.ts`

- [ ] **Step 1: SearchToolbar**

```typescript
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconSearchComponent, IconPlusComponent } from '../../icons';

@Component({
  selector: 'app-search-toolbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, IconSearchComponent, IconPlusComponent],
  template: `
    <div class="flex items-center gap-2 px-4 py-3 border-b" style="border-color: var(--border-soft)">
      <div class="relative flex-1">
        <span class="absolute inset-y-0 left-2 flex items-center" style="color: var(--text-3)">
          <app-icon-search [size]="14"></app-icon-search>
        </span>
        <input
          type="search"
          [placeholder]="placeholder()"
          [(ngModel)]="query"
          (ngModelChange)="queryChange.emit($event)"
          class="ui-input pl-8 py-1.5 text-sm"/>
      </div>
      @if (ctaLabel()) {
        <button type="button" (click)="cta.emit()" class="ui-btn-primary flex items-center gap-1.5">
          <app-icon-plus [size]="14"></app-icon-plus> {{ ctaLabel() }}
        </button>
      }
    </div>
  `
})
export class SearchToolbarComponent {
  readonly placeholder = input<string>('Buscar...');
  readonly ctaLabel = input<string>('');
  query = '';
  readonly queryChange = output<string>();
  readonly cta = output<void>();
}
```

- [ ] **Step 2: Pagination**

```typescript
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center justify-between px-4 py-3 border-t text-xs" style="border-color: var(--border-soft); color: var(--text-3)">
      <span>Mostrando {{ inicio() }}–{{ fim() }} de {{ total() }}</span>
      <div class="flex gap-1.5">
        <button class="pg-btn" [disabled]="page() === 0" (click)="ir(page() - 1)">‹</button>
        @for (n of paginas(); track n) {
          <button class="pg-btn" [class.active]="n === page()" (click)="ir(n)">{{ n + 1 }}</button>
        }
        <button class="pg-btn" [disabled]="page() >= totalPaginas() - 1" (click)="ir(page() + 1)">›</button>
      </div>
    </div>
  `,
  styles: [`
    .pg-btn { padding: 3px 8px; border-radius: 4px; background: var(--bg-2); color: var(--text-2); border: 0; cursor: pointer; font-size: 11px; }
    .pg-btn:hover:not(:disabled) { color: var(--text-1); }
    .pg-btn.active { background: var(--primary); color: white; }
    .pg-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  `]
})
export class PaginationComponent {
  readonly page = input.required<number>();
  readonly tamanho = input.required<number>();
  readonly total = input.required<number>();
  readonly mudou = output<number>();

  readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.tamanho())));
  readonly inicio = computed(() => this.total() === 0 ? 0 : this.page() * this.tamanho() + 1);
  readonly fim = computed(() => Math.min((this.page() + 1) * this.tamanho(), this.total()));

  readonly paginas = computed(() => {
    const tp = this.totalPaginas();
    const cur = this.page();
    const win: number[] = [];
    const ini = Math.max(0, Math.min(cur - 1, tp - 3));
    const max = Math.min(tp, ini + 3);
    for (let i = ini; i < max; i++) win.push(i);
    return win;
  });

  ir(n: number) {
    if (n < 0 || n >= this.totalPaginas() || n === this.page()) return;
    this.mudou.emit(n);
  }
}
```

- [ ] **Step 3: Build + commit**

```bash
npm run build
git add frontend/src/app/shared/ui/search-toolbar frontend/src/app/shared/ui/pagination
git commit -m "feat(frontend): SearchToolbar e Pagination reutilizaveis"
```

---

### Task 7.2: Reescrever UsuariosListaComponent

**Files:**
- Modify: `frontend/src/app/features/usuarios/lista/usuarios-lista.component.ts`
- Modify: `frontend/src/app/features/usuarios/lista/usuarios-lista.component.html`
- Delete: `frontend/src/app/features/usuarios/lista/usuarios-lista.component.scss`

- [ ] **Step 1: Reescrever `usuarios-lista.component.ts`**

Conteúdo completo (preservando lógica de busca/paginação atual, só ajustando estrutura):
```typescript
import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../../core/services/usuario.service';
import { Usuario } from '../../../core/models/usuario.model';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';
import { SearchToolbarComponent } from '../../../shared/ui/search-toolbar/search-toolbar.component';
import { PaginationComponent } from '../../../shared/ui/pagination/pagination.component';
import { IconTrashComponent, IconMoreComponent } from '../../../shared/icons';

@Component({
  selector: 'app-usuarios-lista',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, PageHeaderComponent, AvatarComponent,
    SearchToolbarComponent, PaginationComponent,
    IconTrashComponent, IconMoreComponent
  ],
  templateUrl: './usuarios-lista.component.html'
})
export class UsuariosListaComponent implements OnInit {
  private readonly service = inject(UsuarioService);

  readonly usuarios = signal<Usuario[]>([]);
  readonly carregando = signal(true);
  readonly busca = signal('');
  readonly page = signal(0);
  readonly tamanho = 10;
  readonly total = signal(0);

  readonly filtrados = computed(() => {
    const q = this.busca().toLowerCase().trim();
    if (!q) return this.usuarios();
    return this.usuarios().filter(u =>
      u.nome.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.service.listar(this.page(), this.tamanho).subscribe({
      next: (resp) => {
        this.usuarios.set(resp.conteudo ?? []);
        this.total.set(resp.totalElementos ?? 0);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false)
    });
  }

  mudarPagina(n: number) {
    this.page.set(n);
    this.carregar();
  }

  deletar(id: string, nome: string) {
    if (!confirm(`Excluir ${nome}? Esta ação não pode ser desfeita.`)) return;
    this.service.deletar(id).subscribe({ next: () => this.carregar() });
  }

  aindaNaoImplementado() {
    // Stub: CTA "+ Novo usuário" exibido por consistência visual com a spec,
    // mas criação de usuário via admin ainda não tem dialog próprio.
    // Implementação seria um EnderecoFormDialog-like — fora do escopo deste plano.
    alert('Criação de usuário via admin ainda não está implementada.');
  }
}
```

Nota: `confirm()` é placeholder — em uma task posterior pode ser substituído por dialog Spartan. Por enquanto, manter para preservar funcionalidade.

- [ ] **Step 2: Reescrever `usuarios-lista.component.html`**

Conteúdo completo:
```html
<app-page-header crumb="Administração" titulo="Usuários" sub="Gerencie quem tem acesso à plataforma"></app-page-header>

<div class="rounded-lg overflow-hidden border" style="background: var(--bg-1); border-color: var(--border-soft)">
  <app-search-toolbar
    placeholder="Buscar por nome ou e-mail…"
    ctaLabel="Novo usuário"
    (queryChange)="busca.set($event)"
    (cta)="aindaNaoImplementado()"></app-search-toolbar>

  @if (carregando()) {
    <div class="p-12 flex justify-center">
      <span class="inline-block w-6 h-6 border-2 rounded-full animate-spin" style="border-color: var(--border); border-top-color: var(--primary)"></span>
    </div>
  } @else if (filtrados().length === 0 && busca()) {
    <div class="p-12 text-center text-sm" style="color: var(--text-3)">Nenhum usuário corresponde a "{{ busca() }}"</div>
  } @else {
    <table class="w-full text-sm">
      <thead style="background: var(--bg-2); color: var(--text-3)">
        <tr class="text-[10px] uppercase tracking-wider">
          <th class="text-left px-4 py-2.5 font-semibold">Nome</th>
          <th class="text-left px-4 py-2.5 font-semibold">E-mail</th>
          <th class="text-left px-4 py-2.5 font-semibold">Papel</th>
          <th class="text-left px-4 py-2.5 font-semibold">Status</th>
          <th class="text-left px-4 py-2.5 font-semibold hidden md:table-cell">Cadastrado</th>
          <th class="text-right px-4 py-2.5 font-semibold w-10"></th>
        </tr>
      </thead>
      <tbody>
        @for (u of filtrados(); track u.id) {
          <tr class="border-t hover:bg-white/[0.02]" style="border-color: var(--border-soft)">
            <td class="px-4 py-3 flex items-center gap-2.5" style="color: var(--text-1)">
              <app-avatar [nome]="u.nome" [size]="26"></app-avatar>{{ u.nome }}
            </td>
            <td class="px-4 py-3" style="color: var(--text-2)">{{ u.email }}</td>
            <td class="px-4 py-3">
              <span class="inline-block px-2 py-0.5 rounded text-[10px] font-medium border"
                    [style.background]="u.papel === 'ADMIN' ? 'rgba(168,85,247,0.15)' : 'rgba(99,102,241,0.12)'"
                    [style.color]="u.papel === 'ADMIN' ? '#D8B4FE' : '#A5B4FC'"
                    [style.borderColor]="u.papel === 'ADMIN' ? 'rgba(168,85,247,0.3)' : 'rgba(99,102,241,0.3)'">
                {{ u.papel }}
              </span>
            </td>
            <td class="px-4 py-3 text-xs" style="color: var(--text-2)">
              <span class="inline-block w-1.5 h-1.5 rounded-full mr-1.5"
                    [style.background]="u.ativo ? 'var(--ok)' : 'var(--err)'"
                    [style.boxShadow]="u.ativo ? '0 0 8px rgba(16,185,129,0.5)' : 'none'"></span>
              {{ u.ativo ? 'Ativo' : 'Inativo' }}
            </td>
            <td class="px-4 py-3 hidden md:table-cell" style="color: var(--text-2)">{{ u.criadoEm | date:'dd MMM yyyy' }}</td>
            <td class="px-4 py-3 text-right">
              <button type="button" (click)="deletar(u.id, u.nome)" class="p-1 rounded hover:bg-red-500/10 transition-colors" style="color: var(--text-3)" title="Excluir">
                <app-icon-trash [size]="14"></app-icon-trash>
              </button>
            </td>
          </tr>
        }
      </tbody>
    </table>

    <app-pagination [page]="page()" [tamanho]="tamanho" [total]="total()" (mudou)="mudarPagina($event)"></app-pagination>
  }
</div>
```

- [ ] **Step 3: Deletar SCSS antigo**

```bash
git rm frontend/src/app/features/usuarios/lista/usuarios-lista.component.scss
```

- [ ] **Step 4: Build + smoke**

```bash
npm run build
docker compose up -d
```
Login admin, abrir `/app/usuarios`. Verificar:
- Tabela renderiza
- Busca client-side funciona (digitar filtra)
- Paginação mostra "Mostrando 1–10 de N"
- Botão "+ Novo usuário" aparece (mas é no-op por ora)
- Deletar funciona (com `confirm()` nativo)
```bash
docker compose down
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/app/features/usuarios/lista
git commit -m "feat(frontend): redesign Lista de Usuarios com busca client-side e avatars"
```

---

## Fase 8 — Lista de Endereços + Form Dialog

### Task 8.1: Reescrever EnderecosListaComponent

**Files:**
- Modify: `frontend/src/app/features/enderecos/lista/enderecos-lista.component.{ts,html}`
- Delete: `frontend/src/app/features/enderecos/lista/enderecos-lista.component.scss`

- [ ] **Step 1: Reescrever `.ts`**

Aplicar o mesmo padrão da `UsuariosListaComponent`:
- Imports `PageHeaderComponent`, `SearchToolbarComponent`, `PaginationComponent`, `EmptyStateComponent`, ícones e (para abrir dialog) usar serviço atual do componente
- Signals: `enderecos`, `carregando`, `busca`, `page`, `total`, `filtrados` (filtrar por logradouro/cidade)
- Métodos `carregar`, `mudarPagina`, `abrirFormulario`, `deletar` (preservar comportamento atual com `confirm()`)
- Mantém referência ao `MatDialog` para abrir o form **apenas até a Task 8.2 substituir por hlm-dialog**. Ou seja: nesta task só o template muda, a abertura do dialog continua via `MatDialog`.

Esqueleto (preencher `[...]` com lógica atual do arquivo):
```typescript
import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog'; // temporário, sai na 8.2
import { AuthService } from '../../../core/services/auth.service';
import { EnderecoService } from '../../../core/services/endereco.service';
import { Endereco } from '../../../core/models/endereco.model';
import { EnderecoFormDialogComponent } from '../form/endereco-form-dialog.component';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { SearchToolbarComponent } from '../../../shared/ui/search-toolbar/search-toolbar.component';
import { PaginationComponent } from '../../../shared/ui/pagination/pagination.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { IconTrashComponent, IconEditComponent, IconMapPinComponent } from '../../../shared/icons';

@Component({
  selector: 'app-enderecos-lista',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, PageHeaderComponent, SearchToolbarComponent, PaginationComponent, EmptyStateComponent,
    IconTrashComponent, IconEditComponent, IconMapPinComponent
  ],
  templateUrl: './enderecos-lista.component.html'
})
export class EnderecosListaComponent implements OnInit {
  private readonly service = inject(EnderecoService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);

  readonly enderecos = signal<Endereco[]>([]);
  readonly carregando = signal(true);
  readonly busca = signal('');
  readonly page = signal(0);
  readonly tamanho = 10;
  readonly total = signal(0);

  readonly filtrados = computed(() => {
    const q = this.busca().toLowerCase().trim();
    if (!q) return this.enderecos();
    return this.enderecos().filter(e =>
      e.logradouro.toLowerCase().includes(q) ||
      e.cidade.toLowerCase().includes(q) ||
      e.cep.includes(q)
    );
  });

  ngOnInit() { this.carregar(); }

  carregar() {
    const userId = this.auth.usuario()?.id;
    if (!userId) return;
    this.carregando.set(true);
    this.service.listar(userId, this.page(), this.tamanho).subscribe({
      next: (resp) => {
        this.enderecos.set(resp.conteudo ?? []);
        this.total.set(resp.totalElementos ?? 0);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false)
    });
  }

  mudarPagina(n: number) { this.page.set(n); this.carregar(); }

  abrirFormulario(endereco?: Endereco) {
    const ref = this.dialog.open(EnderecoFormDialogComponent, {
      width: '480px',
      data: { usuarioId: this.auth.usuario()?.id, endereco }
    });
    ref.afterClosed().subscribe((r) => { if (r) this.carregar(); });
  }

  deletar(id: string) {
    if (!confirm('Excluir este endereço?')) return;
    const userId = this.auth.usuario()?.id;
    if (!userId) return;
    this.service.deletar(userId, id).subscribe({ next: () => this.carregar() });
  }
}
```

- [ ] **Step 2: Reescrever `.html`**

Conteúdo completo:
```html
<app-page-header titulo="Meus endereços" sub="Cadastre e gerencie seus endereços"></app-page-header>

<div class="rounded-lg overflow-hidden border" style="background: var(--bg-1); border-color: var(--border-soft)">
  <app-search-toolbar
    placeholder="Buscar por logradouro, cidade ou CEP…"
    ctaLabel="Novo endereço"
    (queryChange)="busca.set($event)"
    (cta)="abrirFormulario()"></app-search-toolbar>

  @if (carregando()) {
    <div class="p-12 flex justify-center">
      <span class="inline-block w-6 h-6 border-2 rounded-full animate-spin" style="border-color: var(--border); border-top-color: var(--primary)"></span>
    </div>
  } @else if (enderecos().length === 0) {
    <app-empty-state
      titulo="Nenhum endereço ainda"
      sub="Cadastre o primeiro para começar"
      acaoLabel="+ Adicionar endereço"
      (acao)="abrirFormulario()">
      <span slot="icon"><app-icon-map-pin [size]="22"></app-icon-map-pin></span>
    </app-empty-state>
  } @else if (filtrados().length === 0) {
    <div class="p-12 text-center text-sm" style="color: var(--text-3)">Nenhum endereço corresponde a "{{ busca() }}"</div>
  } @else {
    <table class="w-full text-sm">
      <thead style="background: var(--bg-2); color: var(--text-3)">
        <tr class="text-[10px] uppercase tracking-wider">
          <th class="text-left px-4 py-2.5 font-semibold">CEP</th>
          <th class="text-left px-4 py-2.5 font-semibold">Logradouro</th>
          <th class="text-left px-4 py-2.5 font-semibold hidden md:table-cell">Bairro</th>
          <th class="text-left px-4 py-2.5 font-semibold">Cidade</th>
          <th class="text-left px-4 py-2.5 font-semibold">UF</th>
          <th class="text-right px-4 py-2.5 font-semibold w-20"></th>
        </tr>
      </thead>
      <tbody>
        @for (e of filtrados(); track e.id) {
          <tr class="border-t hover:bg-white/[0.02]" style="border-color: var(--border-soft)">
            <td class="px-4 py-3 font-mono text-xs" style="color: var(--text-1)">{{ e.cep }}</td>
            <td class="px-4 py-3" style="color: var(--text-1)">{{ e.logradouro }}{{ e.numero ? ', ' + e.numero : '' }}</td>
            <td class="px-4 py-3 hidden md:table-cell" style="color: var(--text-2)">{{ e.bairro }}</td>
            <td class="px-4 py-3" style="color: var(--text-2)">{{ e.cidade }}</td>
            <td class="px-4 py-3" style="color: var(--text-2)">{{ e.estado }}</td>
            <td class="px-4 py-3 text-right flex gap-1 justify-end">
              <button type="button" (click)="abrirFormulario(e)" class="p-1 rounded hover:bg-white/5" style="color: var(--text-3)" title="Editar">
                <app-icon-edit [size]="14"></app-icon-edit>
              </button>
              <button type="button" (click)="deletar(e.id)" class="p-1 rounded hover:bg-red-500/10" style="color: var(--text-3)" title="Excluir">
                <app-icon-trash [size]="14"></app-icon-trash>
              </button>
            </td>
          </tr>
        }
      </tbody>
    </table>

    <app-pagination [page]="page()" [tamanho]="tamanho" [total]="total()" (mudou)="mudarPagina($event)"></app-pagination>
  }
</div>
```

- [ ] **Step 3: Deletar SCSS antigo**

```bash
git rm frontend/src/app/features/enderecos/lista/enderecos-lista.component.scss
```

- [ ] **Step 4: Build + smoke**

```bash
npm run build
docker compose up -d
```
Login user, abrir `/app/enderecos`. Verificar lista, empty state quando vazio, busca client-side.
```bash
docker compose down
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/app/features/enderecos/lista
git commit -m "feat(frontend): redesign Lista de Enderecos com empty state e busca"
```

---

### Task 8.2: Reescrever EnderecoFormDialogComponent com Spartan

**Files:**
- Modify: `frontend/src/app/features/enderecos/form/endereco-form-dialog.component.{ts,html,scss}`

- [ ] **Step 1: Identificar caminho exato do hlm-dialog gerado**

```bash
ls frontend/src/app/shared/spartan
```
Anotar caminho real dos componentes Spartan gerados — pode ser `shared/spartan/ui/dialog/...` ou similar.

- [ ] **Step 2: Reescrever `.ts`**

Substituir todos imports `@angular/material/*` pelos equivalentes Spartan. Preservar **toda lógica** (FormBuilder, observable do CEP via debounce, signals salvando/buscando).

Estrutura nova (adaptar caminho de import do hlm-dialog conforme passo 1):
```typescript
import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, filter, switchMap } from 'rxjs';
import { EnderecoService } from '../../../core/services/endereco.service';
import { Endereco } from '../../../core/models/endereco.model';
import { IconXComponent } from '../../../shared/icons';
// TODO: trocar imports do dialog hlm conforme caminho gerado pelo Spartan CLI

@Component({
  selector: 'app-endereco-form-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, IconXComponent /*, hlm-dialog imports */],
  templateUrl: './endereco-form-dialog.component.html'
})
export class EnderecoFormDialogComponent implements OnInit {
  // ... lógica preservada igual ao arquivo atual
  // mas trocar MatDialogRef por DialogRef do CDK / hlm
  // e MatSnackBar por hlm-sonner (na Fase 11)
  // Por ora, manter snackBar Material para preservar feedback até Fase 11
}
```

**Decisão importante:** se a integração `hlm-dialog` exigir refator significativo do consumidor (`EnderecosListaComponent`), pode ser mais simples manter o dialog em `MatDialog` por mais uma task e substituir tudo de uma vez na Fase 11/12. **Decidir aqui pela manutenção temporária do `MatDialog` e só trocar a aparência interna do dialog** (template + CSS), o que mantém o consumidor inalterado e ainda entrega a aparência nova.

Adotando essa decisão: o `ts` continua com `MatDialogRef` e `MatDialogModule`, só o HTML/CSS muda.

- [ ] **Step 3: Reescrever `.html`** (mantendo MatDialog wrapper)

Conteúdo completo:
```html
<div class="p-6" style="background: var(--bg-1); color: var(--text-1); min-width: 0;">
  <header class="flex justify-between items-start mb-5">
    <div>
      <h2 class="text-lg font-semibold" style="color: var(--text-1)">
        {{ isEdicao() ? 'Editar endereço' : 'Novo endereço' }}
      </h2>
      <p class="text-xs mt-0.5" style="color: var(--text-3)">CEP busca automaticamente após 8 dígitos</p>
    </div>
    <button type="button" (click)="dialogRef.close()" class="p-1 rounded hover:bg-white/5" style="color: var(--text-3)">
      <app-icon-x [size]="18"></app-icon-x>
    </button>
  </header>

  <form [formGroup]="form" (ngSubmit)="salvar()" class="flex flex-col gap-3">
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">CEP</label>
        <input formControlName="cep" class="ui-input" placeholder="00000000" maxlength="8"/>
        @if (buscandoCep()) { <p class="text-[11px] mt-1" style="color: var(--text-3)">Buscando…</p> }
      </div>
      <div>
        <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">UF</label>
        <input formControlName="estado" class="ui-input" placeholder="SP" maxlength="2"/>
      </div>
    </div>

    <div>
      <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">Logradouro</label>
      <input formControlName="logradouro" class="ui-input"/>
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">Número</label>
        <input formControlName="numero" class="ui-input"/>
      </div>
      <div>
        <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">Complemento</label>
        <input formControlName="complemento" class="ui-input"/>
      </div>
    </div>

    <div>
      <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">Bairro</label>
      <input formControlName="bairro" class="ui-input"/>
    </div>

    <div>
      <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">Cidade</label>
      <input formControlName="cidade" class="ui-input"/>
    </div>

    <footer class="flex justify-end gap-2 mt-2 pt-4 border-t" style="border-color: var(--border-soft)">
      <button type="button" (click)="dialogRef.close()" class="ui-btn-ghost">Cancelar</button>
      <button type="submit" [disabled]="form.invalid || salvando()" class="ui-btn-primary">
        @if (salvando()) {
          <span class="inline-block w-3 h-3 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          Salvando…
        } @else { Salvar }
      </button>
    </footer>
  </form>
</div>
```

- [ ] **Step 4: Atualizar SCSS antigo / criar override do mat-dialog wrapper**

Editar `endereco-form-dialog.component.scss` (ou deletar e usar `styles: []`) para zerar o padding do MatDialog wrapper:
```scss
:host ::ng-deep .mat-mdc-dialog-surface {
  background: var(--bg-1) !important;
  border-radius: var(--radius-lg) !important;
  border: 1px solid var(--border);
  padding: 0 !important;
  box-shadow: var(--shadow-deep) !important;
}
```

- [ ] **Step 5: Build + smoke**

```bash
npm run build
docker compose up -d
```
Abrir `/app/enderecos`, clicar "+ Novo endereço". Verificar:
- Dialog escuro com tokens novos
- CEP busca ViaCEP e auto-preenche
- Cancelar fecha
- Salvar persiste e fecha
```bash
docker compose down
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src/app/features/enderecos/form
git commit -m "feat(frontend): redesign EnderecoFormDialog mantendo wrapper Material por ora"
```

---

## Fase 9 — Minha Conta + Auditoria

### Task 9.1: Reescrever MinhaContaComponent

**Files:**
- Modify: `frontend/src/app/features/usuarios/minha-conta/minha-conta.component.{ts,html}`
- Delete: `frontend/src/app/features/usuarios/minha-conta/minha-conta.component.scss`

- [ ] **Step 1: Reescrever `.ts`**

```typescript
import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';

@Component({
  selector: 'app-minha-conta',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, PageHeaderComponent, AvatarComponent],
  templateUrl: './minha-conta.component.html'
})
export class MinhaContaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly service = inject(UsuarioService);

  readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]]
  });
  readonly carregando = signal(false);
  readonly mensagem = signal<string | null>(null);

  ngOnInit() {
    const u = this.auth.usuario();
    if (u) this.form.patchValue({ nome: u.nome, email: u.email });
  }

  salvar() {
    if (this.form.invalid) return;
    const id = this.auth.usuario()?.id;
    if (!id) return;
    this.carregando.set(true);
    this.mensagem.set(null);
    const { nome, email } = this.form.getRawValue();
    this.service.atualizar(id, { nome: nome!, email: email! }).subscribe({
      next: () => {
        this.carregando.set(false);
        this.mensagem.set('Dados atualizados com sucesso.');
      },
      error: (err) => {
        this.carregando.set(false);
        this.mensagem.set(err?.error?.message ?? 'Erro ao salvar.');
      }
    });
  }

  get usuario() { return this.auth.usuario(); }
}
```

- [ ] **Step 2: Reescrever `.html`**

```html
<app-page-header titulo="Minha conta" sub="Atualize seus dados pessoais"></app-page-header>

<div class="max-w-xl mx-auto rounded-lg border p-6" style="background: var(--bg-1); border-color: var(--border-soft)">
  <div class="flex items-center gap-4 mb-6">
    <app-avatar [nome]="usuario?.nome ?? '?'" [size]="64"></app-avatar>
    <div>
      <div class="text-base font-semibold" style="color: var(--text-1)">{{ usuario?.nome }}</div>
      <div class="text-sm" style="color: var(--text-2)">{{ usuario?.email }}</div>
      <div class="text-[11px] mt-1 inline-block px-2 py-0.5 rounded border"
           [style.background]="usuario?.papel === 'ADMIN' ? 'rgba(168,85,247,0.15)' : 'rgba(99,102,241,0.12)'"
           [style.color]="usuario?.papel === 'ADMIN' ? '#D8B4FE' : '#A5B4FC'"
           [style.borderColor]="usuario?.papel === 'ADMIN' ? 'rgba(168,85,247,0.3)' : 'rgba(99,102,241,0.3)'">
        {{ usuario?.papel }}
      </div>
    </div>
  </div>

  <form [formGroup]="form" (ngSubmit)="salvar()" class="flex flex-col gap-4">
    <div>
      <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">Nome</label>
      <input formControlName="nome" class="ui-input"/>
    </div>
    <div>
      <label class="block text-xs font-medium mb-1.5" style="color: var(--text-2)">E-mail</label>
      <input type="email" formControlName="email" class="ui-input"/>
    </div>

    @if (mensagem()) {
      <div class="text-sm px-3 py-2 rounded-md border"
           [style.background]="'rgba(16,185,129,0.1)'"
           [style.borderColor]="'rgba(16,185,129,0.3)'"
           style="color: #6EE7B7">
        {{ mensagem() }}
      </div>
    }

    <div class="flex justify-end pt-2 border-t" style="border-color: var(--border-soft)">
      <button type="submit" [disabled]="form.invalid || carregando()" class="ui-btn-primary">
        @if (carregando()) {
          <span class="inline-block w-3 h-3 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          Salvando…
        } @else { Salvar alterações }
      </button>
    </div>
  </form>
</div>
```

- [ ] **Step 3: Deletar SCSS + build + smoke + commit**

```bash
git rm frontend/src/app/features/usuarios/minha-conta/minha-conta.component.scss
npm run build
docker compose up -d
# abrir /app/minha-conta — verificar avatar, badge papel, salvar
docker compose down
git add frontend/src/app/features/usuarios/minha-conta
git commit -m "feat(frontend): redesign Minha Conta com avatar e badge papel"
```

---

### Task 9.2: Reescrever AuditoriaComponent

**Files:**
- Modify: `frontend/src/app/features/auditoria/auditoria.component.{ts,html}`
- Delete: `frontend/src/app/features/auditoria/auditoria.component.scss`

- [ ] **Step 1: Reescrever `.ts`**

Aplicar mesmo padrão das listas:
```typescript
import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditoriaService } from '../../core/services/auditoria.service';
import { LogAuditoria } from '../../core/models/auditoria.model';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { PaginationComponent } from '../../shared/ui/pagination/pagination.component';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, PageHeaderComponent, PaginationComponent],
  templateUrl: './auditoria.component.html'
})
export class AuditoriaComponent implements OnInit {
  private readonly service = inject(AuditoriaService);

  readonly registros = signal<LogAuditoria[]>([]);
  readonly carregando = signal(true);
  readonly page = signal(0);
  readonly tamanho = 20;
  readonly total = signal(0);

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.service.listar(this.page(), this.tamanho).subscribe({
      next: (resp) => {
        this.registros.set(resp.conteudo ?? []);
        this.total.set(resp.totalElementos ?? 0);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false)
    });
  }

  mudarPagina(n: number) { this.page.set(n); this.carregar(); }
}
```

**Importante:** os campos exatos do model `LogAuditoria` podem ser `acaoAuditoria`/`entidade`/`entidadeId`/`sucesso`/`criadoEm` (conforme arquivo atual). Ajustar template para refletir esses campos.

- [ ] **Step 2: Reescrever `.html`**

```html
<app-page-header crumb="Administração" titulo="Auditoria" sub="Histórico de ações no sistema"></app-page-header>

<div class="rounded-lg overflow-hidden border" style="background: var(--bg-1); border-color: var(--border-soft)">
  @if (carregando()) {
    <div class="p-12 flex justify-center">
      <span class="inline-block w-6 h-6 border-2 rounded-full animate-spin" style="border-color: var(--border); border-top-color: var(--primary)"></span>
    </div>
  } @else {
    <table class="w-full text-sm">
      <thead style="background: var(--bg-2); color: var(--text-3)">
        <tr class="text-[10px] uppercase tracking-wider">
          <th class="text-left px-4 py-2.5 font-semibold">Ação</th>
          <th class="text-left px-4 py-2.5 font-semibold hidden md:table-cell">Entidade</th>
          <th class="text-left px-4 py-2.5 font-semibold">Sucesso</th>
          <th class="text-left px-4 py-2.5 font-semibold">Data/Hora</th>
        </tr>
      </thead>
      <tbody>
        @for (r of registros(); track r.id) {
          <tr class="border-t" style="border-color: var(--border-soft)">
            <td class="px-4 py-3" style="color: var(--text-1)">{{ r.acaoAuditoria }}</td>
            <td class="px-4 py-3 hidden md:table-cell" style="color: var(--text-2)">
              {{ r.entidade }}
              <span class="font-mono text-[11px] ml-1" style="color: var(--text-3)">({{ r.entidadeId | slice:0:8 }}…)</span>
            </td>
            <td class="px-4 py-3 text-xs">
              <span class="inline-block w-1.5 h-1.5 rounded-full mr-1.5"
                    [style.background]="r.sucesso ? 'var(--ok)' : 'var(--err)'"></span>
              <span style="color: var(--text-2)">{{ r.sucesso ? 'OK' : 'Erro' }}</span>
            </td>
            <td class="px-4 py-3 font-mono text-xs" style="color: var(--text-2)">
              {{ r.criadoEm | date:'dd/MM/yyyy HH:mm:ss' }}
            </td>
          </tr>
        }
      </tbody>
    </table>

    <app-pagination [page]="page()" [tamanho]="tamanho" [total]="total()" (mudou)="mudarPagina($event)"></app-pagination>
  }
</div>
```

- [ ] **Step 3: Deletar SCSS + build + smoke + commit**

```bash
git rm frontend/src/app/features/auditoria/auditoria.component.scss
npm run build
docker compose up -d
# login admin, abrir /app/auditoria — verificar lista, paginação
docker compose down
git add frontend/src/app/features/auditoria
git commit -m "feat(frontend): redesign Auditoria com tabela padrao"
```

---

## Fase 10 — Substituir feedback (toast)

### Task 10.1: Configurar sonner e substituir MatSnackBar

**Files:**
- Modify: arquivos que usam `MatSnackBar` (após a Fase 9, podem restar 1-2)

- [ ] **Step 1: Encontrar todos usos**

```bash
grep -rn "MatSnackBar" frontend/src
```
Anotar arquivos retornados.

- [ ] **Step 2: Em cada arquivo, substituir importação e uso**

Identificar o caminho do `hlm-sonner` gerado pelo Spartan CLI. Tipicamente o componente raiz precisa ser registrado uma vez (`<hlm-toaster />` no `app.component.html` ou shell). Adicionar a tag necessária ao `shell.component.html` no topo.

Em cada componente que usa `MatSnackBar`:
- Remover `import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';`
- Remover `MatSnackBarModule` dos `imports` do `@Component`
- Substituir `this.snackBar.open('msg', 'Fechar', { duration: 3000 })` pelo método do sonner. Consultar README do `hlm-sonner` gerado para o método correto (geralmente `toast.success('msg')` / `toast.error('msg')` exportado do package).

- [ ] **Step 3: Build + smoke**

```bash
npm run build
docker compose up -d
# disparar uma ação que mostra toast (ex: salvar endereço) — verificar toast aparece no canto superior direito
docker compose down
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src
git commit -m "refactor(frontend): substituir MatSnackBar por hlm-sonner"
```

---

## Fase 11 — Remover Angular Material

### Task 11.1: Validar nenhum import de Material restante

**Files:**
- Read only

- [ ] **Step 1: Buscar imports remanescentes**

```bash
grep -rn "@angular/material" frontend/src
```
Expected: nenhum resultado, OU apenas o wrapper do dialog (`MatDialog`, `MatDialogRef`, `MAT_DIALOG_DATA`, `MatDialogModule`).

- [ ] **Step 2: Se `MatDialog` ainda for usado, decidir migração final**

Opção A (recomendada): migrar para `Dialog` do `@angular/cdk/dialog` que é a base do `hlm-dialog`. Isso preserva a API similar (`dialog.open(...)`) sem dependência do Material.

Opção B: manter `@angular/material/dialog` (é o módulo Material **mais leve** — só dialog) e remover todos os outros pacotes Material. Critério de aceite #2 da spec ("nenhum import de `@angular/material/*`") força Opção A.

Implementar Opção A:
- Em `EnderecosListaComponent`: trocar `import { MatDialog } from '@angular/material/dialog'` por `import { Dialog } from '@angular/cdk/dialog'`; trocar `inject(MatDialog)` por `inject(Dialog)`; `dialog.open(EnderecoFormDialogComponent, { width: '480px', data: {...} })` continua igual (API CDK Dialog é similar).
- Em `EnderecoFormDialogComponent`: trocar `import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog'` por `import { DialogRef, DIALOG_DATA } from '@angular/cdk/dialog'`. Trocar injeções correspondentes. Remover `MatDialogModule` dos imports do `@Component`. O override CSS `::ng-deep .mat-mdc-dialog-surface` precisa virar `::ng-deep .cdk-dialog-container` (verificar nome real da classe gerada pelo CDK Dialog inspecionando o DOM ao abrir).

- [ ] **Step 3: Build**

```bash
npm run build
```
Expected: passa.

- [ ] **Step 4: Smoke**

```bash
docker compose up -d
# testar: abrir dialog de endereço — abrir, salvar, cancelar
docker compose down
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src
git commit -m "refactor(frontend): migrar MatDialog para CDK Dialog (sem Material)"
```

---

### Task 11.2: Remover @angular/material do package.json

**Files:**
- Modify: `frontend/package.json`

- [ ] **Step 1: Desinstalar**

`cd frontend/` e:
```bash
npm uninstall @angular/material
```
Expected: pacote sai de `dependencies`.

- [ ] **Step 2: Re-verificar nenhum import**

```bash
grep -rn "@angular/material" frontend/src
```
Expected: vazio.

- [ ] **Step 3: Build de verificação**

```bash
npm run build
```
Expected: passa sem erro.

- [ ] **Step 4: Commit**

```bash
git add frontend/package.json frontend/package-lock.json
git commit -m "chore(frontend): remover @angular/material das dependencias"
```

---

## Fase 12 — Validação final

### Task 12.1: Build de produção + bundle size

**Files:**
- Read only

- [ ] **Step 1: Build production**

`cd frontend/` e:
```bash
npm run build
```
Expected: build sucede. Atenção a warnings de budget de bundle (`maximumWarning: 500kB`). Se exceder, considerar fonte self-hosted ou tree-shake.

- [ ] **Step 2: Verificar tamanho do `dist/`**

```bash
du -sh dist/frontend/browser
```
Anotar o tamanho. Comparar mentalmente com o anterior (era ~?). Para teste técnico, qualquer coisa abaixo de 2 MB é razoável.

- [ ] **Step 3: Nada a commitar.**

---

### Task 12.2: Smoke completo via Docker

**Files:**
- Read only

- [ ] **Step 1: Build e subir tudo**

A partir da raiz:
```bash
docker compose build frontend
docker compose up -d
```
Expected: containers saudáveis após ~30s.

- [ ] **Step 2: Checklist de smoke**

Abrir `http://localhost`. Para cada item, confirmar OK:

1. Login (`admin@pgr.com.br / Admin@123`) — sucesso
2. Dashboard — 3 stats carregam, 4 action cards aparecem (admin)
3. Minha Conta — avatar + form, editar nome + salvar funciona
4. Endereços — lista, criar novo via dialog (CEP auto-preenche), editar, excluir
5. Usuários (admin) — lista, busca filtra, paginação, excluir
6. Auditoria (admin) — lista carrega, paginação
7. Logout — volta para login
8. Cadastro — criar novo user, indicador de senha forte, redireciona

Em viewport 375px (DevTools → mobile):
- Sidebar vira hamburguer, drawer abre e fecha
- Login vira coluna única
- Tabelas com scroll horizontal funcionam
- Cards do dashboard empilham

- [ ] **Step 3: Parar containers**

```bash
docker compose down
```

- [ ] **Step 4: Se algum smoke falhar, criar task de correção** e voltar à fase relevante. Não prosseguir.

---

### Task 12.3: Testes unitários

**Files:**
- Modify: testes que quebraram com remoção de Material (provável: nenhum, ou só `app.spec.ts`)

- [ ] **Step 1: Rodar testes**

```bash
cd frontend && npm test -- --run
```
Expected: testes do `avatar-gradient.util.spec.ts` passam. Demais testes existentes (poucos) passam.

- [ ] **Step 2: Se algum teste quebrar com remoção de Material**

Atualizar imports do teste (ex: trocar `MatButtonModule` por nada se não for mais necessário, ou remover teste se for sobre Material e não fizer mais sentido).

- [ ] **Step 3: Commit (se houve alteração)**

```bash
git add frontend/src
git commit -m "test(frontend): ajustar testes existentes apos remocao do material"
```

---

### Task 12.4: README do frontend

**Files:**
- Modify: `frontend/README.md`

- [ ] **Step 1: Atualizar para refletir nova stack**

Adicionar/atualizar seção descrevendo: Tailwind v4, Spartan/ng, sem Material, tokens em `src/styles.css`, ícones em `src/app/shared/icons/`. Manter scripts existentes.

- [ ] **Step 2: Commit**

```bash
git add frontend/README.md
git commit -m "docs(frontend): atualizar README para refletir nova stack tailwind + spartan"
```

---

### Task 12.5: Merge para main

**Files:**
- Git operation

- [ ] **Step 1: Push final na branch**

```bash
git push
```

- [ ] **Step 2: Abrir PR** (manualmente ou via `gh`)

```bash
gh pr create --title "Redesign frontend Tech Moderno (dark, Tailwind v4 + Spartan/ng)" --body "$(cat <<'EOF'
## Resumo
- Substitui Angular Material 21 por Tailwind v4 + Spartan/ng
- Dark-only, paleta indigo + ciano, tipografia Inter
- Redesign de todas as 9 telas existentes
- Logo SVG inline + favicon novo
- Zero mudança no backend

## Test plan
- [ ] `docker compose up` sobe os 3 services
- [ ] Login admin/user funciona
- [ ] CRUD usuários/endereços funciona
- [ ] ViaCEP autopreenche no dialog de endereço
- [ ] Sidebar mobile (drawer) abre/fecha em viewport 375px
- [ ] Logout funciona
- [ ] `npm run build` sai sem warning novo
- [ ] `grep -rn "@angular/material" frontend/src` retorna vazio

Spec: docs/superpowers/specs/2026-06-04-redesign-frontend-tech-moderno-design.md
Plan: docs/superpowers/plans/2026-06-04-redesign-frontend-tech-moderno.md
EOF
)"
```

- [ ] **Step 3: Após review e merge**, deletar branch local + remota.

---

## Apêndice — Lookups rápidos para o executor

### Shape do `Pagina<T>` (paginação Spring)

O backend devolve `PaginaResposta<T>` em PT-BR (conforme `plano-consolidado.md` da rodada 2). Os campos usados pelo plano são:

```typescript
interface Pagina<T> {
  conteudo: T[];
  pagina: number;
  tamanho: number;
  totalElementos: number;
  totalPaginas: number;
}
```

Se ao consumir uma resposta real você encontrar nomes em inglês (`content`, `totalElements`), confirmar com `cat frontend/src/app/core/models/pagina.model.ts` e ajustar.

### Como o frontend é servido em produção?
`frontend/Dockerfile` faz build com Node 22, copia `dist/frontend/browser` para nginx 1.27, expõe porta 80. `nginx.conf` (não mostrado neste plano) cuida do roteamento SPA.

### Onde fica o `apiUrl`?
`frontend/src/environments/environment.ts` (dev) e `environment.prod.ts` (prod). O segundo aponta para `/api` (roteamento via nginx).

### Estrutura de pastas do frontend após o plano

```
frontend/src/
├── app/
│   ├── core/
│   │   ├── guards/        # auth.guard.ts (preservado)
│   │   ├── interceptors/  # auth.interceptor.ts (preservado)
│   │   ├── models/        # *.model.ts (preservado)
│   │   └── services/      # *.service.ts + estatisticas.service.ts (NOVO)
│   ├── features/          # 9 componentes reescritos
│   │   ├── autenticacao/{login,cadastro}/
│   │   ├── auditoria/
│   │   ├── dashboard/
│   │   ├── enderecos/{lista,form}/
│   │   ├── shell/
│   │   └── usuarios/{lista,minha-conta}/
│   ├── shared/            # NOVO
│   │   ├── icons/         # 18 componentes SVG
│   │   ├── spartan/       # hlm-* gerados
│   │   └── ui/            # avatar, logo, page-header, stat-card, action-card, empty-state, search-toolbar, pagination
│   ├── app.config.ts
│   └── app.routes.ts
├── environments/
├── index.html             # fontes trocadas
├── styles.css             # NOVO (substitui styles.scss)
└── main.ts
public/
└── favicon.svg            # NOVO
```

### Comandos frequentes do executor

```bash
# Sempre dentro de frontend/:
npm run build          # build production
npm test -- --run      # testes vitest
npm start              # ng serve

# Da raiz:
docker compose up -d   # subir backend+db+frontend
docker compose down    # parar
docker compose logs frontend  # debug
```
