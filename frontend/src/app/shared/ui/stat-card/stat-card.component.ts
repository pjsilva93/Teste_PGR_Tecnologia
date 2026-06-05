import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCardModule],
  template: `
    <mat-card class="pgr-stat-card" appearance="outlined">
      <div class="pgr-stat-card__label">{{ label() }}</div>
      <div class="pgr-stat-card__value">
        @if (loading()) {
          <span class="pgr-stat-card__skeleton"></span>
        } @else {
          {{ valor() }}
        }
      </div>
      @if (delta()) {
        <div class="pgr-stat-card__delta" [style.color]="deltaColor()">
          {{ delta() }}
        </div>
      }
    </mat-card>
  `,
  styleUrl: './stat-card.component.scss'
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly valor = input<string | number>('');
  readonly delta = input<string>('');
  readonly deltaColor = input<string>('var(--pgr-ok)');
  readonly loading = input<boolean>(false);
}
