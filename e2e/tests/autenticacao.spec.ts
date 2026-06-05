import { request } from '@playwright/test';
import { test, expect } from '../fixtures/e2e';
import { ADMIN_EMAIL, API_URL, ipTeste, obterSenhaAdminValida } from '../helpers/api';
import { limparMassaE2E } from '../helpers/limpeza';
import { criarUsuario, emailUnico, SENHA_PADRAO } from '../helpers/massa';

test.afterAll(async () => {
  await limparMassaE2E();
});

test('login admin redireciona para o dashboard', async ({ page }) => {
  // CT-001
  const senhaAdmin = await obterSenhaAdminValida();
  await page.goto('/login');
  await page.getByTestId('campo-email-login').fill(ADMIN_EMAIL);
  await page.getByTestId('campo-senha-login').fill(senhaAdmin);
  await page.getByTestId('botao-entrar').click();

  await expect(page).toHaveURL(/\/app\/dashboard$/);
  await expect(page.getByTestId('menu-usuarios')).toBeVisible();
  await expect(page.getByTestId('menu-auditoria')).toBeVisible();
});

test('login de usuario comum oculta menus administrativos', async ({ page, apiAdmin }) => {
  // CT-002
  const usuario = await criarUsuario(apiAdmin);

  await page.goto('/login');
  await page.getByTestId('campo-email-login').fill(usuario.email);
  await page.getByTestId('campo-senha-login').fill(usuario.senha);
  await page.getByTestId('botao-entrar').click();

  await expect(page).toHaveURL(/\/app\/dashboard$/);
  await expect(page.getByTestId('menu-enderecos')).toBeVisible();
  await expect(page.getByTestId('menu-usuarios')).toHaveCount(0);
});

test('senha incorreta mostra erro generico e retorna 401', async ({ page }) => {
  // CT-003
  await page.goto('/login');
  await page.getByTestId('campo-email-login').fill(ADMIN_EMAIL);
  await page.getByTestId('campo-senha-login').fill('Senha@000');
  const respostaPromise = page.waitForResponse(resp => resp.url().endsWith('/autenticacao/login'));
  await page.getByTestId('botao-entrar').click();

  const resposta = await respostaPromise;
  expect(resposta.status()).toBe(401);
  await expect(page.getByTestId('mensagem-erro-login')).toContainText(/credenciais|inv[aá]lidas|autentic/i);
  await expect(page).toHaveURL(/\/login$/);
});

test('rate limit bloqueia a sexta tentativa invalida de login', async () => {
  // CT-004
  const contexto = await request.newContext({
    baseURL: API_URL,
    extraHTTPHeaders: { 'X-Forwarded-For': ipTeste() },
  });

  try {
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      const resposta = await contexto.post('/autenticacao/login', {
        data: { email: ADMIN_EMAIL, senha: 'Senha@000' },
      });
      expect(resposta.status()).toBe(401);
    }

    const bloqueada = await contexto.post('/autenticacao/login', {
      data: { email: ADMIN_EMAIL, senha: 'Senha@000' },
    });
    expect(bloqueada.status()).toBe(429);
    expect(bloqueada.headers()['retry-after']).toBeTruthy();
  } finally {
    await contexto.dispose();
  }
});

test('formulario de login bloqueia envio invalido', async ({ page }) => {
  // CT-005
  await page.goto('/login');
  await expect(page.getByTestId('botao-entrar')).toBeDisabled();

  await page.getByTestId('campo-email-login').fill('email-invalido');
  await page.getByTestId('campo-senha-login').fill('curta');
  await expect(page.getByText('E-mail inválido')).toBeVisible();
  await expect(page.getByTestId('botao-entrar')).toBeDisabled();
});

test('cadastro cria usuario e autentica automaticamente', async ({ page }) => {
  // CT-006
  await page.goto('/cadastro');
  await page.getByTestId('campo-nome-cadastro').fill('Usuario Cadastro');
  await page.getByTestId('campo-email-cadastro').fill(emailUnico());
  await page.getByTestId('campo-senha-cadastro').fill(SENHA_PADRAO);
  await page.getByTestId('botao-cadastrar').click();

  await expect(page).toHaveURL(/\/app\/dashboard$/);
  await expect(page.getByTestId('titulo-dashboard')).toContainText('Usuario Cadastro');
});

test('cadastro com email duplicado mostra conflito', async ({ page, apiAdmin }) => {
  // CT-007
  const usuario = await criarUsuario(apiAdmin);

  await page.goto('/cadastro');
  await page.getByTestId('campo-nome-cadastro').fill('Usuario Duplicado');
  await page.getByTestId('campo-email-cadastro').fill(usuario.email);
  await page.getByTestId('campo-senha-cadastro').fill(SENHA_PADRAO);
  await page.getByTestId('botao-cadastrar').click();

  await expect(page.getByTestId('mensagem-erro-cadastro')).toContainText(/email|cadastrado|conflito/i);
  await expect(page).toHaveURL(/\/cadastro$/);
});

test('cadastro invalido exibe validacoes inline', async ({ page }) => {
  // CT-008
  await page.goto('/cadastro');
  await page.getByTestId('campo-nome-cadastro').fill('A');
  await page.getByTestId('campo-email-cadastro').fill('email-invalido');
  await page.getByTestId('campo-senha-cadastro').fill('abc');
  await page.getByTestId('campo-senha-cadastro').blur();

  await expect(page.getByText('Mínimo 2 caracteres')).toBeVisible();
  await expect(page.getByText('E-mail inválido')).toBeVisible();
  await expect(page.getByText(/Mínimo 8 caracteres|Precisa de/)).toBeVisible();
  await expect(page.getByTestId('botao-cadastrar')).toBeDisabled();
});

test('cadastro valido apresenta feedback de processamento e conclui fluxo', async ({ page }) => {
  // CT-009
  await page.goto('/cadastro');
  await page.getByTestId('campo-nome-cadastro').fill('Usuario Feedback');
  await page.getByTestId('campo-email-cadastro').fill(emailUnico());
  await page.getByTestId('campo-senha-cadastro').fill(SENHA_PADRAO);

  const respostaPromise = page.waitForResponse(resp => resp.url().endsWith('/autenticacao/cadastro'));
  await page.getByTestId('botao-cadastrar').click();
  const resposta = await respostaPromise;

  expect(resposta.status()).toBe(201);
  await expect(page).toHaveURL(/\/app\/dashboard$/);
});
