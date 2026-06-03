# ADR-0001 — Stack e Arquitetura Base

**Data:** 2026-06-02
**Status:** Aceito

## Contexto

Teste técnico para a vaga de desenvolvedor na PGR Tecnologia. O sistema precisa ser um CRUD de usuários e endereços com autenticação JWT, integração com ViaCEP e auditoria de ações.

## Decisões

### Monolito modular por feature

Organização em pacotes `autenticacao`, `usuario`, `endereco`, `viacep`, `seguranca`, `auditoria`, `comum`. Estrutura interna plana (sem hexagonal). Simples de navegar e suficiente para o escopo.

### Package Java: `br.com.pgr.teste`

Convenção de domínio reverso com namespace da empresa.

### Domínio em Português do Brasil

Tabelas, colunas, entidades JPA, DTOs, services, controllers, endpoints REST e componentes Angular nomeados em PT-BR. Classes do Spring/JPA e bibliotecas mantêm nomes originais em inglês.

### UUID em todos os IDs

`id UUID PRIMARY KEY DEFAULT gen_random_uuid()`. Mitiga IDOR (Insecure Direct Object Reference) e elimina enumeração trivial de recursos.

### JWT Access (15min) + Refresh opaco rotativo (7d)

Access token curto em memória (Signal no Angular). Refresh token opaco com hash SHA-256 no banco, rotacionado a cada uso. Detecção de replay: reutilização de token revogado invalida toda a cadeia da sessão.

### Cookie httpOnly para refresh

`token_atualizacao` com flags `HttpOnly; Secure; SameSite=Strict; Path=/autenticacao`. Inacessível a JavaScript, protegido contra CSRF por SameSite=Strict.

## Consequências

- Domínio em PT-BR exige atenção redobrada ao mapear para bibliotecas EN
- UUID levemente mais lento que Long em queries, irrelevante no escopo do teste
- Refresh rotativo aumenta complexidade do fluxo de autenticação mas eleva a barra de segurança
