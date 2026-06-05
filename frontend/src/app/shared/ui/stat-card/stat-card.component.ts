import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-lg p-4 border" style="background: var(--bg-1); border-color: var(--border-soft)">
      <div class="text-[11px] uppercase tracking-wider font-medium mb-2" style="color: var(--text-3)">
        {{ label() }}
      </div>
      <div class="text-[26px] font-bold tracking-tight" style="color: var(--text-1)">
        @if (loading()) { <span class="inline-block w-16 h-7 rounded animate-pulse" style="background: var(--bg-2)"></span> }
        @else { {{ valor() }} }
      </div>
      @if (delta()) {
        <div class="text-xs mt-1 flex items-center gap-1" [style.color]="deltaColor()">
          {{ delta() }}
        </div>
      }
    </div>
  `
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly valor = input<string | number>('');
  readonly delta = input<string>('');
  readonly deltaColor = input<string>('var(--ok)');
  readonly loading = input<boolean>(false);
}
