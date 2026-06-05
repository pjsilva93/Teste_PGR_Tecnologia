import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { EstatisticasService, Estatisticas } from '../../core/services/estatisticas.service';
import { StatCardComponent } from '../../shared/ui/stat-card/stat-card.component';
import { ActionCardComponent } from '../../shared/ui/action-card/action-card.component';
import { IconUsersComponent, IconMapPinComponent, IconUserComponent, IconClockComponent } from '../../shared/icons';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, StatCardComponent, ActionCardComponent,
    IconUsersComponent, IconMapPinComponent, IconUserComponent, IconClockComponent
  ],
  template: `
    <header class="mb-6" data-testid="titulo-dashboard">
      <div class="text-[11px] uppercase tracking-wider mb-1" style="color: var(--text-3)">Dashboard</div>
      <h1 class="text-2xl font-semibold tracking-tight" style="color: var(--text-1)">
        Bem-vind{{ genero() }}, {{ auth.usuario()?.nome }}
      </h1>
      <p class="text-sm mt-1" style="color: var(--text-2)">Aqui está o que está acontecendo hoje</p>
    </header>

    <section class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <app-stat-card label="Usuários ativos" [valor]="stats()?.usuariosAtivos ?? '—'" [loading]="carregando()"></app-stat-card>
      <app-stat-card label="Endereços cadastrados" [valor]="stats()?.enderecosCadastrados ?? '—'" [loading]="carregando()"></app-stat-card>
      <app-stat-card label="Eventos auditoria (24h)" [valor]="stats()?.eventosAuditoria24h ?? '—'" [loading]="carregando()"></app-stat-card>
    </section>

    <section class="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="cards-dashboard">
      <div data-testid="card-minha-conta">
        <app-action-card titulo="Minha conta" descricao="Atualize seus dados pessoais" link="/app/minha-conta">
          <span slot="icon"><app-icon-user [size]="20"></app-icon-user></span>
        </app-action-card>
      </div>
      <div data-testid="card-enderecos">
        <app-action-card titulo="Meus endereços" descricao="Adicione e edite endereços com integração ViaCEP" link="/app/enderecos">
          <span slot="icon"><app-icon-map-pin [size]="20"></app-icon-map-pin></span>
        </app-action-card>
      </div>
      @if (auth.isAdmin()) {
        <div data-testid="card-usuarios">
          <app-action-card titulo="Gerenciar usuários" descricao="Cadastre, edite, atribua papéis" link="/app/usuarios">
            <span slot="icon"><app-icon-users [size]="20"></app-icon-users></span>
          </app-action-card>
        </div>
        <div data-testid="card-auditoria">
          <app-action-card titulo="Auditoria" descricao="Veja todos os eventos do sistema" link="/app/auditoria">
            <span slot="icon"><app-icon-clock [size]="20"></app-icon-clock></span>
          </app-action-card>
        </div>
      }
    </section>
  `
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly statsService = inject(EstatisticasService);

  readonly stats = signal<Estatisticas | null>(null);
  readonly carregando = signal(true);

  ngOnInit(): void {
    this.statsService.carregar().subscribe({
      next: (s) => { this.stats.set(s); this.carregando.set(false); },
      error: () => { this.carregando.set(false); }
    });
  }

  genero(): 'a' | 'o' {
    const primeiro = (this.auth.usuario()?.nome ?? '').trim().split(/\s+/)[0] ?? '';
    return primeiro.toLowerCase().endsWith('a') ? 'a' : 'o';
  }
}
