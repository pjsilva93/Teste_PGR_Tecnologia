import { APIRequestContext, request } from '@playwright/test';

export const API_URL = process.env.E2E_API_URL ?? 'http://localhost:8080';
export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? 'admin@pgr.com.br';
export const ADMIN_SENHA =
  process.env.E2E_ADMIN_SENHA ?? process.env.E2E_ADMIN_PASSWORD ?? 'Admin@2024!';

export interface SessaoApi {
  accessToken: string;
  tokenType: string;
  expiraEm: number;
  storageState: Awaited<ReturnType<APIRequestContext['storageState']>>;
}

export function ipTeste(): string {
  const agora = Date.now();
  return `10.${agora % 200}.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 1}`;
}

export async function autenticarApi(
  email: string,
  senha: string,
  ip = ipTeste(),
): Promise<SessaoApi> {
  const contexto = await request.newContext({
    baseURL: API_URL,
    extraHTTPHeaders: { 'X-Forwarded-For': ip },
  });

  const resposta = await contexto.post('/autenticacao/login', {
    data: { email, senha },
  });

  if (!resposta.ok()) {
    const corpo = await resposta.text();
    await contexto.dispose();
    throw new Error(`Falha ao autenticar ${email}: ${resposta.status()} ${corpo}`);
  }

  const corpo = await resposta.json() as Omit<SessaoApi, 'storageState'>;
  const storageState = await contexto.storageState();
  await contexto.dispose();

  return { ...corpo, storageState };
}

export async function autenticarAdminApi(): Promise<SessaoApi> {
  const senhas = senhasAdminCandidatas();
  let erro: unknown;

  for (const senha of senhas) {
    try {
      return await autenticarApi(ADMIN_EMAIL, senha);
    } catch (e) {
      erro = e;
    }
  }

  throw erro;
}

export function senhasAdminCandidatas(): string[] {
  return Array.from(new Set([ADMIN_SENHA, 'Admin@123']));
}

export async function obterSenhaAdminValida(): Promise<string> {
  let erro: unknown;
  for (const senha of senhasAdminCandidatas()) {
    try {
      await autenticarApi(ADMIN_EMAIL, senha);
      return senha;
    } catch (e) {
      erro = e;
    }
  }
  throw erro;
}

export async function contextoAutorizado(sessao: Pick<SessaoApi, 'accessToken'>): Promise<APIRequestContext> {
  return request.newContext({
    baseURL: API_URL,
    extraHTTPHeaders: {
      Authorization: `Bearer ${sessao.accessToken}`,
      'X-Forwarded-For': ipTeste(),
    },
  });
}

export async function esperarApi(): Promise<void> {
  const contexto = await request.newContext({ baseURL: API_URL });
  try {
    for (let tentativa = 0; tentativa < 60; tentativa++) {
      const resposta = await contexto.get('/actuator/health');
      if (resposta.ok()) return;
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    throw new Error('Backend indisponivel em /actuator/health');
  } finally {
    await contexto.dispose();
  }
}

export async function esperarOk(resposta: { ok(): boolean; status(): number; text(): Promise<string> }): Promise<void> {
  if (resposta.ok()) return;
  throw new Error(`Resposta inesperada ${resposta.status()}: ${await resposta.text()}`);
}
