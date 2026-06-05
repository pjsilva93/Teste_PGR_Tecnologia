import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { gradientFromString, initialsFrom } from './avatar-gradient.util';

@Component({
  selector: 'app-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center justify-center rounded-full font-semibold select-none text-white"
      [style.width.px]="size()"
      [style.height.px]="size()"
      [style.fontSize.px]="fontSize()"
      [style.background]="bg()">
      {{ iniciais() }}
    </span>
  `
})
export class AvatarComponent {
  readonly nome = input.required<string>();
  readonly size = input<number>(32);

  readonly bg = computed(() => gradientFromString(this.nome()));
  readonly iniciais = computed(() => initialsFrom(this.nome()));
  readonly fontSize = computed(() => Math.max(10, Math.floor(this.size() * 0.4)));
}
