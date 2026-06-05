export interface Pagina<T> {
  conteudo: T[];
  totalElementos: number;
  totalPaginas: number;
  pagina: number;
  tamanho: number;
}
