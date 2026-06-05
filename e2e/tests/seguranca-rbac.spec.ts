import { test, expect } from '../fixtures/e2e';
import { API_URL } from '../helpers/api';

test('usuario comum nao acessa tela de usuarios', async ({ paginaUsuario }) => {
  // CT-026
  await paginaUsuario.goto('/app/usuarios');
  await expect(paginaUsuario).toHaveURL(/\/app\/dashboard$/);
  await expect(paginaUsuario.getByTestId('card-usuarios')).toHaveCount(0);
});

test('logout revoga refresh e impede renovacao da sessao', async ({ paginaUsuario }) => {
  // CT-031
  await paginaUsuario.getByTestId('botao-menu-usuario').click();
  await paginaUsuario.getByTestId('botao-sair').click();

  await expect(paginaUsuario).toHaveURL(/\/login$/);
  const resposta = await paginaUsuario.request.post(`${API_URL}/autenticacao/atualizar`);
  expect(resposta.status()).toBe(401);
});
