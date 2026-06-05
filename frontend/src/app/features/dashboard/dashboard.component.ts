import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';
import { EstatisticasService, Estatisticas } from '../../core/services/estatisticas.service';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { StatCardComponent } from '../../shared/ui/stat-card/stat-card.component';
import { ActionCardComponent } from '../../shared/ui/action-card/action-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule, PageHeaderComponent, StatCardComponent, ActionCardComponent],
  template: `
    <div data-testid="titulo-dashboard">
      <app-page-header
        crumb="Dashboard"
        [titulo]="'Bem-vind' + (genero() === 'a' ? 'a' : 'o') + ', ' + (auth.usuario()?.nome ?? '')"
        sub="Aqui está o que está acontecendo hoje">
      </app-page-header>
    </div>

    <section class="stats-grid">
      <app-stat-card label="Usuários ativos" [valor]="stats()?.usuariosAtivos ?? '—'" [loading]="carregando()" delta="↑ últimos 7 dias"></app-stat-card>
      <app-stat-card label="Endereços cadastrados" [valor]="stats()?.enderecosCadastrados ?? '—'" [loading]="carregando()" delta="↑ últimos 7 dias"></app-stat-card>
      <app-stat-card label="Eventos auditoria (24h)" [valor]="stats()?.eventosAuditoria24h ?? '—'" [loading]="carregando()" delta="→ estável" deltaColor="var(--mat-sys-on-surface-variant)"></app-stat-card>
    </section>

    <section class="actions-grid" data-testid="cards-dashboard">
      <div data-testid="card-minha-conta">
        <app-action-card titulo="Minha conta" descricao="Atualize seus dados pessoais" link="/app/minha-conta">
          <mat-icon slot="icon">person</mat-icon>
        </app-action-card>
      </div>
      <div data-testid="card-enderecos">
        <app-action-card titulo="Meus endereços" descricao="Adicione e edite com integração ViaCEP" link="/app/enderecos">
          <mat-icon slot="icon">location_on</mat-icon>
        </app-action-card>
      </div>
      @if (auth.isAdmin()) {
        <div data-testid="card-usuarios">
          <app-action-card titulo="Gerenciar usuários" descricao="Cadastre, edite, atribua papéis" link="/app/usuarios">
            <mat-icon slot="icon">group</mat-icon>
          </app-action-card>
        </div>
        <div data-testid="card-auditoria">
          <app-action-card titulo="Auditoria" descricao="Veja todos os eventos do sistema" link="/app/auditoria">
            <mat-icon slot="icon">history</mat-icon>
          </app-action-card>
        </div>
      }
    </section>
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 14px;
    }
  `]
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly statsService = inject(EstatisticasService);

  readonly stats = signal<Estatisticas | null>(null);
  readonly carregando = signal(true);

  ngOnInit(): void {
    this.statsService.carregar().subscribe({
      next: (s) => { this.stats.set(s); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  genero(): 'a' | 'o' {
    const primeiro = (this.auth.usuario()?.nome ?? '').trim().split(/\s+/)[0] ?? '';
    return primeiro.toLowerCase().endsWith('a') ? 'a' : 'o';
  }
}
