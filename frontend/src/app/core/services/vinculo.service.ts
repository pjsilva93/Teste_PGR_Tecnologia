import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CriarVinculoRequest, VinculoResposta } from '../models/vinculo.model';
import { Pagina } from '../models/pagina.model';

@Injectable({ providedIn: 'root' })
export class VinculoService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/vinculos`;

  listar(opts: { usuarioId?: string; enderecoId?: string; pagina?: number; tamanho?: number } = {}): Observable<Pagina<VinculoResposta>> {
    let params = new HttpParams()
      .set('page', opts.pagina ?? 0)
      .set('size', opts.tamanho ?? 10);
    if (opts.usuarioId) params = params.set('usuarioId', opts.usuarioId);
    if (opts.enderecoId) params = params.set('enderecoId', opts.enderecoId);
    return this.http.get<Pagina<VinculoResposta>>(this.api, { params });
  }

  criar(req: CriarVinculoRequest): Observable<VinculoResposta> {
    return this.http.post<VinculoResposta>(this.api, req);
  }

  remover(usuarioId: string, enderecoId: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${usuarioId}/${enderecoId}`);
  }
}
