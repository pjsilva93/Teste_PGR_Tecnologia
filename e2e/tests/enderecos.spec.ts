import { test, expect } from '../fixtures/e2e';
import { criarEndereco, listarEnderecos } from '../helpers/massa';

test.describe.configure({ retries: 1 });

test('CEP real preenche campos e permite salvar endereco', async ({ paginaAdmin }) => {
  // CT-017
  await paginaAdmin.goto('/app/enderecos');
  // Pode haver endereços de outros testes; abrir o dialog pelo botão da toolbar.
  await paginaAdmin.getByTestId('botao-novo-endereco').click();
  await paginaAdmin.getByTestId('campo-cep').fill('01310100');

  await expect(paginaAdmin.getByTestId('campo-logradouro')).toHaveValue(/Paulista/i);
  await expect(paginaAdmin.getByTestId('campo-cidade')).toHaveValue('São Paulo');
  await expect(paginaAdmin.getByTestId('campo-estado')).toHaveValue('SP');

  await paginaAdmin.getByTestId('campo-numero').fill('1000');
  await paginaAdmin.getByTestId('botao-salvar-endereco').click();

  await expect(paginaAdmin.getByText('Endereço salvo!')).toBeVisible();
  await expect(paginaAdmin.getByTestId('tabela-enderecos')).toContainText('Paulista');
});

test('CEP inexistente mostra feedback de erro', async ({ paginaAdmin }) => {
  // CT-018
  await paginaAdmin.goto('/app/enderecos');
  await paginaAdmin.getByTestId('botao-novo-endereco').click();
  await paginaAdmin.getByTestId('campo-cep').fill('00000000');

  await expect(paginaAdmin.getByText(/CEP não encontrado|Erro ao consultar/i)).toBeVisible();
});

test('CEP com formato invalido bloqueia chamada e salvamento', async ({ paginaAdmin }) => {
  // CT-019
  await paginaAdmin.goto('/app/enderecos');
  await paginaAdmin.getByTestId('botao-novo-endereco').click();
  await paginaAdmin.getByTestId('campo-cep').fill('123');
  await paginaAdmin.getByTestId('campo-cep').blur();

  await expect(paginaAdmin.getByText('CEP deve ter 8 dígitos')).toBeVisible();
  await expect(paginaAdmin.getByTestId('botao-salvar-endereco')).toBeDisabled();
});

test('edita e remove endereco existente', async ({ paginaAdmin, apiAdmin }) => {
  // CT-020
  const endereco = await criarEndereco(apiAdmin, { numero: '321' });
  const novoLogradouro = `Rua Atualizada ${Date.now()}`;

  await paginaAdmin.goto('/app/enderecos');
  await expect(paginaAdmin.getByTestId(`linha-endereco-${endereco.id}`)).toBeVisible();

  await paginaAdmin.getByTestId(`botao-editar-endereco-${endereco.id}`).click();
  await paginaAdmin.getByTestId('campo-logradouro').fill(novoLogradouro);
  await paginaAdmin.getByTestId('botao-salvar-endereco').click();
  await expect(paginaAdmin.getByText('Endereço salvo!')).toBeVisible();
  await expect(paginaAdmin.getByTestId('tabela-enderecos')).toContainText(novoLogradouro);

  paginaAdmin.once('dialog', dialog => dialog.accept());
  await paginaAdmin.getByTestId(`botao-deletar-endereco-${endereco.id}`).click();
  await expect(paginaAdmin.getByText('Endereço removido!')).toBeVisible();
  await expect(paginaAdmin.getByTestId(`linha-endereco-${endereco.id}`)).toHaveCount(0);
});

test('API de enderecos ordena por cidade', async ({ apiAdmin }) => {
  // CT-022
  await criarEndereco(apiAdmin, { cidade: 'Rio de Janeiro', estado: 'RJ', numero: '1' });
  await criarEndereco(apiAdmin, { cidade: 'Belo Horizonte', estado: 'MG', numero: '2' });
  await criarEndereco(apiAdmin, { cidade: 'São Paulo', estado: 'SP', numero: '3' });

  const pagina = await listarEnderecos(apiAdmin, 'page=0&size=10&sort=cidade,asc');
  const cidades = pagina.conteudo.slice(0, 3).map(endereco => endereco.cidade);

  expect(cidades).toEqual(['Belo Horizonte', 'Rio de Janeiro', 'São Paulo']);
});

test('usuario comum nao tem botao para cadastrar endereco', async ({ paginaUsuario }) => {
  // CT-016 (substituicao): no novo modelo so admin gerencia o catalogo
  await paginaUsuario.goto('/app/enderecos');
  await expect(paginaUsuario.getByTestId('botao-novo-endereco')).toHaveCount(0);
});
