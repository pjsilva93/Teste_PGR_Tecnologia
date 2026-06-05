import { test, expect } from '../fixtures/e2e';
import { limparMassaE2E } from '../helpers/limpeza';
import { criarUsuario } from '../helpers/massa';

test.afterAll(async () => {
  await limparMassaE2E();
});

test('dashboard de usuario exibe atalhos principais', async ({ paginaUsuario }) => {
  // CT-010
  await expect(paginaUsuario.getByTestId('titulo-dashboard')).toBeVisible();
  await expect(paginaUsuario.getByTestId('card-enderecos')).toBeVisible();
  await expect(paginaUsuario.getByTestId('card-minha-conta')).toBeVisible();
  await expect(paginaUsuario.getByTestId('card-usuarios')).toHaveCount(0);
});

test('dashboard admin exibe atalhos administrativos', async ({ paginaAdmin }) => {
  // CT-011
  await expect(paginaAdmin.getByTestId('titulo-dashboard')).toBeVisible();
  await expect(paginaAdmin.getByTestId('card-usuarios')).toBeVisible();
  await expect(paginaAdmin.getByTestId('card-auditoria')).toBeVisible();
});

test('sessao e restaurada por refresh no boot', async ({ paginaUsuario }) => {
  // CT-012
  await paginaUsuario.reload();
  await expect(paginaUsuario).toHaveURL(/\/app\/dashboard$/);
  await expect(paginaUsuario.getByTestId('titulo-dashboard')).toBeVisible();
});

test('minha conta carrega os dados do usuario atual', async ({ paginaUsuario, usuarioTeste }) => {
  // CT-013
  await paginaUsuario.getByTestId('menu-minha-conta').click();
  await expect(paginaUsuario).toHaveURL(/\/app\/minha-conta$/);
  await expect(paginaUsuario.getByTestId('campo-nome-minha-conta')).toHaveValue(usuarioTeste.nome);
  await expect(paginaUsuario.getByTestId('campo-email-minha-conta')).toHaveValue(usuarioTeste.email);
});

test('minha conta salva alteracao de nome com feedback visual', async ({ paginaUsuario, usuarioTeste, apiUsuario }) => {
  // CT-014
  const novoNome = `Nome Atualizado ${Date.now()}`;

  await paginaUsuario.goto('/app/minha-conta');
  await paginaUsuario.getByTestId('campo-nome-minha-conta').fill(novoNome);
  await paginaUsuario.getByTestId('botao-salvar-minha-conta').click();

  await expect(paginaUsuario.getByText('Dados atualizados com sucesso!')).toBeVisible();
  const resposta = await apiUsuario.get(`/usuarios/${usuarioTeste.id}`);
  expect(resposta.ok()).toBeTruthy();
  const usuario = await resposta.json() as { nome: string };
  expect(usuario.nome).toBe(novoNome);
});

test('minha conta exibe erro ao tentar usar email duplicado', async ({ paginaUsuario, apiAdmin }) => {
  // CT-015
  const outroUsuario = await criarUsuario(apiAdmin);

  await paginaUsuario.goto('/app/minha-conta');
  await paginaUsuario.getByTestId('campo-email-minha-conta').fill(outroUsuario.email);
  await paginaUsuario.getByTestId('botao-salvar-minha-conta').click();

  await expect(paginaUsuario.getByText(/Email já em uso|Email já cadastrado|Conflito/i)).toBeVisible();
});
