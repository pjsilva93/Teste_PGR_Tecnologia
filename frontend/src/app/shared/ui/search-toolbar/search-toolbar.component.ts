import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconSearchComponent, IconPlusComponent } from '../../icons';

@Component({
  selector: 'app-search-toolbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, IconSearchComponent, IconPlusComponent],
  template: `
    <div class="flex items-center gap-2 px-4 py-3 border-b" style="border-color: var(--border-soft)">
      <div class="relative flex-1">
        <span class="absolute inset-y-0 left-2 flex items-center" style="color: var(--text-3)">
          <app-icon-search [size]="14"></app-icon-search>
        </span>
        <input
          type="search"
          [placeholder]="placeholder()"
          [(ngModel)]="query"
          (ngModelChange)="queryChange.emit($event)"
          class="ui-input pl-8 py-1.5 text-sm"/>
      </div>
      @if (ctaLabel()) {
        <button type="button" (click)="cta.emit()" [attr.data-testid]="ctaTestId() || null" class="ui-btn-primary flex items-center gap-1.5">
          <app-icon-plus [size]="14"></app-icon-plus> {{ ctaLabel() }}
        </button>
      }
    </div>
  `
})
export class SearchToolbarComponent {
  readonly placeholder = input<string>('Buscar...');
  readonly ctaLabel = input<string>('');
  readonly ctaTestId = input<string>('');
  query = '';
  readonly queryChange = output<string>();
  readonly cta = output<void>();
}
