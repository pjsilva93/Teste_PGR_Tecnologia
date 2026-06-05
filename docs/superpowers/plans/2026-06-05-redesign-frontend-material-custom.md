# Redesign Frontend Material Customizado — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign visual do frontend Angular 21 mantendo Angular Material 21 intocado. Customizar tema M3 (paleta indigo+ciano, dark, Inter), criar logo SVG, refinar as 9 telas existentes. **Zero libs novas, sem Tailwind.**

**Architecture:** Tudo Angular Material puro + SCSS. Customização via `mat.theme()` + `mat.theme-overrides`. Componentes shared/ são wrappers visuais sobre componentes Material (sem reinventar a roda). Fase 1 customiza o tema globalmente — depois disso, mat-card/mat-button/mat-form-field/etc. já ficam visualmente novos sem mexer em cada tela. As tarefas por tela são polishing pontual (espaçamento, hierarquia, logo).

**Tech Stack:** Angular 21 · Angular Material 21 · Angular CDK 21 · SCSS · Inter via Google Fonts.

**Spec de referência:** `docs/superpowers/specs/2026-06-05-redesign-frontend-material-custom-design.md`

**Branch:** `redesign/frontend-visual-material` (já criada)

---

## File Structure

### A CRIAR

| Caminho | Responsabilidade |
|---|---|
| `frontend/src/app/shared/ui/avatar/avatar.component.ts` | Avatar circular gradient + iniciais |
| `frontend/src/app/shared/ui/avatar/avatar.component.scss` | Estilo do avatar |
| `frontend/src/app/shared/ui/avatar/avatar-gradient.util.ts` | `gradientFromString` + `initialsFrom` |
| `frontend/src/app/shared/ui/avatar/avatar-gradient.util.spec.ts` | Testes Vitest |
| `frontend/src/app/shared/ui/logo/logo.component.ts` | Logo (mark SVG + wordmark) |
| `frontend/src/app/shared/ui/logo/logo.component.scss` | Estilo do logo |
| `frontend/src/app/shared/ui/page-header/page-header.component.ts` | Crumb + título + sub padronizado |
| `frontend/src/app/shared/ui/page-header/page-header.component.scss` | Estilo |
| `frontend/src/app/shared/ui/stat-card/stat-card.component.ts` | Wrapper sobre mat-card para stats |
| `frontend/src/app/shared/ui/stat-card/stat-card.component.scss` | Estilo |
| `frontend/src/app/shared/ui/action-card/action-card.component.ts` | Wrapper sobre mat-card navegável |
| `frontend/src/app/shared/ui/action-card/action-card.component.scss` | Estilo |
| `frontend/src/app/shared/ui/empty-state/empty-state.component.ts` | Estado vazio padronizado |
| `frontend/src/app/shared/ui/empty-state/empty-state.component.scss` | Estilo |
| `frontend/src/app/core/services/estatisticas.service.ts` | Service agregador para dashboard |
| `frontend/public/favicon.svg` | Favicon novo (mark SVG) |

### A MODIFICAR

| Caminho | Mudança |
|---|---|
| `frontend/src/styles.scss` | Reescrever `mat.theme()` com palette + overrides + custom CSS vars |
| `frontend/src/index.html` | Trocar Roboto → Inter; trocar favicon `.ico` → `.svg` |
| `frontend/src/app/features/autenticacao/login/login.component.{ts,html,scss}` | Logo + layout polished, mantém componentes Material |
| `frontend/src/app/features/autenticacao/cadastro/cadastro.component.{ts,html,scss}` | Idem + indicador de senha forte |
| `frontend/src/app/features/shell/shell.component.{ts,html,scss}` | Sidenav refinada com seções, sem topbar azul, avatar no rodapé |
| `frontend/src/app/features/dashboard/dashboard.component.ts` | Reescrever usando StatCard + ActionCard |
| `frontend/src/app/features/usuarios/lista/usuarios-lista.component.{ts,html,scss}` | PageHeader, avatar nas linhas, polish |
| `frontend/src/app/features/usuarios/minha-conta/minha-conta.component.{ts,html,scss}` | Avatar grande, polish |
| `frontend/src/app/features/enderecos/lista/enderecos-lista.component.{ts,html,scss}` | PageHeader, EmptyState, polish |
| `frontend/src/app/features/enderecos/form/endereco-form-dialog.component.{ts,html,scss}` | Header com close, polish |
| `frontend/src/app/features/auditoria/auditoria.component.{ts,html,scss}` | PageHeader, polish |
| `frontend/README.md` | Atualizar para refletir customização do Material |

### A DELETAR

Nada. Não removemos pacotes nem arquivos existentes.

---

## Convenções

- **Testes:** Vitest (`npm test -- --run`). TDD onde fizer sentido (utils puras).
- **Commits:** após cada task. Mensagens em PT-BR seguindo convenção do repo.
- **Working dir:** comandos rodam de `frontend/` salvo nota.
- **Build verification:** após cada task de código, `npm run build` deve passar.
- **Material puro:** zero classes Tailwind, zero `@spartan-ng`, zero `tailwindcss`. SCSS com variáveis Material (`var(--mat-sys-*)`) ou variáveis custom (`var(--pgr-*)`).

---

## Fase 1 — Fundação visual

### Task 1.1: Reescrever `styles.scss` com tema Material 3 customizado

**Files:**
- Modify: `frontend/src/styles.scss`

- [ ] **Step 1: Substituir conteúdo completo de `frontend/src/styles.scss`** com:

```scss
@use '@angular/material' as mat;

// ============================================================================
// TEMA MATERIAL 3 CUSTOMIZADO — dark, indigo + cyan, Inter
// ============================================================================
html {
  color-scheme: dark;

  @include mat.theme((
    color: (
      primary: mat.$violet-palette,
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
    inverse-primary: #818CF8,

    // Cores secondary (variante indigo mais clara)
    secondary: #818CF8,
    on-secondary: #1E1B4B,
    secondary-container: #1E1B4B,
    on-secondary-container: #C7D2FE,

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
    error-container: rgba(239, 68, 68, 0.18),
    on-error-container: #FCA5A5,

    // Shape (raios)
    corner-extra-small: 6px,
    corner-small: 8px,
    corner-medium: 12px,
    corner-large: 16px,
    corner-extra-large: 24px,
  ));
}

// ============================================================================
// CSS VARIABLES CUSTOM (complementares)
// ============================================================================
:root {
  // Gradiente da marca
  --pgr-grad-brand: linear-gradient(135deg, #6366F1 0%, #22D3EE 100%);

  // Sombras
  --pgr-glow-indigo: 0 8px 20px rgba(99, 102, 241, 0.30);
  --pgr-shadow-deep: 0 20px 60px rgba(0, 0, 0, 0.40);

  // Status semânticos (além do error de Material)
  --pgr-ok: #10B981;
  --pgr-warn: #F59E0B;

  // Motion
  --pgr-motion-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);

  // Fontes
  --pgr-font-mono: 'JetBrains Mono', ui-monospace, monospace;
}

// ============================================================================
// BASE
// ============================================================================
html, body {
  height: 100%;
}

body {
  background: var(--mat-sys-background);
  color: var(--mat-sys-on-surface);
  font: var(--mat-sys-body-medium);
  margin: 0;
  -webkit-font-smoothing: antialiased;
}

// Scrollbar discreta dark
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-track { background: var(--mat-sys-surface-dim); }
::-webkit-scrollbar-thumb { background: var(--mat-sys-outline); border-radius: 5px; }
::-webkit-scrollbar-thumb:hover { background: var(--mat-sys-on-surface-variant); }

// prefers-reduced-motion: derruba transições
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

// Utility class for clearable spacing
.w-full { width: 100%; }
```

