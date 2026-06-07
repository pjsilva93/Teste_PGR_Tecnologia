export type Papel = 'ADMIN' | 'USER';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CriarUsuarioRequest {
  nome: string;
  email: string;
  senha: string;
  papel?: Papel;
}

export interface AtualizarUsuarioRequest {
  nome?: string;
  email?: string;
  papel?: Papel;
  senha?: string;
}

export interface UsuarioBuscaResposta {
  id: string;
  nome: string;
  email: string;
}
