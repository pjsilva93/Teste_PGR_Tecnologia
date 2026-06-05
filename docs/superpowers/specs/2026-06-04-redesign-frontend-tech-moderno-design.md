# Redesign Frontend — Tech Moderno (dark-only)

**Data:** 2026-06-04
**Status:** Spec aprovada — pronta para writing-plans
**Escopo:** Camada visual do frontend Angular 21. Zero impacto no backend, rotas, services, guards ou contratos de API.

---

## 1. Contexto e motivação

O frontend atual usa Angular Material 21 com Material 3, palette `azure` padrão, tipografia Roboto, density 0 e light theme único. O resultado é o "demo do Material Design" — funcional, mas indistinguível de qualquer CRUD Angular do mundo. Para um teste técnico de avaliação para vaga de desenvolvedor na PGR Tecnologia, isso comunica "segui o tutorial", não "domino frontend".

O redesign substitui a camada de UI por **Tailwind v4 + Spartan/ng** (analogamente ao shadcn/ui do React) sobre Angular CDK, com identidade visual no espírito **Linear / Vercel / Stripe**: indigo + ciano, dark-only, densidade média, microinterações sutis. O objetivo é entregar uma aplicação que se diferencia visualmente sem inventar novas features funcionais.

## 2. Direção visual (decisões consolidadas)

