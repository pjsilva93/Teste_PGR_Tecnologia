export interface Endereco {
  id: string;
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

export interface CriarEnderecoRequest {
  cep: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
}

export interface AtualizarEnderecoRequest {
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
}

export interface EnderecoBuscaResposta {
  id: string;
  descricaoCurta: string;
}

export interface ViaCepResposta {
  cep: string;
  logradouro: string;
  complemento?: string;
  bairro: string;
  localidade: string;
  uf: string;
}
