export interface LoginRequest {
  email: string;
  senha: string;
}

export interface CadastroRequest {
  nome: string;
  email: string;
  senha: string;
}

export interface TokenResposta {
  accessToken: string;
  refreshBruto: string;
  expiresIn: number;
}

export interface UsuarioLogado {
  id: string;
  nome: string;
  email: string;
  papel: 'ADMIN' | 'USER';
}