- [ ] **Step 2: Build verificação**

```bash
cd frontend && npm run build
```
Expected: passa. Warnings sobre `mat.$violet-palette` ou tokens desconhecidos são aceitáveis (alguns tokens podem não existir no Material 21 atual — vamos refinar conforme aparecer).

Se falhar com erro sobre `typography: Inter`, ajustar para `typography: Roboto` temporariamente (vamos resolver tipografia separadamente quando a fonte for carregada).

- [ ] **Step 3: Commit**

```bash
git add frontend/src/styles.scss
git commit -m "style(frontend): customizar tema Material 3 com indigo+cyan dark"
```

---

### Task 1.2: Trocar fontes em `index.html` (Roboto → Inter)

**Files:**
- Modify: `frontend/src/index.html`

- [ ] **Step 1: Substituir bloco de fontes**

No `frontend/src/index.html`, substituir esta linha:
```html
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500&display=swap" rel="stylesheet" />
```

Por:
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
```

A linha `<link ... family=Material+Icons />` **PERMANECE** (mat-icon depende dela).

- [ ] **Step 2: Build**

```bash
cd frontend && npm run build
```
Expected: passa.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/index.html
git commit -m "style(frontend): trocar fonte Roboto por Inter (mantem Material Icons)"
```

---

### Task 1.3: Favicon SVG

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

Substituir:
```html
<link rel="icon" type="image/x-icon" href="favicon.ico" />
```
Por:
```html
<link rel="icon" type="image/svg+xml" href="favicon.svg" />
```

- [ ] **Step 3: Build + commit**

```bash
cd frontend && npm run build
git add frontend/public/favicon.svg frontend/src/index.html
git commit -m "feat(frontend): favicon SVG com gradiente da marca"
```

---

## Fase 2 — Componentes compartilhados

### Task 2.1: Util `avatarGradient` com TDD

**Files:**
- Create: `frontend/src/app/shared/ui/avatar/avatar-gradient.util.ts`
- Create: `frontend/src/app/shared/ui/avatar/avatar-gradient.util.spec.ts`

- [ ] **Step 1: Criar test file PRIMEIRO**

`frontend/src/app/shared/ui/avatar/avatar-gradient.util.spec.ts`:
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

- [ ] **Step 2: Rodar teste, confirmar falha**

```bash
cd frontend && npm test -- --run avatar-gradient.util
```
Expected: FAIL (módulo não existe).

- [ ] **Step 3: Implementar util**

`frontend/src/app/shared/ui/avatar/avatar-gradient.util.ts`:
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

- [ ] **Step 4: Rodar teste, confirmar passa**

```bash
cd frontend && npm test -- --run avatar-gradient.util
```
Expected: PASS (8 tests).

- [ ] **Step 5: Commit**

```bash
git add frontend/src/app/shared/ui/avatar/avatar-gradient.util.ts frontend/src/app/shared/ui/avatar/avatar-gradient.util.spec.ts
git commit -m "feat(frontend): util gradientFromString + initialsFrom com testes"
```

---

### Task 2.2: AvatarComponent

**Files:**
- Create: `frontend/src/app/shared/ui/avatar/avatar.component.ts`
- Create: `frontend/src/app/shared/ui/avatar/avatar.component.scss`

- [ ] **Step 1: Criar component .ts**

```typescript
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { gradientFromString, initialsFrom } from './avatar-gradient.util';

@Component({
  selector: 'app-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="pgr-avatar"
          [style.width.px]="size()"
          [style.height.px]="size()"
          [style.fontSize.px]="fontSize()"
          [style.background]="bg()">
      {{ iniciais() }}
    </span>
  `,
  styleUrl: './avatar.component.scss'
})
export class AvatarComponent {
  readonly nome = input.required<string>();
  readonly size = input<number>(32);

  readonly bg = computed(() => gradientFromString(this.nome()));
  readonly iniciais = computed(() => initialsFrom(this.nome()));
  readonly fontSize = computed(() => Math.max(10, Math.floor(this.size() * 0.4)));
}
```

- [ ] **Step 2: Criar SCSS**

`avatar.component.scss`:
```scss
.pgr-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: 600;
  color: white;
  user-select: none;
  flex-shrink: 0;
}
```

- [ ] **Step 3: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/shared/ui/avatar/avatar.component.ts frontend/src/app/shared/ui/avatar/avatar.component.scss
git commit -m "feat(frontend): componente Avatar com gradient hash"
```

---

### Task 2.3: LogoComponent

**Files:**
- Create: `frontend/src/app/shared/ui/logo/logo.component.ts`
- Create: `frontend/src/app/shared/ui/logo/logo.component.scss`

- [ ] **Step 1: Criar component .ts**

```typescript
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type LogoVariant = 'sidebar' | 'login-card' | 'mark-only';

@Component({
  selector: 'app-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="pgr-logo" [class.with-text]="showWordmark()">
      <span class="pgr-logo__mark"
            [style.width.px]="markSize()"
            [style.height.px]="markSize()"
            [style.borderRadius.px]="markRadius()"
            [class.with-glow]="glow()">
        <span class="pgr-logo__mark-sheen"></span>
        <svg [attr.width]="markSize() * 0.62" [attr.height]="markSize() * 0.62" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 6 L16 6 L26 16 L16 26 L6 26 Z" stroke="white" stroke-width="2.5" stroke-linejoin="round" fill="rgba(255,255,255,0.1)"/>
          <circle cx="16" cy="16" r="3" fill="white"/>
        </svg>
      </span>
      @if (showWordmark()) {
        <span class="pgr-logo__wordmark" [style.fontSize.px]="wordSize()">
          PGR<span class="pgr-logo__wordmark-sub"> Tecnologia</span>
        </span>
      }
    </span>
  `,
  styleUrl: './logo.component.scss'
})
export class LogoComponent {
  readonly variant = input<LogoVariant>('sidebar');

  readonly markSize = computed(() => {
    switch (this.variant()) {
      case 'sidebar': return 30;
      case 'login-card': return 40;
      case 'mark-only': return 32;
    }
  });
  readonly wordSize = computed(() => this.variant() === 'login-card' ? 16 : 14);
  readonly markRadius = computed(() => this.variant() === 'login-card' ? 10 : 7);
  readonly glow = computed(() => this.variant() === 'login-card');
  readonly showWordmark = computed(() => this.variant() !== 'mark-only');
}
```

- [ ] **Step 2: Criar SCSS**

```scss
.pgr-logo {
  display: inline-flex;
  align-items: center;

  &.with-text {
    gap: 10px;
  }
}

.pgr-logo__mark {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: var(--pgr-grad-brand);
  flex-shrink: 0;

  &.with-glow {
    box-shadow: var(--pgr-glow-indigo);
  }
}

.pgr-logo__mark-sheen {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 30% 20%, rgba(255, 255, 255, 0.3), transparent 50%);
  pointer-events: none;
}

.pgr-logo__mark svg {
  position: relative;
  z-index: 1;
}

.pgr-logo__wordmark {
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--mat-sys-on-surface);
  white-space: nowrap;
}

.pgr-logo__wordmark-sub {
  color: var(--mat-sys-on-surface-variant);
  font-weight: 500;
}
```

- [ ] **Step 3: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/shared/ui/logo
git commit -m "feat(frontend): componente Logo (mark SVG + wordmark)"
```

---

### Task 2.4: PageHeaderComponent

