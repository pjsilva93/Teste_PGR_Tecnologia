export interface VinculoResposta {
  usuarioId: string;
  usuarioNome: string;
  usuarioEmail: string;
  enderecoId: string;
  enderecoResumo: string;
  criadoEm: string;
}

export interface CriarVinculoRequest {
  usuarioId: string;
  enderecoId: string;
}
