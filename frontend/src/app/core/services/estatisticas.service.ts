import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Pagina } from '../models/pagina.model';

export interface Estatisticas {
  usuariosAtivos: number;
  enderecosCadastrados: number;
  eventosAuditoria24h: number;
}

@Injectable({ providedIn: 'root' })
export class EstatisticasService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  carregar(): Observable<Estatisticas> {
    const params = new HttpParams().set('page', 0).set('size', 1);

    const usuarios$ = this.http.get<Pagina<any>>(`${this.api}/usuarios`, { params }).pipe(
      map(r => r.totalElementos ?? 0),
      catchError(() => of(0))
    );
    const enderecos$ = this.http.get<Pagina<any>>(`${this.api}/enderecos`, { params }).pipe(
      map(r => r.totalElementos ?? 0),
      catchError(() => of(0))
    );
    const auditoria$ = this.http.get<Pagina<any>>(`${this.api}/auditoria`, { params }).pipe(
      map(r => r.totalElementos ?? 0),
      catchError(() => of(0))
    );

    return forkJoin({
      usuariosAtivos: usuarios$,
      enderecosCadastrados: enderecos$,
      eventosAuditoria24h: auditoria$
    });
  }
}