**Files:**
- Create: `frontend/src/app/shared/ui/page-header/page-header.component.ts`
- Create: `frontend/src/app/shared/ui/page-header/page-header.component.scss`

- [ ] **Step 1: Criar .ts**

```typescript
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="pgr-page-header">
      @if (crumb()) {
        <div class="pgr-page-header__crumb">{{ crumb() }}</div>
      }
      <h1 class="pgr-page-header__title">{{ titulo() }}</h1>
      @if (sub()) {
        <p class="pgr-page-header__sub">{{ sub() }}</p>
      }
    </header>
  `,
  styleUrl: './page-header.component.scss'
})
export class PageHeaderComponent {
  readonly crumb = input<string>('');
  readonly titulo = input.required<string>();
  readonly sub = input<string>('');
}
```

- [ ] **Step 2: SCSS**

```scss
.pgr-page-header {
  margin-bottom: 24px;
}

.pgr-page-header__crumb {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: var(--mat-sys-on-surface-variant);
  margin-bottom: 6px;
}

.pgr-page-header__title {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--mat-sys-on-surface);
  margin: 0;
}

.pgr-page-header__sub {
  margin: 4px 0 0;
  font-size: 14px;
  color: var(--mat-sys-on-surface-variant);
}
```

- [ ] **Step 3: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/shared/ui/page-header
git commit -m "feat(frontend): componente PageHeader padronizado"
```

---

### Task 2.5: EmptyStateComponent

**Files:**
- Create: `frontend/src/app/shared/ui/empty-state/empty-state.component.ts`
- Create: `frontend/src/app/shared/ui/empty-state/empty-state.component.scss`

- [ ] **Step 1: .ts**

```typescript
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule],
  template: `
    <div class="pgr-empty">
      <div class="pgr-empty__icon">
        <ng-content select="[slot=icon]"></ng-content>
      </div>
      <h3 class="pgr-empty__title">{{ titulo() }}</h3>
      @if (sub()) {
        <p class="pgr-empty__sub">{{ sub() }}</p>
      }
      @if (acaoLabel()) {
        <button mat-raised-button color="primary" type="button" (click)="acao.emit()">
          {{ acaoLabel() }}
        </button>
      }
    </div>
  `,
  styleUrl: './empty-state.component.scss'
})
export class EmptyStateComponent {
  readonly titulo = input.required<string>();
  readonly sub = input<string>('');
  readonly acaoLabel = input<string>('');
  readonly acao = output<void>();
}
```

- [ ] **Step 2: SCSS**

```scss
.pgr-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 64px 24px;
  gap: 12px;
}

.pgr-empty__icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: var(--mat-sys-primary-container);
  color: var(--mat-sys-on-primary-container);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;

  mat-icon {
    font-size: 28px;
    width: 28px;
    height: 28px;
  }
}

.pgr-empty__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--mat-sys-on-surface);
  margin: 0;
}

.pgr-empty__sub {
  margin: 0 0 12px;
  font-size: 13px;
  color: var(--mat-sys-on-surface-variant);
  max-width: 320px;
}
```

- [ ] **Step 3: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/shared/ui/empty-state
git commit -m "feat(frontend): componente EmptyState padronizado"
```

---

### Task 2.6: StatCardComponent + ActionCardComponent

**Files:**
- Create: `frontend/src/app/shared/ui/stat-card/stat-card.component.ts`
- Create: `frontend/src/app/shared/ui/stat-card/stat-card.component.scss`
- Create: `frontend/src/app/shared/ui/action-card/action-card.component.ts`
- Create: `frontend/src/app/shared/ui/action-card/action-card.component.scss`

- [ ] **Step 1: StatCard .ts**

```typescript
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCardModule],
  template: `
    <mat-card class="pgr-stat-card" appearance="outlined">
      <div class="pgr-stat-card__label">{{ label() }}</div>
      <div class="pgr-stat-card__value">
        @if (loading()) {
          <span class="pgr-stat-card__skeleton"></span>
        } @else {
          {{ valor() }}
        }
      </div>
      @if (delta()) {
        <div class="pgr-stat-card__delta" [style.color]="deltaColor()">
          {{ delta() }}
        </div>
      }
    </mat-card>
  `,
  styleUrl: './stat-card.component.scss'
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly valor = input<string | number>('');
  readonly delta = input<string>('');
  readonly deltaColor = input<string>('var(--pgr-ok)');
  readonly loading = input<boolean>(false);
}
```

- [ ] **Step 2: StatCard SCSS**

```scss
:host {
  display: block;
}

.pgr-stat-card {
  padding: 18px !important;
}

.pgr-stat-card__label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: var(--mat-sys-on-surface-variant);
  margin-bottom: 8px;
}

.pgr-stat-card__value {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--mat-sys-on-surface);
  line-height: 1.1;
  min-height: 32px;
}

.pgr-stat-card__skeleton {
  display: inline-block;
  width: 72px;
  height: 28px;
  border-radius: 6px;
  background: var(--mat-sys-surface-container-high);
  animation: pgr-pulse 1.5s ease-in-out infinite;
}

@keyframes pgr-pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.pgr-stat-card__delta {
  font-size: 12px;
  margin-top: 6px;
  font-weight: 500;
}
```

- [ ] **Step 3: ActionCard .ts**

```typescript
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-action-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatCardModule],
  template: `
    <a [routerLink]="link()" class="pgr-action-card-link">
      <mat-card appearance="outlined" class="pgr-action-card">
        <div class="pgr-action-card__icon">
          <ng-content select="[slot=icon]"></ng-content>
        </div>
        <div class="pgr-action-card__body">
          <div class="pgr-action-card__title">{{ titulo() }}</div>
          @if (descricao()) {
            <div class="pgr-action-card__desc">{{ descricao() }}</div>
          }
        </div>
        <div class="pgr-action-card__arrow">→</div>
      </mat-card>
    </a>
  `,
  styleUrl: './action-card.component.scss'
})
export class ActionCardComponent {
  readonly titulo = input.required<string>();
  readonly descricao = input<string>('');
  readonly link = input.required<string>();
}
```

- [ ] **Step 4: ActionCard SCSS**

```scss
:host {
  display: block;
}

.pgr-action-card-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.pgr-action-card {
  display: flex !important;
  align-items: center;
  gap: 14px;
  padding: 18px !important;
  transition: border-color var(--pgr-motion-fast), transform var(--pgr-motion-fast);
  cursor: pointer;

  &:hover {
    border-color: var(--mat-sys-primary) !important;
    transform: translateY(-1px);
  }
}

.pgr-action-card__icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--mat-sys-primary-container);
  color: var(--mat-sys-on-primary-container);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  mat-icon {
    font-size: 22px;
    width: 22px;
    height: 22px;
  }
}

.pgr-action-card__body {
  flex: 1;
  min-width: 0;
}

.pgr-action-card__title {
  font-weight: 500;
  font-size: 14px;
  color: var(--mat-sys-on-surface);
}

.pgr-action-card__desc {
  margin-top: 2px;
  font-size: 12px;
  color: var(--mat-sys-on-surface-variant);
}

.pgr-action-card__arrow {
  color: var(--mat-sys-on-surface-variant);
  font-size: 18px;
}
```

- [ ] **Step 5: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/shared/ui/stat-card frontend/src/app/shared/ui/action-card
git commit -m "feat(frontend): StatCard e ActionCard wrappers sobre mat-card"
```

---

## Fase 3 — Service de estatísticas (dashboard)

### Task 3.1: EstatisticasService

**Files:**
- Create: `frontend/src/app/core/services/estatisticas.service.ts`

