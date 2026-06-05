import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-icon-map-pin',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
         [attr.aria-label]="'Localização'">
      <path d="M12 21s-7-5-7-12a7 7 0 0 1 14 0c0 7-7 12-7 12z"/>
      <circle cx="12" cy="9" r="2.5"/>
    </svg>
  `
})
export class IconMapPinComponent {
  readonly size = input<number>(16);
}
