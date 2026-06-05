import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { autenticarAdminApi, esperarApi } from './helpers/api';

const DIRETORIO_E2E = dirname(fileURLToPath(import.meta.url));
const ARQUIVO_STORAGE_ADMIN = resolve(DIRETORIO_E2E, '.storage', 'admin.json');

export default async function globalSetup() {
  await esperarApi();
  await mkdir(dirname(ARQUIVO_STORAGE_ADMIN), { recursive: true });

  const sessao = await autenticarAdminApi();
  await writeFile(ARQUIVO_STORAGE_ADMIN, JSON.stringify(sessao.storageState, null, 2), 'utf-8');
}