- [ ] **Step 1: Verificar shape do `Pagina<T>`**

```bash
cat frontend/src/app/core/models/pagina.model.ts
```
Confirmar campo `totalElementos`.

- [ ] **Step 2: Criar service**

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

- [ ] **Step 3: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/core/services/estatisticas.service.ts
git commit -m "feat(frontend): service EstatisticasService que agrega counts"
```

---

## Fase 4 — Telas (refinar templates Material existentes)

> **Princípio:** o tema customizado da Fase 1 já deixou todos os componentes Material visualmente novos. As tasks de tela são **polishing pontual**: trocar `<h2>` por `<app-page-header>`, adicionar `<app-logo>`, usar `<app-avatar>` onde fizer sentido, ajustar espaçamento. **Não reescrever a estrutura Material — só refinar.**
>
> **Importante:** preservar TODOS os `data-testid` existentes nos templates. Não remover atributos.

### Task 4.1: Shell

**Files:**
- Modify: `frontend/src/app/features/shell/shell.component.{ts,html,scss}`

- [ ] **Step 1: Verificar testids atuais**

```bash
grep -n "data-testid" frontend/src/app/features/shell/shell.component.html
```

- [ ] **Step 2: Atualizar `shell.component.ts`**

Adicionar imports do AvatarComponent e LogoComponent. Manter MatSidenav, MatToolbar, MatList, MatIcon, MatMenu, MatButton:

```typescript
import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { LogoComponent } from '../../shared/ui/logo/logo.component';
import { AvatarComponent } from '../../shared/ui/avatar/avatar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatSidenavModule, MatToolbarModule, MatListModule, MatIconModule,
    MatButtonModule, MatMenuModule, MatDividerModule,
    LogoComponent, AvatarComponent
  ],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly isMobile = toSignal(
    this.breakpointObserver.observe([Breakpoints.XSmall, Breakpoints.Small]).pipe(
      map(state => state.matches)
    ),
    { initialValue: false }
  );

  sair() { this.auth.sair(); }
}
```

- [ ] **Step 3: Atualizar `shell.component.html`**

Preserve TODOS os data-testid. Substituir conteúdo por:

```html
<mat-sidenav-container class="pgr-shell">
  <mat-sidenav
    #sidenav
    [mode]="isMobile() ? 'over' : 'side'"
    [opened]="!isMobile()"
    class="pgr-shell__sidenav">

    <div class="pgr-shell__brand">
      <app-logo variant="sidebar"></app-logo>
    </div>
    <mat-divider></mat-divider>

    <mat-nav-list class="pgr-shell__nav">
      <div class="pgr-shell__section-label">Principal</div>
      <a mat-list-item routerLink="/app/dashboard" routerLinkActive="active-nav" data-testid="menu-dashboard">
        <mat-icon matListItemIcon>dashboard</mat-icon>
        <span matListItemTitle>Dashboard</span>
      </a>
      <a mat-list-item routerLink="/app/minha-conta" routerLinkActive="active-nav" data-testid="menu-minha-conta">
        <mat-icon matListItemIcon>person</mat-icon>
        <span matListItemTitle>Minha Conta</span>
      </a>
      <a mat-list-item routerLink="/app/enderecos" routerLinkActive="active-nav" data-testid="menu-enderecos">
        <mat-icon matListItemIcon>location_on</mat-icon>
        <span matListItemTitle>Endereços</span>
      </a>

      @if (auth.isAdmin()) {
        <div class="pgr-shell__section-label">Administração</div>
        <a mat-list-item routerLink="/app/usuarios" routerLinkActive="active-nav" data-testid="menu-usuarios">
          <mat-icon matListItemIcon>group</mat-icon>
          <span matListItemTitle>Usuários</span>
        </a>
        <a mat-list-item routerLink="/app/auditoria" routerLinkActive="active-nav" data-testid="menu-auditoria">
          <mat-icon matListItemIcon>history</mat-icon>
          <span matListItemTitle>Auditoria</span>
        </a>
      }
    </mat-nav-list>

    <div class="pgr-shell__user" data-testid="botao-menu-usuario">
      <app-avatar [nome]="auth.usuario()?.nome ?? '?'" [size]="36"></app-avatar>
      <div class="pgr-shell__user-info">
        <div class="pgr-shell__user-name" data-testid="saudacao-usuario">{{ auth.usuario()?.nome }}</div>
        <div class="pgr-shell__user-email">{{ auth.usuario()?.email }}</div>
      </div>
      <button mat-icon-button (click)="sair()" data-testid="botao-sair" aria-label="Sair">
        <mat-icon>logout</mat-icon>
      </button>
    </div>
  </mat-sidenav>

  <mat-sidenav-content>
    @if (isMobile()) {
      <mat-toolbar class="pgr-shell__topbar">
        <button mat-icon-button (click)="sidenav.toggle()" aria-label="Menu">
          <mat-icon>menu</mat-icon>
        </button>
        <app-logo variant="sidebar"></app-logo>
      </mat-toolbar>
    }
    <main class="pgr-shell__content">
      <router-outlet></router-outlet>
    </main>
  </mat-sidenav-content>
</mat-sidenav-container>
```

- [ ] **Step 4: Atualizar `shell.component.scss`**

```scss
.pgr-shell {
  height: 100vh;
}

.pgr-shell__sidenav {
  width: 240px;
  display: flex;
  flex-direction: column;
  background: var(--mat-sys-surface-container);
  border-right: 1px solid var(--mat-sys-outline-variant);
}

.pgr-shell__brand {
  padding: 18px 16px 18px;
}

.pgr-shell__nav {
  flex: 1;
  padding: 8px 8px !important;
  overflow-y: auto;
}

.pgr-shell__section-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  font-weight: 600;
  color: var(--mat-sys-on-surface-variant);
  padding: 14px 12px 4px;
}

::ng-deep .pgr-shell__nav .mat-mdc-list-item {
  border-radius: 8px !important;
  margin-bottom: 2px;
  border-left: 3px solid transparent;
  transition: background var(--pgr-motion-fast);

  &.active-nav {
    background: var(--mat-sys-primary-container) !important;
    border-left-color: var(--mat-sys-primary);

    .mat-icon, .mdc-list-item__primary-text {
      color: var(--mat-sys-on-primary-container) !important;
    }
  }
}

.pgr-shell__user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 12px;
  border-top: 1px solid var(--mat-sys-outline-variant);
  margin-top: auto;
}

.pgr-shell__user-info {
  flex: 1;
  min-width: 0;
}

.pgr-shell__user-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--mat-sys-on-surface);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pgr-shell__user-email {
  font-size: 10px;
  color: var(--mat-sys-on-surface-variant);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pgr-shell__topbar {
  background: var(--mat-sys-surface-container) !important;
  border-bottom: 1px solid var(--mat-sys-outline-variant);
  display: flex;
  align-items: center;
  gap: 12px;
}

.pgr-shell__content {
  padding: 24px 32px;
  max-width: 1280px;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 20px 16px;
  }
}
```

- [ ] **Step 5: Build + smoke + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/features/shell
git commit -m "feat(frontend): refinar Shell com sidenav customizada + avatar"
```

---

### Task 4.2: Login

**Files:**
- Modify: `frontend/src/app/features/autenticacao/login/login.component.{ts,html,scss}`

- [ ] **Step 1: Verificar testids**

```bash
grep -n "data-testid" frontend/src/app/features/autenticacao/login/login.component.html
```

- [ ] **Step 2: Atualizar imports em `login.component.ts`**

