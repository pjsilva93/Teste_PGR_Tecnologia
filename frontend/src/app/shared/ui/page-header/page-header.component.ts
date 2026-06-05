import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="pgr-page-header">
      @if (crumb()) {
        <div class="pgr-page-header__crumb">{{ crumb() }}</div>
      }
      <h1 class="pgr-page-header__title">{{ titulo() }}</h1>
      @if (sub()) {
        <p class="pgr-page-header__sub">{{ sub() }}</p>
      }
    </header>
  `,
  styleUrl: './page-header.component.scss'
})
export class PageHeaderComponent {
  readonly crumb = input<string>('');
  readonly titulo = input.required<string>();
  readonly sub = input<string>('');
}
