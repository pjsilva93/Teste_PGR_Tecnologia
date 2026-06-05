import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-action-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatCardModule],
  template: `
    <a [routerLink]="link()" class="pgr-action-card-link">
      <mat-card appearance="outlined" class="pgr-action-card">
        <div class="pgr-action-card__icon">
          <ng-content select="[slot=icon]"></ng-content>
        </div>
        <div class="pgr-action-card__body">
          <div class="pgr-action-card__title">{{ titulo() }}</div>
          @if (descricao()) {
            <div class="pgr-action-card__desc">{{ descricao() }}</div>
          }
        </div>
        <div class="pgr-action-card__arrow">→</div>
      </mat-card>
    </a>
  `,
  styleUrl: './action-card.component.scss'
})
export class ActionCardComponent {
  readonly titulo = input.required<string>();
  readonly descricao = input<string>('');
  readonly link = input.required<string>();
}