Adicionar `LogoComponent`:
```typescript
import { LogoComponent } from '../../../shared/ui/logo/logo.component';
// ... e adicionar LogoComponent ao imports do @Component
```

- [ ] **Step 3: Atualizar `login.component.html`**

Substituir conteúdo preservando testids. Layout: card centralizado com logo no topo, fundo com gradiente.

```html
<div class="pgr-login">
  <mat-card class="pgr-login__card">
    <div class="pgr-login__brand">
      <app-logo variant="login-card"></app-logo>
    </div>
    <mat-divider></mat-divider>

    <mat-card-content class="pgr-login__content">
      <h1 class="pgr-login__title">Entrar na sua conta</h1>
      <p class="pgr-login__subtitle">Acesse o painel de gestão</p>

      <form [formGroup]="form" (ngSubmit)="entrar()" class="pgr-login__form">
        @if (erro()) {
          <p class="pgr-login__error" data-testid="mensagem-erro-login">{{ erro() }}</p>
        }

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>E-mail</mat-label>
          <input matInput type="email" formControlName="email" autocomplete="email" data-testid="campo-email-login" />
          <mat-icon matSuffix>email</mat-icon>
          @if (form.get('email')?.hasError('required')) {
            <mat-error>E-mail é obrigatório</mat-error>
          }
          @if (form.get('email')?.hasError('email')) {
            <mat-error>E-mail inválido</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Senha</mat-label>
          <input matInput [type]="mostrarSenha() ? 'text' : 'password'" formControlName="senha" autocomplete="current-password" data-testid="campo-senha-login" />
          <button mat-icon-button matSuffix type="button" aria-label="Mostrar ou ocultar senha" (click)="mostrarSenha.set(!mostrarSenha())">
            <mat-icon>{{ mostrarSenha() ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
          @if (form.get('senha')?.hasError('required')) {
            <mat-error>Senha é obrigatória</mat-error>
          }
        </mat-form-field>

        <button mat-raised-button color="primary" type="submit" class="w-full pgr-login__submit" [disabled]="form.invalid || carregando()" data-testid="botao-entrar">
          @if (carregando()) {
            <mat-spinner diameter="20" data-testid="loader-login"></mat-spinner>
          } @else {
            Entrar
          }
        </button>
      </form>
    </mat-card-content>

    <mat-card-actions class="pgr-login__actions">
      <p>Não tem conta? <a routerLink="/cadastro" data-testid="link-cadastro">Cadastre-se</a></p>
    </mat-card-actions>
  </mat-card>
</div>
```

- [ ] **Step 4: Atualizar `login.component.scss`**

```scss
.pgr-login {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(ellipse 800px 600px at 80% 20%, rgba(99, 102, 241, 0.18), transparent 50%),
    radial-gradient(ellipse 600px 500px at 20% 80%, rgba(34, 211, 238, 0.12), transparent 50%),
    var(--mat-sys-background);
  overflow: hidden;

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(255, 255, 255, 0.015) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.015) 1px, transparent 1px);
    background-size: 32px 32px;
    pointer-events: none;
  }
}

.pgr-login__card {
  position: relative;
  width: 100%;
  max-width: 420px;
  padding: 0 !important;
  box-shadow: var(--pgr-shadow-deep) !important;
}

.pgr-login__brand {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px 24px 24px;
}

.pgr-login__content {
  padding: 28px 32px !important;
}

.pgr-login__title {
  font-size: 20px;
  font-weight: 600;
  text-align: center;
  margin: 0 0 6px;
  color: var(--mat-sys-on-surface);
}

.pgr-login__subtitle {
  text-align: center;
  color: var(--mat-sys-on-surface-variant);
  font-size: 13px;
  margin: 0 0 20px;
}

.pgr-login__form {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pgr-login__submit {
  margin-top: 8px;

  mat-spinner {
    display: inline-block;
    margin-right: 8px;
  }
}

.pgr-login__error {
  color: var(--mat-sys-on-error-container);
  background: var(--mat-sys-error-container);
  font-size: 13px;
  margin: 0 0 12px;
  padding: 10px 14px;
  border-radius: var(--mat-sys-corner-small);
}

.pgr-login__actions {
  padding: 16px 24px !important;
  justify-content: center !important;
  border-top: 1px solid var(--mat-sys-outline-variant);

  p {
    margin: 0;
    font-size: 13px;
    color: var(--mat-sys-on-surface-variant);
  }

  a {
    color: var(--mat-sys-primary);
    text-decoration: none;
    font-weight: 500;
  }
}
```

- [ ] **Step 5: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/features/autenticacao/login
git commit -m "feat(frontend): refinar Login com logo + fundo gradiente"
```

---

### Task 4.3: Cadastro

**Files:**
- Modify: `frontend/src/app/features/autenticacao/cadastro/cadastro.component.{ts,html,scss}`

- [ ] **Step 1: Verificar testids**

```bash
grep -n "data-testid" frontend/src/app/features/autenticacao/cadastro/cadastro.component.html
```

- [ ] **Step 2: Atualizar cadastro com mesma estrutura do login**

Importar `LogoComponent` no `cadastro.component.ts`. Atualizar HTML para usar:
- `<app-logo variant="login-card">` no topo do card
- Mesma estrutura visual do login
- Preservar TODOS os testids
- Manter a lógica de form e validação existente

Use o `login.component.html` da Task 4.2 como template, adaptando para os campos do cadastro (nome, email, senha, confirmar).

Atualizar `cadastro.component.scss` para usar as MESMAS classes/regras do login (copie do login.component.scss). Como o layout é idêntico, o CSS é o mesmo — só os campos do form diferem.

- [ ] **Step 3: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/features/autenticacao/cadastro
git commit -m "feat(frontend): refinar Cadastro mantendo estrutura do Login"
```

---

### Task 4.4: Dashboard

**Files:**
- Modify: `frontend/src/app/features/dashboard/dashboard.component.ts`

- [ ] **Step 1: Reescrever dashboard.component.ts** (mantém template inline)

```typescript
import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { EstatisticasService, Estatisticas } from '../../core/services/estatisticas.service';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { StatCardComponent } from '../../shared/ui/stat-card/stat-card.component';
import { ActionCardComponent } from '../../shared/ui/action-card/action-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule, PageHeaderComponent, StatCardComponent, ActionCardComponent],
  template: `
    <div data-testid="titulo-dashboard">
      <app-page-header
        crumb="Dashboard"
        [titulo]="'Bem-vind' + (genero() === 'a' ? 'a' : 'o') + ', ' + (auth.usuario()?.nome ?? '')"
        sub="Aqui está o que está acontecendo hoje">
      </app-page-header>
    </div>

    <section class="stats-grid">
      <app-stat-card label="Usuários ativos" [valor]="stats()?.usuariosAtivos ?? '—'" [loading]="carregando()" delta="↑ últimos 7 dias"></app-stat-card>
      <app-stat-card label="Endereços cadastrados" [valor]="stats()?.enderecosCadastrados ?? '—'" [loading]="carregando()" delta="↑ últimos 7 dias"></app-stat-card>
      <app-stat-card label="Eventos auditoria (24h)" [valor]="stats()?.eventosAuditoria24h ?? '—'" [loading]="carregando()" delta="→ estável" deltaColor="var(--mat-sys-on-surface-variant)"></app-stat-card>
    </section>

    <section class="actions-grid" data-testid="cards-dashboard">
      <div data-testid="card-minha-conta">
        <app-action-card titulo="Minha conta" descricao="Atualize seus dados pessoais" link="/app/minha-conta">
          <mat-icon slot="icon">person</mat-icon>
        </app-action-card>
      </div>
      <div data-testid="card-enderecos">
        <app-action-card titulo="Meus endereços" descricao="Adicione e edite com integração ViaCEP" link="/app/enderecos">
          <mat-icon slot="icon">location_on</mat-icon>
        </app-action-card>
      </div>
      @if (auth.isAdmin()) {
        <div data-testid="card-usuarios">
          <app-action-card titulo="Gerenciar usuários" descricao="Cadastre, edite, atribua papéis" link="/app/usuarios">
            <mat-icon slot="icon">group</mat-icon>
          </app-action-card>
        </div>
        <div data-testid="card-auditoria">
          <app-action-card titulo="Auditoria" descricao="Veja todos os eventos do sistema" link="/app/auditoria">
            <mat-icon slot="icon">history</mat-icon>
          </app-action-card>
        </div>
      }
    </section>
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 14px;
    }
  `]
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly statsService = inject(EstatisticasService);

  readonly stats = signal<Estatisticas | null>(null);
  readonly carregando = signal(true);

  ngOnInit(): void {
    this.statsService.carregar().subscribe({
      next: (s) => { this.stats.set(s); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  genero(): 'a' | 'o' {
    const primeiro = (this.auth.usuario()?.nome ?? '').trim().split(/\s+/)[0] ?? '';
    return primeiro.toLowerCase().endsWith('a') ? 'a' : 'o';
  }
}
```

