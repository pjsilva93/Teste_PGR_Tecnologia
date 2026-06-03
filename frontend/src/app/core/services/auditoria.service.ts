import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuditoriaResposta } from '../models/auditoria.model';
import { Pagina } from '../models/pagina.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuditoriaService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/auditoria`;

  listar(pagina = 0, tamanho = 20): Observable<Pagina<AuditoriaResposta>> {
    const params = new HttpParams().set('page', pagina).set('size', tamanho).set('sort', 'criadoEm,desc');
    return this.http.get<Pagina<AuditoriaResposta>>(this.api, { params });
  }
}
