import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  Endereco,
  CriarEnderecoRequest,
  AtualizarEnderecoRequest,
  EnderecoBuscaResposta,
  ViaCepResposta
} from '../models/endereco.model';
import { Pagina } from '../models/pagina.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EnderecoService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/enderecos`;

  listarCatalogo(pagina = 0, tamanho = 10, sort = 'criadoEm,desc'): Observable<Pagina<Endereco>> {
    const params = new HttpParams().set('page', pagina).set('size', tamanho).set('sort', sort);
    return this.http.get<Pagina<Endereco>>(this.api, { params });
  }

  listarMeus(pagina = 0, tamanho = 10, sort = 'criadoEm,desc'): Observable<Pagina<Endereco>> {
    const params = new HttpParams().set('page', pagina).set('size', tamanho).set('sort', sort);
    return this.http.get<Pagina<Endereco>>(`${this.api}/meus`, { params });
  }

  buscarPorTermo(termo: string, pagina = 0, tamanho = 10): Observable<Pagina<EnderecoBuscaResposta>> {
    const params = new HttpParams().set('termo', termo).set('page', pagina).set('size', tamanho);
    return this.http.get<Pagina<EnderecoBuscaResposta>>(`${this.api}/busca`, { params });
  }

  criar(req: CriarEnderecoRequest): Observable<Endereco> {
    return this.http.post<Endereco>(this.api, req);
  }

  atualizar(enderecoId: string, req: AtualizarEnderecoRequest): Observable<Endereco> {
    return this.http.put<Endereco>(`${this.api}/${enderecoId}`, req);
  }

  deletar(enderecoId: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${enderecoId}`);
  }

  consultarCep(cep: string): Observable<ViaCepResposta> {
    return this.http.get<ViaCepResposta>(`${environment.apiUrl}/cep/${cep.replace(/\D/g, '')}`);
  }
}