- [ ] **Step 2: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/features/dashboard
git commit -m "feat(frontend): refinar Dashboard com stat cards e action cards"
```

---

### Task 4.5: UsuariosLista

**Files:**
- Modify: `frontend/src/app/features/usuarios/lista/usuarios-lista.component.{ts,html,scss}`

- [ ] **Step 1: Verificar testids**

```bash
grep -n "data-testid" frontend/src/app/features/usuarios/lista/usuarios-lista.component.html
```

- [ ] **Step 2: Atualizar imports em `.ts`** — adicionar `PageHeaderComponent`, `AvatarComponent`, manter MatTable, MatPaginator, MatChips, MatButton, MatIcon, MatMenu.

- [ ] **Step 3: Atualizar `.html`**

Estrutura:
```html
<app-page-header crumb="Administração" titulo="Usuários" sub="Gerencie quem tem acesso à plataforma" data-testid="titulo-usuarios"></app-page-header>

@if (carregando()) {
  <mat-spinner class="pgr-loader" data-testid="loader-usuarios"></mat-spinner>
} @else {
  <mat-card appearance="outlined" class="pgr-list-card">
    <table mat-table [dataSource]="usuarios()" class="pgr-list-table" data-testid="tabela-usuarios">
      <ng-container matColumnDef="nome">
        <th mat-header-cell *matHeaderCellDef>Nome</th>
        <td mat-cell *matCellDef="let u" data-testid="coluna-nome-usuario">
          <div class="pgr-list-table__nome">
            <app-avatar [nome]="u.nome" [size]="32"></app-avatar>
            {{ u.nome }}
          </div>
        </td>
      </ng-container>
      <ng-container matColumnDef="email">
        <th mat-header-cell *matHeaderCellDef>E-mail</th>
        <td mat-cell *matCellDef="let u" data-testid="coluna-email-usuario">{{ u.email }}</td>
      </ng-container>
      <ng-container matColumnDef="papel">
        <th mat-header-cell *matHeaderCellDef>Papel</th>
        <td mat-cell *matCellDef="let u">
          <mat-chip class="pgr-chip" [class.admin]="u.papel === 'ADMIN'" data-testid="coluna-papel-usuario">{{ u.papel }}</mat-chip>
        </td>
      </ng-container>
      <ng-container matColumnDef="ativo">
        <th mat-header-cell *matHeaderCellDef>Status</th>
        <td mat-cell *matCellDef="let u" data-testid="coluna-ativo-usuario">
          <span class="pgr-status" [class.off]="!u.ativo">
            <span class="pgr-status__dot"></span>
            {{ u.ativo ? 'Ativo' : 'Inativo' }}
          </span>
        </td>
      </ng-container>
      <ng-container matColumnDef="criadoEm">
        <th mat-header-cell *matHeaderCellDef>Cadastrado</th>
        <td mat-cell *matCellDef="let u" data-testid="coluna-criado-em-usuario">{{ u.criadoEm | date:'dd MMM yyyy' }}</td>
      </ng-container>
      <ng-container matColumnDef="acoes">
        <th mat-header-cell *matHeaderCellDef></th>
        <td mat-cell *matCellDef="let u">
          <button mat-icon-button color="warn" (click)="deletar(u.id, u.nome)" title="Excluir" [attr.data-testid]="'botao-deletar-usuario-' + u.id">
            <mat-icon>delete</mat-icon>
          </button>
        </td>
      </ng-container>

      <tr mat-header-row *matHeaderRowDef="colunas"></tr>
      <tr mat-row *matRowDef="let row; columns: colunas;" [attr.data-testid]="'linha-usuario-' + row.id"></tr>
    </table>

    <mat-paginator
      [length]="total()"
      [pageSize]="tamanho"
      [pageSizeOptions]="[10, 25, 50]"
      (page)="mudarPagina($event)"
      showFirstLastButtons
      data-testid="paginador-usuarios">
    </mat-paginator>
  </mat-card>
}
```

- [ ] **Step 4: Atualizar `.scss`**

```scss
.pgr-loader {
  margin: 60px auto;
  display: block;
}

.pgr-list-card {
  padding: 0 !important;
  overflow: hidden;
}

.pgr-list-table {
  width: 100%;

  th.mat-mdc-header-cell {
    background: var(--mat-sys-surface-container-high);
    color: var(--mat-sys-on-surface-variant);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    font-weight: 600;
  }

  tr.mat-mdc-row {
    transition: background var(--pgr-motion-fast);

    &:hover {
      background: var(--mat-sys-surface-container-low);
    }
  }
}

.pgr-list-table__nome {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pgr-chip {
  font-size: 11px !important;
  font-weight: 500;
  border: 1px solid var(--mat-sys-outline-variant);

  &.admin {
    background: rgba(168, 85, 247, 0.18) !important;
    color: #D8B4FE !important;
    border-color: rgba(168, 85, 247, 0.45);
  }
}

.pgr-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.pgr-status__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--pgr-ok);
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.5);
}

.pgr-status.off .pgr-status__dot {
  background: var(--mat-sys-error);
  box-shadow: none;
}
```

- [ ] **Step 5: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/features/usuarios/lista
git commit -m "feat(frontend): refinar Lista de Usuarios com avatar e chips polidos"
```

---

### Task 4.6: EnderecosLista

**Files:**
- Modify: `frontend/src/app/features/enderecos/lista/enderecos-lista.component.{ts,html,scss}`

- [ ] **Step 1: Verificar testids**

```bash
grep -n "data-testid" frontend/src/app/features/enderecos/lista/enderecos-lista.component.html
```

- [ ] **Step 2: Atualizar imports em `.ts`** — adicionar `PageHeaderComponent`, `EmptyStateComponent`, manter o resto.

- [ ] **Step 3: Atualizar `.html`** — substituir `<h2>Meus Endereços</h2>` por `<app-page-header titulo="Meus endereços" sub="Cadastre e gerencie seus endereços">`. Substituir empty state por `<app-empty-state>`. Use a mesma estrutura de tabela visual da Task 4.5 (sem avatar, colunas diferentes).

