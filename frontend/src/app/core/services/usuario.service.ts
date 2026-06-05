import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Usuario, CriarUsuarioRequest, AtualizarUsuarioRequest, UsuarioBuscaResposta } from '../models/usuario.model';
import { Pagina } from '../models/pagina.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/usuarios`;

  listar(pagina = 0, tamanho = 10): Observable<Pagina<Usuario>> {
    const params = new HttpParams().set('page', pagina).set('size', tamanho).set('sort', 'nome,asc');
    return this.http.get<Pagina<Usuario>>(this.api, { params });
  }

  buscarPorTermo(termo: string, pagina = 0, tamanho = 10): Observable<Pagina<UsuarioBuscaResposta>> {
    const params = new HttpParams().set('termo', termo).set('page', pagina).set('size', tamanho);
    return this.http.get<Pagina<UsuarioBuscaResposta>>(`${this.api}/busca`, { params });
  }

  buscar(id: string): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.api}/${id}`);
  }

  criar(req: CriarUsuarioRequest): Observable<Usuario> {
    return this.http.post<Usuario>(this.api, req);
  }

  atualizar(id: string, req: AtualizarUsuarioRequest): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.api}/${id}`, req);
  }

  atualizarProprio(req: AtualizarUsuarioRequest): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.api}/eu`, req);
  }

  deletar(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
