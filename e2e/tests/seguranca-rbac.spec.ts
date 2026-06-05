import { request } from '@playwright/test';
import { test, expect } from '../fixtures/e2e';
import { API_URL } from '../helpers/api';

test('usuario comum nao acessa tela de usuarios', async ({ paginaUsuario }) => {
  // CT-026
  await paginaUsuario.goto('/app/usuarios');
  await expect(paginaUsuario).toHaveURL(/\/app\/dashboard$/);
  await expect(paginaUsuario.getByTestId('card-usuarios')).toHaveCount(0);
});

test('usuario comum nao acessa tela de auditoria', async ({ paginaUsuario }) => {
  // CT-029
  await paginaUsuario.goto('/app/auditoria');
  await expect(paginaUsuario).toHaveURL(/\/app\/dashboard$/);
  await expect(paginaUsuario.getByTestId('card-auditoria')).toHaveCount(0);
});

test('API de auditoria sem token retorna erro de autenticacao', async () => {
  // CT-030
  const contexto = await request.newContext({ baseURL: API_URL });
  try {
    const resposta = await contexto.get('/auditoria');
    expect([401, 403]).toContain(resposta.status());
    const corpo = await resposta.json() as { status?: number; mensagem?: string };
    expect(corpo.status).toBe(resposta.status());
    expect(corpo.mensagem).toBeTruthy();
  } finally {
    await contexto.dispose();
  }
});

test('logout revoga refresh e impede renovacao da sessao', async ({ paginaUsuario }) => {
  // CT-031
  await paginaUsuario.getByTestId('botao-menu-usuario').click();
  await paginaUsuario.getByTestId('botao-sair').click();

  await expect(paginaUsuario).toHaveURL(/\/login$/);
  const resposta = await paginaUsuario.request.post(`${API_URL}/autenticacao/atualizar`);
  expect(resposta.status()).toBe(401);
});