Estrutura sugerida:
```html
<div class="pgr-list-toolbar">
  <app-page-header titulo="Meus endereços" sub="Cadastre e gerencie seus endereços"></app-page-header>
  <button mat-raised-button color="primary" (click)="abrirFormulario()" data-testid="botao-novo-endereco">
    <mat-icon>add</mat-icon> Novo Endereço
  </button>
</div>

@if (carregando()) {
  <mat-spinner class="pgr-loader" data-testid="loader-enderecos"></mat-spinner>
} @else if (enderecos().length === 0) {
  <mat-card appearance="outlined" data-testid="estado-vazio-enderecos">
    <app-empty-state titulo="Nenhum endereço cadastrado" sub="Cadastre o primeiro para começar" acaoLabel="+ Adicionar endereço" (acao)="abrirFormulario()">
      <mat-icon slot="icon">location_off</mat-icon>
    </app-empty-state>
  </mat-card>
} @else {
  <mat-card appearance="outlined" class="pgr-list-card">
    <table mat-table [dataSource]="enderecos()" class="pgr-list-table" data-testid="tabela-enderecos">
      <!-- Mantém colunas existentes com data-testid preservados em cada td -->
      <!-- (CEP, Logradouro, Bairro, Cidade, Estado, ações editar+excluir) -->
    </table>
    <mat-paginator [length]="total()" [pageSize]="tamanho" [pageSizeOptions]="[5, 10, 25]" (page)="mudarPagina($event)" showFirstLastButtons data-testid="paginador-enderecos"></mat-paginator>
  </mat-card>
}
```

(Preencher as `<ng-container matColumnDef>` exatamente como já estavam no template original — só adicionando os `data-testid` que já existiam.)

- [ ] **Step 4: SCSS — reutilizar classes da lista de usuários (`.pgr-list-card`, `.pgr-list-table`, `.pgr-loader`)** + adicionar:

```scss
.pgr-list-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;

  app-page-header {
    flex: 1;
    min-width: 200px;
  }
}
```

- [ ] **Step 5: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/features/enderecos/lista
git commit -m "feat(frontend): refinar Lista de Enderecos com PageHeader e EmptyState"
```

---

### Task 4.7: EnderecoFormDialog

**Files:**
- Modify: `frontend/src/app/features/enderecos/form/endereco-form-dialog.component.{ts,html,scss}`

- [ ] **Step 1: Verificar testids**

```bash
grep -n "data-testid" frontend/src/app/features/enderecos/form/endereco-form-dialog.component.html
```

- [ ] **Step 2: Atualizar `.html`** — adicionar header customizado com botão close. Preservar TODOS os testids. Estrutura sugerida:

```html
<div class="pgr-dialog__header">
  <h2 mat-dialog-title data-testid="titulo-form-endereco">{{ isEdicao() ? 'Editar' : 'Novo' }} Endereço</h2>
  <button mat-icon-button mat-dialog-close aria-label="Fechar">
    <mat-icon>close</mat-icon>
  </button>
</div>

<mat-dialog-content class="pgr-dialog__content">
  <!-- ... preservar form e todos os mat-form-field com data-testid existentes ... -->
</mat-dialog-content>

<mat-dialog-actions class="pgr-dialog__actions">
  <button mat-button mat-dialog-close data-testid="botao-cancelar-endereco">Cancelar</button>
  <button mat-raised-button color="primary" (click)="salvar()" [disabled]="form.invalid || salvando()" data-testid="botao-salvar-endereco">
    @if (salvando()) {
      <mat-spinner diameter="18" data-testid="loader-salvar-endereco"></mat-spinner>
    } @else { Salvar }
  </button>
</mat-dialog-actions>
```

(Manter os `<mat-form-field>` com seus `data-testid` exatamente como já estavam.)

- [ ] **Step 3: SCSS**

```scss
.pgr-dialog__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px 8px;

  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: var(--mat-sys-on-surface);
  }
}

.pgr-dialog__content {
  padding-top: 8px !important;

  mat-form-field {
    width: 100%;
  }
}

.pgr-dialog__actions {
  padding: 12px 24px !important;
  border-top: 1px solid var(--mat-sys-outline-variant);
  display: flex;
  justify-content: flex-end;
  gap: 8px;

  mat-spinner {
    display: inline-block;
    margin-right: 6px;
  }
}
```

- [ ] **Step 4: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/features/enderecos/form
git commit -m "feat(frontend): refinar EnderecoFormDialog com header e divisores"
```

---

### Task 4.8: MinhaConta

**Files:**
- Modify: `frontend/src/app/features/usuarios/minha-conta/minha-conta.component.{ts,html,scss}`

- [ ] **Step 1: Verificar testids**

```bash
grep -n "data-testid" frontend/src/app/features/usuarios/minha-conta/minha-conta.component.html
```

- [ ] **Step 2: Atualizar `.ts`** — adicionar imports `PageHeaderComponent` e `AvatarComponent`. Adicionar getter `usuario` que retorna `auth.usuario()`.

- [ ] **Step 3: Atualizar `.html`**

```html
<app-page-header titulo="Minha Conta" sub="Atualize seus dados pessoais" data-testid="titulo-minha-conta"></app-page-header>

<mat-card class="pgr-account-card" appearance="outlined" data-testid="formulario-minha-conta">
  <div class="pgr-account__user">
    <app-avatar [nome]="usuario()?.nome ?? '?'" [size]="64"></app-avatar>
    <div class="pgr-account__user-info">
      <div class="pgr-account__user-name">{{ usuario()?.nome }}</div>
      <div class="pgr-account__user-email">{{ usuario()?.email }}</div>
      <mat-chip class="pgr-chip" [class.admin]="usuario()?.papel === 'ADMIN'">{{ usuario()?.papel }}</mat-chip>
    </div>
  </div>

  <mat-divider></mat-divider>

  <mat-card-content class="pgr-account__form">
    <form [formGroup]="form" (ngSubmit)="salvar()">
      <mat-form-field appearance="outline" class="w-full">
        <mat-label>Nome</mat-label>
        <input matInput formControlName="nome" data-testid="campo-nome-minha-conta" />
        @if (form.get('nome')?.hasError('required')) { <mat-error>Nome é obrigatório</mat-error> }
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full">
        <mat-label>E-mail</mat-label>
        <input matInput type="email" formControlName="email" data-testid="campo-email-minha-conta" />
        @if (form.get('email')?.hasError('email')) { <mat-error>E-mail inválido</mat-error> }
      </mat-form-field>

      <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || carregando()" data-testid="botao-salvar-minha-conta">
        @if (carregando()) {
          <mat-spinner diameter="20" data-testid="loader-minha-conta"></mat-spinner>
        } @else { Salvar alterações }
      </button>
    </form>
  </mat-card-content>
</mat-card>
```

- [ ] **Step 4: SCSS**

```scss
.pgr-account-card {
  max-width: 560px;
  padding: 0 !important;
}

.pgr-account__user {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
}

.pgr-account__user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pgr-account__user-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--mat-sys-on-surface);
}

.pgr-account__user-email {
  font-size: 13px;
  color: var(--mat-sys-on-surface-variant);
}

.pgr-account__form {
  padding: 20px 24px !important;
  display: flex;
  flex-direction: column;
  gap: 8px;

  form {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  mat-spinner {
    display: inline-block;
    margin-right: 8px;
  }
}

.pgr-chip {
  font-size: 11px !important;
  font-weight: 500;
  align-self: flex-start;
  border: 1px solid var(--mat-sys-outline-variant);

  &.admin {
    background: rgba(168, 85, 247, 0.18) !important;
    color: #D8B4FE !important;
    border-color: rgba(168, 85, 247, 0.45);
  }
}
```

