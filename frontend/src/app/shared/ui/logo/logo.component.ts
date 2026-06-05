import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type LogoVariant = 'sidebar' | 'login-aside' | 'login-hero' | 'mark-only';

@Component({
  selector: 'app-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center" [class.gap-3]="showWordmark()">
      <span
        class="relative inline-flex items-center justify-center overflow-hidden"
        [style.width.px]="markSize()"
        [style.height.px]="markSize()"
        [style.borderRadius.px]="radius()"
        [style.background]="'var(--grad-brand)'"
        [style.boxShadow]="glow() ? '0 8px 24px rgba(99,102,241,0.4)' : 'none'">
        <span class="absolute inset-0" style="background: radial-gradient(circle at 30% 20%, rgba(255,255,255,0.3), transparent 50%);"></span>
        <svg [attr.width]="markSize() * 0.6" [attr.height]="markSize() * 0.6" viewBox="0 0 32 32" fill="none" class="relative">
          <path d="M6 6 L16 6 L26 16 L16 26 L6 26 Z" stroke="white" stroke-width="2.5" stroke-linejoin="round" fill="rgba(255,255,255,0.1)"/>
          <circle cx="16" cy="16" r="3" fill="white"/>
        </svg>
      </span>
      @if (showWordmark()) {
        <span class="font-bold tracking-tight" [style.fontSize.px]="wordSize()">
          PGR<span class="font-medium" style="color: var(--text-3)"> · Tecnologia</span>
        </span>
      }
    </span>
  `
})
export class LogoComponent {
  readonly variant = input<LogoVariant>('sidebar');

  readonly markSize = computed(() => {
    switch (this.variant()) {
      case 'sidebar': return 28;
      case 'login-aside': return 32;
      case 'login-hero': return 56;
      case 'mark-only': return 40;
    }
  });
  readonly wordSize = computed(() => this.variant() === 'login-hero' ? 24 : 15);
  readonly radius = computed(() => this.variant() === 'login-hero' ? 14 : 8);
  readonly glow = computed(() => this.variant() === 'login-hero');
  readonly showWordmark = computed(() => this.variant() !== 'mark-only');
}
