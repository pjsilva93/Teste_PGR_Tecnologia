import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-action-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <a [routerLink]="link()" class="group rounded-lg p-4 border flex items-center gap-3 cursor-pointer transition-all duration-150"
       style="background: var(--bg-1); border-color: var(--border-soft); text-decoration: none"
       (mouseenter)="$any($event.target).style.borderColor='var(--primary)'; $any($event.target).style.transform='translateY(-1px)'"
       (mouseleave)="$any($event.target).style.borderColor='var(--border-soft)'; $any($event.target).style.transform='translateY(0)'">
      <div class="w-10 h-10 rounded-md flex items-center justify-center"
           style="background: rgba(99,102,241,0.12); color: var(--primary-2)">
        <ng-content select="[slot=icon]"></ng-content>
      </div>
      <div class="flex-1">
        <div class="font-semibold text-sm" style="color: var(--text-1)">{{ titulo() }}</div>
        <div class="text-xs" style="color: var(--text-3)">{{ descricao() }}</div>
      </div>
      <div style="color: var(--text-3)">→</div>
    </a>
  `
})
export class ActionCardComponent {
  readonly titulo = input.required<string>();
  readonly descricao = input<string>('');
  readonly link = input.required<string>();
}
