import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Endereco, CriarEnderecoRequest, AtualizarEnderecoRequest, ViaCepResposta } from '../models/endereco.model';
import { Pagina } from '../models/pagina.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EnderecoService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  listar(usuarioId: string, pagina = 0, tamanho = 10): Observable<Pagina<Endereco>> {
    const params = new HttpParams().set('page', pagina).set('size', tamanho);
    return this.http.get<Pagina<Endereco>>(`${this.api}/usuarios/${usuarioId}/enderecos`, { params });
  }

  criar(usuarioId: string, req: CriarEnderecoRequest): Observable<Endereco> {
    return this.http.post<Endereco>(`${this.api}/usuarios/${usuarioId}/enderecos`, req);
  }

  atualizar(usuarioId: string, enderecoId: string, req: AtualizarEnderecoRequest): Observable<Endereco> {
    return this.http.put<Endereco>(`${this.api}/usuarios/${usuarioId}/enderecos/${enderecoId}`, req);
  }

  deletar(usuarioId: string, enderecoId: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/usuarios/${usuarioId}/enderecos/${enderecoId}`);
  }

  consultarCep(cep: string): Observable<ViaCepResposta> {
    return this.http.get<ViaCepResposta>(`${this.api}/cep/${cep.replace(/\D/g, '')}`);
  }
}
