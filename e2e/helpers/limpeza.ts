import { autenticarAdminApi, contextoAutorizado } from './api';
import { limparUsuariosE2E } from './massa';

export async function limparMassaE2E(): Promise<void> {
  const sessao = await autenticarAdminApi();
  const api = await contextoAutorizado(sessao);
  try {
    await limparUsuariosE2E(api);
  } finally {
    await api.dispose();
  }
}
