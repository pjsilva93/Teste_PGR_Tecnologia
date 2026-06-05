import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-icon-check',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
         [attr.aria-label]="'OK'">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  `
})
export class IconCheckComponent {
  readonly size = input<number>(16);
}