- [ ] **Step 5: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/features/usuarios/minha-conta
git commit -m "feat(frontend): refinar Minha Conta com avatar + badge papel"
```

---

### Task 4.9: Auditoria

**Files:**
- Modify: `frontend/src/app/features/auditoria/auditoria.component.{ts,html,scss}`

- [ ] **Step 1: Verificar testids**

```bash
grep -n "data-testid" frontend/src/app/features/auditoria/auditoria.component.html
```

- [ ] **Step 2: Atualizar imports `.ts`** — adicionar `PageHeaderComponent`.

- [ ] **Step 3: Atualizar `.html`** — substituir `<h2>Log de Auditoria</h2>` por `<app-page-header crumb="Administração" titulo="Auditoria" sub="Histórico de ações no sistema" data-testid="titulo-auditoria">`. Aplicar mesmo padrão `.pgr-list-card` + `.pgr-list-table` da Task 4.5. Preservar TODOS os testids.

- [ ] **Step 4: SCSS reutiliza** classes da lista de usuários.

- [ ] **Step 5: Build + commit**

```bash
cd frontend && npm run build
git add frontend/src/app/features/auditoria
git commit -m "feat(frontend): refinar Auditoria com PageHeader e tabela padronizada"
```

---

## Fase 5 — Validação final

### Task 5.1: Build de produção + testes unitários

**Files:** read-only / fix se necessário

- [ ] **Step 1: Production build**

```bash
cd frontend && npm run build
```
Anotar tamanho do bundle inicial. Esperado: dentro do budget 500KB.

- [ ] **Step 2: Tests**

```bash
cd frontend && npm test -- --run
```
Esperado: testes do `avatar-gradient.util` passam (8 tests). `app.spec.ts` deve continuar passando.

- [ ] **Step 3: Verificar nenhuma lib nova foi adicionada**

```bash
grep -E "tailwind|spartan|primeng|tailwindcss" frontend/package.json || echo "(stack limpa)"
```
Esperado: "(stack limpa)".

```bash
grep -n "@angular/material" frontend/package.json
```
Esperado: linha mostrando `@angular/material: ^21.x`.

- [ ] **Step 4: Commit (se tiver ajustes)**

Se nada mudou, sem commit. Se houve ajuste em testes, commit com `test(frontend): ajustes pos-redesign`.

---

### Task 5.2: Smoke Docker

**Files:** read-only

- [ ] **Step 1: Rebuild + up**

```bash
docker compose build frontend
docker compose up -d
```

- [ ] **Step 2: Wait + verify**

```bash
sleep 30
docker compose ps
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4200
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4200/favicon.svg
curl -s http://localhost:8080/actuator/health
```

Esperado:
- 3 services Up
- Frontend HTTP 200
- favicon.svg HTTP 200
- Health UP

- [ ] **Step 3: Down**

```bash
docker compose down
```

---

### Task 5.3: Atualizar README

**Files:**
- Modify: `frontend/README.md`

- [ ] **Step 1: Atualizar para refletir customização**

Mencionar:
- Tema Material 3 customizado via `mat.theme()` + overrides em `styles.scss`
- Tipografia Inter (Google Fonts)
- Logo SVG + favicon SVG
- Componentes shared/ em `src/app/shared/ui/` (sobre Material)
- Service de estatísticas em `src/app/core/services/estatisticas.service.ts`
- **Sem Tailwind, sem Spartan, sem outras libs UI** — Angular Material puro

- [ ] **Step 2: Commit**

```bash
git add frontend/README.md
git commit -m "docs(frontend): atualizar README com customizacao do Material"
```

---

### Task 5.4: Push + PR

**Files:** git

- [ ] **Step 1: Push**

```bash
git push -u origin redesign/frontend-visual-material
```

- [ ] **Step 2: Abrir PR**

```bash
gh pr create --title "feat(frontend): redesign visual mantendo Angular Material customizado" --body "$(cat <<'EOF'
## Resumo

Redesign visual do frontend Angular 21 **mantendo Angular Material 21 intocado**. Tema M3 customizado: paleta indigo + ciano, dark-only, tipografia Inter, logo SVG. **Zero libs novas** (sem Tailwind, sem Spartan, sem PrimeNG).

## Diferença do PR anterior (#1, fechado)

- PR #1 tentou trocar Material por Tailwind + Spartan — rejeitado por sair da stack
- **Este PR**: mantém Material puro, só customiza pesadamente via `mat.theme()` + `mat.theme-overrides()`

## Mudanças principais

- **`styles.scss` reescrito** com `mat.theme()` customizado (palette + density + Inter + raios + cores dark customizadas)
- **Tipografia Inter** via Google Fonts CDN (Material Icons font preservada)
- **Logo SVG** (mark geométrico + wordmark) em componente standalone, com variantes
- **Favicon SVG** com gradiente da marca
- **Componentes shared/**: Avatar (gradient hash), Logo, PageHeader, EmptyState, StatCard, ActionCard — todos wrappers sobre `mat-card` ou HTML semântico
- **Util `gradientFromString` + `initialsFrom`** com testes Vitest
- **EstatisticasService** para o dashboard
- **9 telas refinadas** mantendo `mat-card`, `mat-form-field`, `mat-button`, `mat-table`, `mat-sidenav`, `mat-dialog`, `mat-icon`, etc.
- **`data-testid` 100% preservados** para os testes E2E Playwright

## Spec + Plan

- Spec: `docs/superpowers/specs/2026-06-05-redesign-frontend-material-custom-design.md`
- Plan: `docs/superpowers/plans/2026-06-05-redesign-frontend-material-custom.md`

## Test plan

- [ ] \`docker compose up -d\` sobe 3 services saudáveis
- [ ] Login funciona com layout customizado
- [ ] Dashboard mostra stats + action cards
- [ ] CRUD usuários, endereços funcionam (com ViaCEP no dialog)
- [ ] Auditoria carrega
- [ ] Empty state aparece em endereços vazios
- [ ] Sidebar com seções rotuladas + ativo destacado
- [ ] Mobile (375px): sidebar vira drawer com hamburguer
- [ ] \`npm run build\` em \`frontend/\` passa sem warnings novos
- [ ] \`grep tailwind frontend/package.json\` vazio
- [ ] \`grep spartan frontend/package.json\` vazio
- [ ] \`grep @angular/material frontend/package.json\` confirma presença
- [ ] Testes Playwright continuam passando (testids preservados)
- [ ] Testes unitários: 10/10 verdes

EOF
)"
```

Capturar URL da PR.

- [ ] **Step 3: Reportar URL**

---

## Apêndice — Notas para o executor

### Por que customização Material e não troca de stack

O usuário rejeitou explicitamente o PR anterior (#1) que migrou para Tailwind + Spartan. Decisão firme: **Angular Material 21 deve permanecer como única lib de UI**. Não introduzir nenhuma lib de styling extra. Tudo via `mat.theme()` + SCSS.

### Estado inicial

- Branch `redesign/frontend-visual-material` (criada após reset do main)
- `main` local e `origin/main` em `5ba0a34` (estado limpo antes de qualquer redesign)
- `.superpowers/` adicionado ao `.gitignore`
- Spec já commitada em `c8d4d71`

### Lookups rápidos

- `Pagina<T>` em `frontend/src/app/core/models/pagina.model.ts` usa `totalElementos`
- `AuthService.login()` aceita `LoginRequest` (objeto)
- `AuthService.cadastrar()` aceita `CadastroRequest`
- `EnderecoService.criar/atualizar/deletar` não exige `userId` separadamente
- `UsuarioService.atualizar(id, req)` aceita id + objeto
