import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type LogoVariant = 'sidebar' | 'login-card' | 'mark-only';

@Component({
  selector: 'app-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="pgr-logo" [class.with-text]="showWordmark()">
      <span class="pgr-logo__mark"
            [style.width.px]="markSize()"
            [style.height.px]="markSize()"
            [style.borderRadius.px]="markRadius()"
            [class.with-glow]="glow()">
        <span class="pgr-logo__mark-sheen"></span>
        <svg [attr.width]="markSize() * 0.62" [attr.height]="markSize() * 0.62" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 6 L16 6 L26 16 L16 26 L6 26 Z" stroke="white" stroke-width="2.5" stroke-linejoin="round" fill="rgba(255,255,255,0.1)"/>
          <circle cx="16" cy="16" r="3" fill="white"/>
        </svg>
      </span>
      @if (showWordmark()) {
        <span class="pgr-logo__wordmark" [style.fontSize.px]="wordSize()">
          PGR<span class="pgr-logo__wordmark-sub"> Tecnologia</span>
        </span>
      }
    </span>
  `,
  styleUrl: './logo.component.scss'
})
export class LogoComponent {
  readonly variant = input<LogoVariant>('sidebar');

  readonly markSize = computed(() => {
    switch (this.variant()) {
      case 'sidebar': return 30;
      case 'login-card': return 40;
      case 'mark-only': return 32;
    }
  });
  readonly wordSize = computed(() => this.variant() === 'login-card' ? 16 : 14);
  readonly markRadius = computed(() => this.variant() === 'login-card' ? 10 : 7);
  readonly glow = computed(() => this.variant() === 'login-card');
  readonly showWordmark = computed(() => this.variant() !== 'mark-only');
}
