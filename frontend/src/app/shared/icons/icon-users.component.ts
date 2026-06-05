import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-icon-users',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
         [attr.aria-label]="'Usuários'">
      <circle cx="9" cy="8" r="3"/>
      <circle cx="17" cy="8" r="3"/>
      <path d="M3 20c0-3 3-5 6-5s6 2 6 5"/>
      <path d="M13 20c0-3 3-5 6-5"/>
    </svg>
  `
})
export class IconUsersComponent {
  readonly size = input<number>(16);
}
