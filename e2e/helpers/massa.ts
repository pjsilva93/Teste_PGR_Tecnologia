import { APIRequestContext } from '@playwright/test';
import { esperarOk } from './api';

export const PREFIXO_E2E = 'e2e-';
export const SENHA_PADRAO = 'Teste@2024!';

export type Papel = 'ADMIN' | 'USER';

export interface Pagina<T> {
  conteudo: T[];
  pagina: number;
  tamanho: number;
  totalElementos: number;
  totalPaginas: number;
}

export interface UsuarioTeste {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
  senha: string;
}

export interface EnderecoTeste {
  id: string;
  usuarioId: string;
  cep: string;
  logradouro: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade: string;
  estado: string;
  criadoEm: string;
  atualizadoEm: string;
}

export function sufixoUnico(): string {
  return `${Date.now()}-${Math.floor(Math.random() * 100_000)}`;
}

export function emailUnico(prefixo = PREFIXO_E2E): string {
  return `${prefixo}${sufixoUnico()}@teste.local`;
}

export async function criarUsuario(
  api: APIRequestContext,
  dados: Partial<Pick<UsuarioTeste, 'nome' | 'email' | 'papel' | 'senha'>> = {},
): Promise<UsuarioTeste> {
  const senha = dados.senha ?? SENHA_PADRAO;
  const resposta = await api.post('/usuarios', {
    data: {
      nome: dados.nome ?? `Usuario ${sufixoUnico()}`,
      email: dados.email ?? emailUnico(),
      senha,
      papel: dados.papel ?? 'USER',
    },
  });
  await esperarOk(resposta);
  const usuario = await resposta.json() as Omit<UsuarioTeste, 'senha'>;
  return { ...usuario, senha };
}

export async function deletarUsuario(api: APIRequestContext, id: string): Promise<void> {
  const resposta = await api.delete(`/usuarios/${id}`);
  if (resposta.status() !== 204 && resposta.status() !== 404) {
    await esperarOk(resposta);
  }
}

export async function listarUsuarios(
  api: APIRequestContext,
  parametros = 'page=0&size=100&sort=criadoEm,desc',
): Promise<Pagina<Omit<UsuarioTeste, 'senha'>>> {
  const resposta = await api.get(`/usuarios?${parametros}`);
  await esperarOk(resposta);
  return await resposta.json() as Pagina<Omit<UsuarioTeste, 'senha'>>;
}

export async function limparUsuariosE2E(api: APIRequestContext): Promise<void> {
  const pagina = await listarUsuarios(api, 'page=0&size=200&sort=criadoEm,desc');
  for (const usuario of pagina.conteudo) {
    if (usuario.email.startsWith(PREFIXO_E2E)) {
      await deletarUsuario(api, usuario.id);
    }
  }
}

export async function criarEndereco(
  api: APIRequestContext,
  dados: Partial<EnderecoTeste> = {},
): Promise<EnderecoTeste> {
  const resposta = await api.post('/enderecos', {
    data: {
      cep: dados.cep ?? '01310100',
      logradouro: dados.logradouro,
      numero: dados.numero ?? String(Math.floor(Math.random() * 9000) + 100),
      complemento: dados.complemento,
      bairro: dados.bairro,
      cidade: dados.cidade,
      estado: dados.estado,
    },
  });
  await esperarOk(resposta);
  return await resposta.json() as EnderecoTeste;
}

export async function listarEnderecos(
  api: APIRequestContext,
  parametros = 'page=0&size=100&sort=criadoEm,desc',
): Promise<Pagina<EnderecoTeste>> {
  const resposta = await api.get(`/enderecos?${parametros}`);
  await esperarOk(resposta);
  return await resposta.json() as Pagina<EnderecoTeste>;
}

export async function deletarEndereco(api: APIRequestContext, id: string): Promise<void> {
  const resposta = await api.delete(`/enderecos/${id}`);
  if (resposta.status() !== 204 && resposta.status() !== 404) {
    await esperarOk(resposta);
  }
}

export async function limparEnderecos(api: APIRequestContext): Promise<void> {
  const pagina = await listarEnderecos(api);
  for (const endereco of pagina.conteudo) {
    await deletarEndereco(api, endereco.id);
  }
}
