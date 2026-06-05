import { test, expect } from '../fixtures/e2e';
import { criarEndereco, listarEnderecos } from '../helpers/massa';

test.describe.configure({ retries: 1 });

test('lista de enderecos mostra estado vazio', async ({ paginaUsuario }) => {
  // CT-016
  await paginaUsuario.goto('/app/enderecos');
  await expect(paginaUsuario.getByTestId('estado-vazio-enderecos')).toBeVisible();
  await expect(paginaUsuario.getByText('Nenhum endereço cadastrado')).toBeVisible();
});

test('CEP real preenche campos e permite salvar endereco', async ({ paginaUsuario }) => {
  // CT-017
  await paginaUsuario.goto('/app/enderecos');
  await paginaUsuario.getByTestId('botao-primeiro-endereco').click();
  await paginaUsuario.getByTestId('campo-cep').fill('01310100');

  await expect(paginaUsuario.getByTestId('campo-logradouro')).toHaveValue(/Paulista/i);
  await expect(paginaUsuario.getByTestId('campo-cidade')).toHaveValue('São Paulo');
  await expect(paginaUsuario.getByTestId('campo-estado')).toHaveValue('SP');

  await paginaUsuario.getByTestId('campo-numero').fill('1000');
  await paginaUsuario.getByTestId('botao-salvar-endereco').click();

  await expect(paginaUsuario.getByText('Endereço salvo!')).toBeVisible();
  await expect(paginaUsuario.getByTestId('tabela-enderecos')).toContainText('Paulista');
});

test('CEP inexistente mostra feedback de erro', async ({ paginaUsuario }) => {
  // CT-018
  await paginaUsuario.goto('/app/enderecos');
  await paginaUsuario.getByTestId('botao-primeiro-endereco').click();
  await paginaUsuario.getByTestId('campo-cep').fill('00000000');

  await expect(paginaUsuario.getByText(/CEP não encontrado|Erro ao consultar/i)).toBeVisible();
});

test('CEP com formato invalido bloqueia chamada e salvamento', async ({ paginaUsuario }) => {
  // CT-019
  await paginaUsuario.goto('/app/enderecos');
  await paginaUsuario.getByTestId('botao-primeiro-endereco').click();
  await paginaUsuario.getByTestId('campo-cep').fill('123');
  await paginaUsuario.getByTestId('campo-cep').blur();

  await expect(paginaUsuario.getByText('CEP deve ter 8 dígitos')).toBeVisible();
  await expect(paginaUsuario.getByTestId('botao-salvar-endereco')).toBeDisabled();
});

test('edita e remove endereco existente', async ({ paginaUsuario, apiUsuario }) => {
  // CT-020
  const endereco = await criarEndereco(apiUsuario, { numero: '321' });
  const novoLogradouro = `Rua Atualizada ${Date.now()}`;

  await paginaUsuario.goto('/app/enderecos');
  await expect(paginaUsuario.getByTestId(`linha-endereco-${endereco.id}`)).toBeVisible();

  await paginaUsuario.getByTestId(`botao-editar-endereco-${endereco.id}`).click();
  await paginaUsuario.getByTestId('campo-logradouro').fill(novoLogradouro);
  await paginaUsuario.getByTestId('botao-salvar-endereco').click();
  await expect(paginaUsuario.getByText('Endereço salvo!')).toBeVisible();
  await expect(paginaUsuario.getByTestId('tabela-enderecos')).toContainText(novoLogradouro);

  paginaUsuario.once('dialog', dialog => dialog.accept());
  await paginaUsuario.getByTestId(`botao-deletar-endereco-${endereco.id}`).click();
  await expect(paginaUsuario.getByText('Endereço removido!')).toBeVisible();
  await expect(paginaUsuario.getByTestId(`linha-endereco-${endereco.id}`)).toHaveCount(0);
});

test('paginacao de enderecos exibe segunda pagina', async ({ paginaUsuario, apiUsuario }) => {
  // CT-021
  for (let i = 0; i < 11; i++) {
    await criarEndereco(apiUsuario, { numero: String(100 + i), complemento: `Pagina ${i}` });
  }

  await paginaUsuario.goto('/app/enderecos');
  await expect(paginaUsuario.getByTestId('tabela-enderecos').locator('tbody tr')).toHaveCount(10);
  await paginaUsuario.getByRole('button', { name: /next page|próxima página/i }).click();
  await expect(paginaUsuario.getByTestId('tabela-enderecos').locator('tbody tr')).toHaveCount(1);
});

test('API de enderecos ordena por cidade', async ({ apiUsuario }) => {
  // CT-022
  await criarEndereco(apiUsuario, { cidade: 'Rio de Janeiro', estado: 'RJ', numero: '1' });
  await criarEndereco(apiUsuario, { cidade: 'Belo Horizonte', estado: 'MG', numero: '2' });
  await criarEndereco(apiUsuario, { cidade: 'São Paulo', estado: 'SP', numero: '3' });

  const pagina = await listarEnderecos(apiUsuario, 'page=0&size=10&sort=cidade,asc');
  const cidades = pagina.conteudo.slice(0, 3).map(endereco => endereco.cidade);

  expect(cidades).toEqual(['Belo Horizonte', 'Rio de Janeiro', 'São Paulo']);
});
