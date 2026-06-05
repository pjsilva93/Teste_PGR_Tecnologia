import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div class="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
           style="background: rgba(99,102,241,0.12)">
        <ng-content select="[slot=icon]"></ng-content>
      </div>
      <h3 class="text-base font-semibold" style="color: var(--text-1)">{{ titulo() }}</h3>
      @if (sub()) {
        <p class="text-sm mt-1" style="color: var(--text-3)">{{ sub() }}</p>
      }
      @if (acaoLabel()) {
        <button
          type="button"
          [attr.data-testid]="acaoTestId() || null"
          class="mt-4 px-4 py-2 rounded-md text-sm font-medium text-white transition-colors"
          style="background: var(--primary)"
          (click)="acao.emit()">
          {{ acaoLabel() }}
        </button>
      }
    </div>
  `
})
export class EmptyStateComponent {
  readonly titulo = input.required<string>();
  readonly sub = input<string>('');
  readonly acaoLabel = input<string>('');
  readonly acaoTestId = input<string>('');
  readonly acao = output<void>();
}
