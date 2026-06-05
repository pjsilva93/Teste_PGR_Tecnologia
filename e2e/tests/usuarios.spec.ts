import { test, expect } from '../fixtures/e2e';
import { limparMassaE2E } from '../helpers/limpeza';
import { criarUsuario, listarUsuarios } from '../helpers/massa';

test.afterAll(async () => {
  await limparMassaE2E();
});

test('lista de usuarios pagina registros administrativos', async ({ paginaAdmin, apiAdmin }) => {
  // CT-023
  for (let i = 0; i < 21; i++) {
    await criarUsuario(apiAdmin, {
      nome: `E2E Usuario Paginado ${String(i).padStart(2, '0')}`,
    });
  }

  await paginaAdmin.goto('/app/usuarios');
  await expect(paginaAdmin.getByTestId('tabela-usuarios')).toBeVisible();
  await expect(paginaAdmin.getByTestId('tabela-usuarios').locator('tbody tr')).toHaveCount(10);
  await paginaAdmin.getByRole('button', { name: /next page|próxima página/i }).click();
  await expect(paginaAdmin.getByTestId('tabela-usuarios').locator('tbody tr').first()).toBeVisible();
});

test('admin remove usuario pela lista', async ({ paginaAdmin, apiAdmin }) => {
  // CT-024
  const usuario = await criarUsuario(apiAdmin, {
    nome: `AAA E2E Remover ${Date.now()}`,
  });

  await paginaAdmin.goto('/app/usuarios');
  await expect(paginaAdmin.getByTestId(`linha-usuario-${usuario.id}`)).toBeVisible();

  paginaAdmin.once('dialog', dialog => dialog.accept());
  await paginaAdmin.getByTestId(`botao-deletar-usuario-${usuario.id}`).click();

  await expect(paginaAdmin.getByText('Usuário removido!')).toBeVisible();
  await expect(paginaAdmin.getByTestId(`linha-usuario-${usuario.id}`)).toHaveCount(0);
});

test('API de usuarios ordena por nome email e criadoEm', async ({ apiAdmin }) => {
  // CT-025
  await criarUsuario(apiAdmin, { nome: 'Carlos E2E', email: `e2e-carlos-${Date.now()}@teste.local` });
  await criarUsuario(apiAdmin, { nome: 'Ana E2E', email: `e2e-ana-${Date.now()}@teste.local` });
  await criarUsuario(apiAdmin, { nome: 'Bruno E2E', email: `e2e-bruno-${Date.now()}@teste.local` });

  const porNome = await listarUsuarios(apiAdmin, 'page=0&size=100&sort=nome,asc');
  const nomes = porNome.conteudo
    .filter(usuario => usuario.email.startsWith('e2e-'))
    .map(usuario => usuario.nome);
  expect(nomes).toEqual([...nomes].sort((a, b) => a.localeCompare(b)));

  const porEmail = await listarUsuarios(apiAdmin, 'page=0&size=100&sort=email,asc');
  const emails = porEmail.conteudo
    .filter(usuario => usuario.email.startsWith('e2e-'))
    .map(usuario => usuario.email);
  expect(emails).toEqual([...emails].sort((a, b) => a.localeCompare(b)));

  const porCriacao = await listarUsuarios(apiAdmin, 'page=0&size=100&sort=criadoEm,desc');
  const criadosEm = porCriacao.conteudo
    .filter(usuario => usuario.email.startsWith('e2e-'))
    .map(usuario => Date.parse(usuario.criadoEm));
  expect(criadosEm).toEqual([...criadosEm].sort((a, b) => b - a));
});

test('lista de usuarios mostra feedback de carregamento', async ({ paginaAdmin }) => {
  // CT-027
  await paginaAdmin.route('**/usuarios?**', async route => {
    await new Promise(resolve => setTimeout(resolve, 600));
    await route.continue();
  });

  await paginaAdmin.goto('/app/usuarios');
  await expect(paginaAdmin.getByTestId('loader-usuarios')).toBeVisible();
  await expect(paginaAdmin.getByTestId('tabela-usuarios')).toBeVisible();
});
