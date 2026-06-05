import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="mb-6">
      @if (crumb()) {
        <div class="text-[11px] uppercase tracking-wider mb-1" style="color: var(--text-3)">{{ crumb() }}</div>
      }
      <h1 class="text-2xl font-semibold tracking-tight" style="color: var(--text-1)">{{ titulo() }}</h1>
      @if (sub()) {
        <p class="text-sm mt-1" style="color: var(--text-2)">{{ sub() }}</p>
      }
    </header>
  `
})
export class PageHeaderComponent {
  readonly crumb = input<string>('');
  readonly titulo = input.required<string>();
  readonly sub = input<string>('');
}
