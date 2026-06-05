import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule],
  template: `
    <div class="pgr-empty">
      <div class="pgr-empty__icon">
        <ng-content select="[slot=icon]"></ng-content>
      </div>
      <h3 class="pgr-empty__title">{{ titulo() }}</h3>
      @if (sub()) {
        <p class="pgr-empty__sub">{{ sub() }}</p>
      }
      @if (acaoLabel()) {
        <button mat-raised-button color="primary" type="button" (click)="acao.emit()">
          {{ acaoLabel() }}
        </button>
      }
    </div>
  `,
  styleUrl: './empty-state.component.scss'
})
export class EmptyStateComponent {
  readonly titulo = input.required<string>();
  readonly sub = input<string>('');
  readonly acaoLabel = input<string>('');
  readonly acao = output<void>();
}