| Eixo | Decisão | Justificativa |
|---|---|---|
| Estética geral | **Tech Moderno** (Linear/Vercel/Stripe) | Demonstra domínio de stack frontend atual |
| Modo de tema | **Dark only** (sem light, sem toggle) | Menos escopo, mais consistência, vibe SaaS moderno |
| Densidade | **Média** (padrão Spartan / shadcn) | Equilíbrio polish-pragmatismo; funciona em qualquer viewport |
| Paleta principal | **Indigo (#6366F1)** + **Ciano (#22D3EE)** | Indigo como marca, ciano como acento pontual |
| Tipografia | **Inter** (corpo + display) + **JetBrains Mono** (IDs/timestamps) | Geometria limpa, leitura confortável em dark |
| Microinterações | Sutis — transições 150-200ms, hover states, focus ring | Sem Framer-motion ou Lottie |
| Identidade | Logo gerado em SVG (mark geométrico + wordmark) | Sem dependência de arte profissional |

## 3. Stack técnica

| Camada | Atual | Novo |
|---|---|---|
| UI lib | `@angular/material@21`, `@angular/cdk@21` | `@spartan-ng/brain`, `@spartan-ng/ui-*` (copy-paste), `@angular/cdk@21` (mantém) |
| Styling | SCSS + Material tokens | **Tailwind CSS v4** + tokens CSS custom |
| Tipografia | Roboto (default Material) | Inter + JetBrains Mono (Google Fonts) |
| Ícones | `mat-icon` (Material Icons font) | SVG inline (Lucide-icons recortado, sem libs extras) |
| Build | `@angular/build` | `@angular/build` (sem mudança) |

**Versões de referência (validadas via Context7 em 2026-06-04):** Spartan/ng suporta Angular 20 e 21 oficialmente até nov/2026. Tailwind v4 é recomendado (v3 não tem garantia de compatibilidade).

**Pacotes a adicionar:**
- `tailwindcss@^4` (e `@tailwindcss/postcss`)
- `@spartan-ng/brain` (primitives)
- `@spartan-ng/cli` (devDep — gerador de componentes)

**Pacotes a remover:**
- `@angular/material@21` — Spartan substitui todos os componentes usados

`@angular/cdk` permanece (Spartan depende dele).

## 4. Fundação visual (tokens)

### Cores — superfícies (CSS custom properties)

```css
--bg-0: #08080F;        /* fundo da página */
--bg-1: #0F1117;        /* cards, sidebar, modais */
--bg-2: #15171F;        /* inputs, table header, elementos elevados sobre bg-1 */
--border:      #1F2937; /* bordas visíveis (inputs, cards) */
--border-soft: #1A1D26; /* divisores internos */
```

### Cores — marca + estado

```css
--primary:     #6366F1; /* indigo-500 */
--primary-2:   #818CF8; /* indigo-400 — hover */
--primary-dim: #312E81; /* indigo-900 — fundos sutis */
--accent:      #22D3EE; /* cyan-400 */
--ok:          #10B981; /* emerald-500 */
--warn:        #F59E0B; /* amber-500 */
--err:         #EF4444; /* red-500 */
```

### Cores — texto

```css
--text-1: #E5E7EB; /* principal */
--text-2: #9CA3AF; /* secundário */
--text-3: #6B7280; /* mute, labels */
```

### Gradiente da marca

```css
--grad-brand: linear-gradient(135deg, #6366F1 0%, #22D3EE 100%);
```
Usado em: logo mark, avatars hash, CTAs decorativos (não primary buttons), faixas de destaque.

### Tipografia

| Token | Tamanho | Peso | Letter-spacing | Uso |
|---|---|---|---|---|
| `display` | 32px | 700 | -0.02em | Heroes, título de login |
| `h1` | 24px | 600 | -0.02em | Título de página |
| `h2` | 18px | 600 | -0.01em | Título de seção |
| `body` | 14px | 400 | 0 | Padrão UI |
| `small` | 12px | 500 | 0 | Helper, hints |
| `label` | 10px | 600 | 0.08em (uppercase) | Labels de coluna, eyebrow |
| `mono` | 12px | 400 | 0 | IDs UUID, timestamps, código |

Carregamento: `<link>` Google Fonts em `index.html` (Inter 400/500/600/700 + JetBrains Mono 400/500). Self-host opcional, fora de escopo.

### Raio, sombras, motion

```css
--radius-sm: 4px;   /* badges */
--radius:    6px;   /* botões, inputs */
--radius-md: 8px;   /* cards pequenos, dialogs */
--radius-lg: 12px;  /* cards grandes, logo mark */

--shadow-glow:    0 8px 20px rgba(99,102,241,0.30);  /* primary buttons */
--shadow-ring:    0 0 0 3px rgba(99,102,241,0.20);    /* focus */
--shadow-deep:    0 20px 60px rgba(0,0,0,0.40);       /* modais */

--motion-fast:    150ms cubic-bezier(0.4, 0, 0.2, 1);
--motion-medium:  200ms cubic-bezier(0.4, 0, 0.2, 1);
```

### Espaçamento

Seguir escala padrão Tailwind (4px base): 1, 2, 3, 4, 6, 8, 12, 16, 24. Gaps comuns: `gap-2` entre elementos próximos, `gap-4` em forms, `gap-6` entre seções.

## 5. Identidade — logo

**Mark:** SVG inline 32×32 — pentágono assimétrico (`M6 6 L16 6 L26 16 L16 26 L6 26 Z`) com stroke branco 2.5 + ponto central 3px, sobre fundo `--grad-brand`. Borda arredondada 12px. Glow indigo no fundo.

**Wordmark:** `PGR · Tecnologia` em Inter 700, kerning -0.02em. Variante curta: só `PGR`.

**Variantes:**
- Sidebar header: mark 28px + wordmark
- Login aside: mark 32px + wordmark
- Favicon: apenas mark, escalado
- Login marketing: mark 56px com glow + wordmark grande

Sem cliente para o nome "PGR Tecnologia", não há identidade existente a respeitar — logo é gerado para o teste.

## 6. Telas — redesign

### 6.1 Login (`/login`)

Grid 50/50 em desktop, coluna única em mobile (<768px).

**Lado esquerdo (aside):** fundo `--bg-1` com gradiente radial duplo (indigo top-right + cyan bottom-left) + grid sutil 28px (linhas brancas a 2% opacidade). Logo no topo, tagline "Gestão de usuários, *do jeito certo*." no meio (cyan no `do jeito certo`), versão + stack no rodapé.

**Lado direito (form):** centralizado, max-width 320px. H2 "Entrar na sua conta" + subtítulo. Campos: email + senha (com toggle de visibilidade SVG inline, não Material icon). Botão primary full-width com glow indigo. Link "Cadastre-se" no rodapé.

**Estados:**
- Carregando: botão mostra spinner inline + texto "Entrando…"
- Erro: alert vermelho fosco acima do form (`bg-red-500/10`, border vermelho fosco)
- Validação: mensagem vermelha pequena abaixo do campo, não floating

### 6.2 Cadastro (`/cadastro`)

Mesma estrutura do login (grid 50/50, aside idêntico). Form tem 4 campos: nome, email, senha, confirmar senha. Botão "Cadastrar →". Validador de senha forte mostra requisitos abaixo do campo com check verde quando atendido (8+ chars, 1 maiúscula, 1 minúscula, 1 especial).

### 6.3 Shell (`/app/*` wrapper)

**Sidebar 240px (`--bg-1`, border-right `--border-soft`):**
- Brand (mark + wordmark) no topo
- Seção rotulada "Principal" (uppercase 10px `--text-3`): Dashboard, Minha Conta, Endereços
- Seção rotulada "Administração" (só se admin): Usuários, Auditoria
- Cada item: ícone SVG 16px (opacity 0.7) + texto. Ativo = barra vertical indigo 3×16px na borda esquerda + bg `rgba(99,102,241,0.12)` + texto branco + ícone com opacity 1 e cor `--primary-2`.
- Rodapé: avatar do usuário (gradient hash) + nome + email truncado

**Sem topbar fixa.** O conteúdo principal tem padding 24px 32px e usa breadcrumb pequeno + título + subtítulo como cabeçalho próprio.

**Mobile (<768px):** sidebar vira drawer (CDK overlay), botão hamburguer aparece no canto superior esquerdo do conteúdo.

### 6.4 Dashboard (`/app/dashboard`)

- Crumb "Dashboard" + título "Bem-vinda, {nome}" (display 32px) + subtítulo "Aqui está o que está acontecendo hoje"
- **3 stat cards** em grid: Usuários ativos, Endereços cadastrados, Eventos auditoria (24h). Cada card: label uppercase + número grande (26px 700) + delta com ícone (↑ verde, → cinza)
- **2-4 action cards** em grid (2 colunas): Gerenciar usuários, Meus endereços, etc. Cada card: ícone box 40×40 (bg `rgba(99,102,241,0.12)`, ícone `--primary-2`) + título + descrição + seta direita. Hover: borda indigo + `translateY(-1px)`
- Admin vê 4 action cards; user comum vê 2

Os valores dos stat cards são **derivados de dados reais já disponíveis nas APIs** (`GET /usuarios?size=1` para `totalElementos`, `GET /enderecos?size=1` para idem, `GET /auditoria?size=1&criadoEmInicio=now-24h` para idem). Esse trabalho é parte do escopo, mas o consumo desses dados não muda contratos.

### 6.5 Lista de usuários (`/app/usuarios` — admin)

- Cabeçalho: crumb "Administração" + título "Usuários" + subtítulo "Gerencie quem tem acesso à plataforma"
- **Toolbar:** input de busca (placeholder "Buscar por nome ou e-mail…") + filtros chip ("Papel: Todos", "Status: Todos") + CTA "+ Novo usuário"
- **Tabela:** colunas Nome (com avatar gradient hash), E-mail, Papel (badge), Status (dot colorido + label), Cadastrado, ações ("⋯")
- Header da tabela: bg `--bg-2`, label uppercase 10px
- Linhas: padding 12 16, border-bottom `--border-soft`, hover bg `rgba(255,255,255,0.02)`
- **Rodapé:** "Mostrando 1–N de M" + paginador compacto (‹ 1 2 3 ›). Página ativa em indigo.
- Avatar hash: gradient determinístico baseado em hash do nome (5 paletas predefinidas, sem chamada extra)
- Menu "⋯": popover Spartan com "Editar", "Alterar senha", "Excluir" (vermelho)

A paginação já existe no backend e continua funcionando. Para busca + filtros: **implementação client-side** sobre a página atualmente carregada (87 usuários, 214 endereços nos números atuais — totalmente viável em memória). Se o volume crescer no futuro, o plano de implementação documenta que migrar para query params do backend é uma extensão localizada. Em nenhuma hipótese ficam "em breve" ou inertes na UI final.

### 6.6 Lista de endereços (`/app/enderecos`)

Mesmo padrão da lista de usuários. Colunas: CEP, Logradouro+Número, Bairro, Cidade, Estado, ações. Toolbar com busca + CTA "+ Novo endereço".

**Empty state** (quando lista vazia): ícone box indigo 48px com ícone de pin de localização + "Nenhum endereço ainda" + "Cadastre o primeiro para começar" + botão "+ Adicionar". Centralizado vertical.

### 6.7 Form de endereço (dialog modal)

Dialog Spartan, max-width 480px, padding 24px.

- Header: título "Novo endereço" (ou "Editar endereço") + botão fechar ×
- Form: CEP (com busca ViaCEP — botão "Buscar" inline, autopopula campos), Logradouro, Número, Complemento, Bairro, Cidade, Estado
- Footer: "Cancelar" (ghost) + "Salvar" (primary)
- Backdrop: `rgba(0,0,0,0.6)` com blur sutil
- Sombra `--shadow-deep`

### 6.8 Minha conta (`/app/minha-conta`)

- Crumb + título "Minha Conta" + subtítulo "Atualize seus dados"
- Card único, max-width 560px
- Seção "Dados pessoais": Nome, E-mail + botão "Salvar"
- Seção "Segurança" (separada por divisor): "Alterar senha" — link que abre dialog com senha atual + nova + confirmar
- Avatar grande (64px gradient hash) no topo do card com iniciais do usuário

### 6.9 Auditoria (`/app/auditoria` — admin)

Lista padrão. Colunas: Ação (com ícone — login = pessoa, criação = +, exclusão = ×), Entidade + ID curto (mono), Sucesso (dot verde/vermelho), Data/hora (formato "02 jun 2026, 14:32"). Toolbar com filtros por ação, data início, data fim. Paginação igual às outras listas.

## 7. Componentes-chave

Todos vêm do Spartan/ng (gerados via `ng g @spartan-ng/cli:ui`). Lista mínima:

| Componente Spartan | Onde é usado |
|---|---|
| `hlm-button` | Todos os botões (4 variantes: primary, secondary, ghost, danger) |
| `hlm-input` | Todos os inputs de texto |
| `hlm-label` | Labels de campo |
| `hlm-badge` | Chips de papel, status, etc. |
| `hlm-table` | Listas de usuários, endereços, auditoria |
| `hlm-dialog` | Form de endereço, confirmações |
| `hlm-toast` (`hlm-sonner`) | Feedback de ações (substitui MatSnackBar) |
| `hlm-popover` | Menu "⋯" de ações em linhas |
| `hlm-spinner` | Carregando |
| `hlm-skeleton` | Loading states em listas |
| `hlm-pagination` | Rodapé de listas (substitui `mat-paginator`) |

**Sem componente Spartan direto — construído sobre CDK:**
- **Sidebar/drawer** (substitui `mat-sidenav`): wrapper custom usando `@angular/cdk/overlay` para o modo `over` no mobile + `aside` fixo no desktop, com classes Tailwind.
- **Ícones** (substitui `mat-icon`): SVGs inline copiados de [lucide.dev](https://lucide.dev/) (MIT) em componentes Angular pequenos por ícone usado. Sem adicionar nenhuma lib de ícones.
- **Card** (substitui `mat-card`): apenas `<div>` com classes Tailwind (`bg-bg-1 border border-border-soft rounded-lg p-4`). Não justifica componente próprio.

Estados sempre incluem: default, hover, focus (com ring indigo `--shadow-ring`), disabled, loading (quando aplicável), error.

## 8. Microinterações

- **Hover em botão/card/link:** transição 150ms — opacidade, bg ou border muda
- **Hover em action card:** `translateY(-1px)` + border-color → indigo
- **Foco em input:** ring 3px indigo (`--shadow-ring`)
- **Click em primary button:** scale 0.98 por 100ms
- **Dialog open/close:** fade + scale 0.95 → 1.0 em 200ms
- **Toast in/out:** slide-in from right + fade, dura 4s, auto-dismiss
- **Loading inicial de página:** skeleton boxes (`--bg-2`) com shimmer sutil em 1.5s loop

Sem libs extras — tudo CSS transitions/animations + classes utilitárias do Tailwind.

## 9. Responsividade

| Breakpoint | Comportamento |
|---|---|
| `< 768px` (mobile) | Sidebar vira drawer (CDK overlay), botão hamburguer no canto superior esquerdo do conteúdo. Login vira coluna única (aside fica como header curto no topo, só com logo + tagline em 1 linha). Tabelas têm scroll horizontal. Cards do dashboard empilham 1 coluna. |
| `768px – 1024px` (tablet) | Sidebar fixa 240px. Dashboard com 3 stat cards em linha + 2 action cards. Tabelas se ajustam, ocultando coluna "Cadastrado" se não couber. |
| `≥ 1024px` (desktop) | Layout completo conforme mockups. Max-width 1280px no conteúdo principal. |

## 10. Acessibilidade

- Todos os componentes Spartan vêm com semântica e ARIA corretos (são built on CDK)
- Contraste mínimo WCAG AA: `--text-1` sobre `--bg-0` = 14.5:1 ✓ ; `--text-2` sobre `--bg-1` = 6.2:1 ✓
- Focus visible em todo elemento interativo (ring indigo)
- Navegação por teclado funciona em sidebar, dialogs, popovers
- `prefers-reduced-motion`: motion tokens caem para `0ms` quando preferência ativa
- Labels associadas a inputs via `for`/`id`

## 11. Escopo

### Está no escopo
- Instalar Tailwind v4 + Spartan/ng + remover Angular Material 21
- Configurar tokens CSS (cores, raio, espaçamento, sombras, motion)
- Carregar Inter + JetBrains Mono via Google Fonts em `index.html`
- Logo SVG inline (mark + wordmark) + favicon
- Redesign de todas as 9 telas listadas (login, cadastro, shell, dashboard, minha-conta, usuarios-lista, enderecos-lista, endereco-form-dialog, auditoria)
- Componentes Spartan listados na seção 7
- Empty states e loading states (skeleton) padronizados
- Microinterações sutis conforme seção 8
- Responsividade conforme seção 9
- Manter funcionalidade idêntica — zero regressão funcional

### Não está no escopo
- Qualquer mudança no backend (Spring Boot, APIs, schema)
- Mudanças em rotas, guards, interceptors, services Angular (apenas o que for *consumo* novo, ex: stats do dashboard)
- Animações pesadas (Framer-motion, Lottie, GSAP)
- Light mode ou toggle de tema
- i18n (continua tudo em PT-BR)
- Novas features funcionais — busca e filtros nas listas são UI; backend pode ou não suportar e isso fica documentado
- Atualizar testes unitários do Angular Material removido (eles testam comportamento dos componentes Material; serão substituídos por testes mínimos dos novos componentes ou removidos se redundantes)
- Testes E2E novos (manter os existentes verdes, se houver)
- Self-hosting de fontes (Google Fonts CDN é suficiente)

## 12. Critérios de aceite

A entrega é considerada completa quando:

1. **Build limpo:** `npm run build` no `frontend/` passa sem warnings novos
2. **Sem Angular Material:** `package.json` não tem mais `@angular/material`; nenhum `import` de `@angular/material/*` no código
3. **Tailwind operacional:** classes Tailwind funcionam em qualquer componente; `tailwind.config` ou `@tailwindcss/postcss` configurado conforme Spartan v4
4. **Spartan instalado:** `ng g @spartan-ng/cli:ui` executado; componentes da seção 7 disponíveis em `src/app/shared/ui/` (ou equivalente)
5. **9 telas redesenhadas:** todas com a fundação visual desta spec, dark-only
6. **Logo presente:** mark SVG + wordmark em login (grande) e shell (pequeno); favicon trocado
7. **Funcionalidade preservada:** todos os fluxos atuais funcionam (login, cadastro, CRUD usuários, CRUD endereços, busca CEP, listar auditoria, logout) com a UI nova
8. **Responsivo:** abrir em viewport 375px (mobile) não tem overflow horizontal nem elementos quebrados
9. **Acessível:** navegação por Tab funciona em todas as telas; focus visível
10. **Docker continua subindo:** `docker compose up` ainda inicializa o frontend corretamente

## 13. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Spartan/ng tem bugs em Angular 21 (lib mais nova) | Validado via Context7 que oficialmente suporta. Plano de contingência: cair para `@spartan-ng/brain` direto + Tailwind sem `hlm-*`, fazendo wrapping próprio |
| Tailwind v4 conflita com Angular CLI build | Spartan documenta setup v4 + Angular. Plano: seguir doc oficial; se falhar, fixar Tailwind v4.0.x menor versão estável |
| Migrar form/dialog/table do Material para Spartan é demorado | Lista de telas é finita (9). Estimar em fases — primeiro fundação + login, depois shell + dashboard, depois listas, depois forms/dialogs |
| Mudar pacotes quebra Docker build | Validar `npm install` + `npm run build` em container antes de marcar pronto |
| Testes unitários quebram com remoção do Material | Atualmente os testes são poucos (`app.spec.ts` apenas). Se houver mais, remover/adaptar como parte do plano |

---

**Próximo passo:** plano de implementação detalhado (via writing-plans), dividido em fases ordenadas por dependência, com tasks, critérios de aceite por task, e estratégia de migração que mantém o app funcional entre fases.
