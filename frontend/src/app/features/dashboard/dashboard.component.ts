import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <h2 data-testid="titulo-dashboard">Bem-vindo, {{ auth.usuario()?.nome }}!</h2>
    <div class="cards-grid" data-testid="cards-dashboard">
      <mat-card data-testid="card-enderecos">
        <mat-card-header>
          <mat-icon mat-card-avatar>location_on</mat-icon>
          <mat-card-title>Endereços</mat-card-title>
          <mat-card-subtitle>Gerencie seus endereços</mat-card-subtitle>
        </mat-card-header>
        <mat-card-actions>
          <a mat-button color="primary" routerLink="/app/enderecos">Ver endereços</a>
        </mat-card-actions>
      </mat-card>
      <mat-card data-testid="card-minha-conta">
        <mat-card-header>
          <mat-icon mat-card-avatar>person</mat-icon>
          <mat-card-title>Minha Conta</mat-card-title>
          <mat-card-subtitle>Gerencie seus dados</mat-card-subtitle>
        </mat-card-header>
        <mat-card-actions>
          <a mat-button color="primary" routerLink="/app/minha-conta">Editar perfil</a>
        </mat-card-actions>
      </mat-card>
      @if (auth.isAdmin()) {
        <mat-card data-testid="card-usuarios">
          <mat-card-header>
            <mat-icon mat-card-avatar>group</mat-icon>
            <mat-card-title>Usuários</mat-card-title>
            <mat-card-subtitle>Administre usuários do sistema</mat-card-subtitle>
          </mat-card-header>
          <mat-card-actions>
            <a mat-button color="primary" routerLink="/app/usuarios">Gerenciar</a>
          </mat-card-actions>
        </mat-card>
        <mat-card data-testid="card-auditoria">
          <mat-card-header>
            <mat-icon mat-card-avatar>history</mat-icon>
            <mat-card-title>Auditoria</mat-card-title>
            <mat-card-subtitle>Logs de ações no sistema</mat-card-subtitle>
          </mat-card-header>
          <mat-card-actions>
            <a mat-button color="primary" routerLink="/app/auditoria">Ver logs</a>
          </mat-card-actions>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 24px;
      margin-top: 24px;
    }
  `]
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
}
