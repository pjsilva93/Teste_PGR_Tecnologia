# Frontend

Frontend da aplicação PGR Tecnologia, construído com [Angular 21](https://angular.dev) + [Tailwind CSS v4](https://tailwindcss.com) + [Spartan/ng](https://www.spartan.dev).

## Stack de Tecnologia

### Framework & Styling
- **Angular 21**: Framework principal para construção da aplicação
- **Tailwind CSS v4**: Utilitários de CSS para estilização responsiva
- **Spartan/ng**: Componentes headless acessíveis (`@spartan-ng/brain` + componentes helm em `src/app/shared/spartan/`)

### Tipografia
- **Inter**: Fonte sans-serif padrão (Google Fonts CDN)
- **JetBrains Mono**: Fonte monospace para código (Google Fonts CDN)
- Links de fontes configurados em `src/index.html`

### Design
- **Tema Dark-only**: Aplicação utiliza exclusivamente tema escuro
- **Tokens CSS**: Definidos em `src/styles.css`

### Ícones
- **SVG inline**: Ícones em estilo Lucide (MIT) localizados em `src/app/shared/icons/`

### Componentes Compartilhados
Componentes UI reutilizáveis localizados em `src/app/shared/ui/`:
- `avatar`: Avatar com suporte a imagens e iniciais
- `logo`: Logo da aplicação
- `page-header`: Cabeçalho de página com título e descrição
- `empty-state`: Estado vazio para listas e conteúdo
- `search-toolbar`: Barra de busca reutilizável
- `pagination`: Componente de paginação
- `stat-card`: Card para exibição de estatísticas
- `action-card`: Card com ações configuráveis

## Desenvolvimento

### Servidor de desenvolvimento

Para iniciar um servidor local de desenvolvimento, execute:

```bash
npm start
```

Abra o navegador e navegue até `http://localhost:4200/`. A aplicação recarregará automaticamente quando você modificar arquivos.

### Geração de componentes

Use o Angular CLI para gerar novos componentes:

```bash
ng generate component nome-do-componente
```

Para uma lista completa de schematics disponíveis (components, directives, pipes), execute:

```bash
ng generate --help
```

## Build

Para fazer build da aplicação, execute:

```bash
npm run build
```

Os artefatos de build serão armazenados no diretório `dist/`. O build de produção otimiza a aplicação para performance e velocidade.

## Testes

### Testes unitários

Execute testes unitários com [Vitest](https://vitest.dev/):

```bash
npm test
```

### Testes end-to-end

Para testes de ponta a ponta (e2e), configure o executor de sua escolha (Cypress, Playwright, etc).

## Estrutura do Projeto

```
src/
├── app/
│   ├── shared/
│   │   ├── spartan/        # Componentes Spartan/ng (brain + helm)
│   │   ├── icons/          # SVG inline (estilo Lucide)
│   │   ├── ui/             # Componentes compartilhados
│   │   └── ...
│   ├── pages/              # Página raiz e componentes de página
│   └── ...
├── styles.css              # Tokens CSS e configuração Tailwind
└── index.html              # Links de Google Fonts
```

## Recursos Adicionais

- [Documentação Angular](https://angular.dev)
- [Documentação Tailwind CSS](https://tailwindcss.com/docs)
- [Documentação Spartan/ng](https://www.spartan.dev)
- [Lucide Icons](https://lucide.dev)
