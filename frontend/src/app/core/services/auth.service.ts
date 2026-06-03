import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LoginRequest, CadastroRequest, TokenResposta, UsuarioLogado } from '../models/auth.model';
import { Observable, tap, catchError, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly api = environment.apiUrl;

  private readonly _accessToken = signal<string | null>(null);
  private readonly _usuario = signal<UsuarioLogado | null>(null);

  readonly usuario = this._usuario.asReadonly();
  readonly isLogado = computed(() => this._usuario() !== null);
  readonly isAdmin = computed(() => this._usuario()?.papel === 'ADMIN');
  readonly accessToken = this._accessToken.asReadonly();

  login(req: LoginRequest): Observable<TokenResposta> {
    return this.http.post<TokenResposta>(`${this.api}/autenticacao/login`, req, { withCredentials: true }).pipe(
      tap(resp => this.setSession(resp))
    );
  }

  cadastrar(req: CadastroRequest): Observable<TokenResposta> {
    return this.http.post<TokenResposta>(`${this.api}/autenticacao/cadastro`, req, { withCredentials: true }).pipe(
      tap(resp => this.setSession(resp))
    );
  }

  atualizar(): Observable<TokenResposta> {
    return this.http.post<TokenResposta>(`${this.api}/autenticacao/atualizar`, {}, { withCredentials: true }).pipe(
      tap(resp => this.setSession(resp)),
      catchError(err => {
        this.limparSessao();
        return throwError(() => err);
      })
    );
  }

  sair(): void {
    this.http.post(`${this.api}/autenticacao/sair`, {}, { withCredentials: true }).subscribe({
      complete: () => {
        this.limparSessao();
        this.router.navigate(['/login']);
      }
    });
  }

  private setSession(resp: TokenResposta): void {
    this._accessToken.set(resp.accessToken);
    const payload = this.parseJwt(resp.accessToken);
    if (payload) {
      this._usuario.set({
        id: payload['sub'] as string,
        nome: payload['nome'] as string,
        email: payload['email'] as string,
        papel: (payload['papeis'] as string[])?.[0] as 'ADMIN' | 'USER' ?? 'USER'
      });
    }
  }

  private limparSessao(): void {
    this._accessToken.set(null);
    this._usuario.set(null);
  }

  private parseJwt(token: string): Record<string, unknown> | null {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }
}
