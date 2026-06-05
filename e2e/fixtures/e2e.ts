import { APIRequestContext, Page, test as base, expect } from '@playwright/test';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { autenticarAdminApi, autenticarApi, contextoAutorizado, SessaoApi } from '../helpers/api';
import { criarUsuario, deletarUsuario, UsuarioTeste } from '../helpers/massa';

const DIRETORIO_E2E = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const STORAGE_ADMIN = resolve(DIRETORIO_E2E, '.storage', 'admin.json');

interface FixturesE2E {
  sessaoAdmin: SessaoApi;
  apiAdmin: APIRequestContext;
  usuarioTeste: UsuarioTeste;
  apiUsuario: APIRequestContext;
  paginaAdmin: Page;
  paginaUsuario: Page;
}

export const test = base.extend<FixturesE2E>({
  sessaoAdmin: async ({}, use) => {
    const sessao = await autenticarAdminApi();
    await use(sessao);
  },

  apiAdmin: async ({ sessaoAdmin }, use) => {
    const api = await contextoAutorizado(sessaoAdmin);
    await use(api);
    await api.dispose();
  },

  usuarioTeste: async ({ apiAdmin }, use) => {
    const usuario = await criarUsuario(apiAdmin);
    await use(usuario);
    await deletarUsuario(apiAdmin, usuario.id);
  },

  apiUsuario: async ({ usuarioTeste }, use) => {
    const sessao = await autenticarApi(usuarioTeste.email, usuarioTeste.senha);
    const api = await contextoAutorizado(sessao);
    await use(api);
    await api.dispose();
  },

  paginaAdmin: async ({ browser }, use) => {
    const contexto = await browser.newContext({ storageState: STORAGE_ADMIN });
    const page = await contexto.newPage();
    await page.goto('/app/dashboard');
    await expect(page.getByTestId('titulo-dashboard')).toBeVisible();
    await use(page);
    await contexto.storageState({ path: STORAGE_ADMIN });
    await contexto.close();
  },

  paginaUsuario: async ({ browser, usuarioTeste }, use) => {
    const sessao = await autenticarApi(usuarioTeste.email, usuarioTeste.senha);
    const contexto = await browser.newContext({ storageState: sessao.storageState });
    const page = await contexto.newPage();
    await page.goto('/app/dashboard');
    await expect(page.getByTestId('titulo-dashboard')).toBeVisible();
    await use(page);
    await contexto.close();
  },
});

export { expect };
