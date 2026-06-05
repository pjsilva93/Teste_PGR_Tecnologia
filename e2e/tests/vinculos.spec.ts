import { test, expect } from '../fixtures/e2e';
import { criarEndereco } from '../helpers/massa';

test('admin cria vinculo entre usuario e endereco via autocomplete', async ({ paginaAdmin, apiAdmin, usuarioTeste }) => {
  // CT-032 (novo): fluxo principal de vinculo N:N
  const endereco = await criarEndereco(apiAdmin, { numero: '777' });

  await paginaAdmin.goto('/app/vinculos');
  await paginaAdmin.getByTestId('botao-novo-vinculo').click();

  await paginaAdmin.getByTestId('campo-usuario-vinculo').fill(usuarioTeste.email.slice(0, 6));
  await paginaAdmin.getByRole('option').filter({ hasText: usuarioTeste.email }).first().click();

  await paginaAdmin.getByTestId('campo-endereco-vinculo').fill(endereco.cep.slice(0, 5));
  await paginaAdmin.getByRole('option').filter({ hasText: endereco.cep }).first().click();

  await paginaAdmin.getByTestId('botao-salvar-vinculo').click();
  await expect(paginaAdmin.getByText('Vínculo criado!')).toBeVisible();
  await expect(paginaAdmin.getByTestId('tabela-vinculos')).toContainText(usuarioTeste.nome);
});

test('menu vinculos so aparece para admin', async ({ paginaAdmin, paginaUsuario }) => {
  // CT-033 (novo)
  await expect(paginaAdmin.getByTestId('menu-vinculos')).toBeVisible();
  await expect(paginaUsuario.getByTestId('menu-vinculos')).toHaveCount(0);
});
