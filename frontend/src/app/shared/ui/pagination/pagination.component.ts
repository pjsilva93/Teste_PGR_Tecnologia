import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center justify-between px-4 py-3 border-t text-xs" style="border-color: var(--border-soft); color: var(--text-3)">
      <span>Mostrando {{ inicio() }}–{{ fim() }} de {{ total() }}</span>
      <div class="flex gap-1.5">
        <button class="pg-btn" [disabled]="page() === 0" (click)="ir(page() - 1)">‹</button>
        @for (n of paginas(); track n) {
          <button class="pg-btn" [class.active]="n === page()" (click)="ir(n)">{{ n + 1 }}</button>
        }
        <button class="pg-btn" [disabled]="page() >= totalPaginas() - 1" (click)="ir(page() + 1)">›</button>
      </div>
    </div>
  `,
  styles: [`
    .pg-btn { padding: 3px 8px; border-radius: 4px; background: var(--bg-2); color: var(--text-2); border: 0; cursor: pointer; font-size: 11px; }
    .pg-btn:hover:not(:disabled) { color: var(--text-1); }
    .pg-btn.active { background: var(--primary); color: white; }
    .pg-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  `]
})
export class PaginationComponent {
  readonly page = input.required<number>();
  readonly tamanho = input.required<number>();
  readonly total = input.required<number>();
  readonly mudou = output<number>();

  readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.total() / this.tamanho())));
  readonly inicio = computed(() => this.total() === 0 ? 0 : this.page() * this.tamanho() + 1);
  readonly fim = computed(() => Math.min((this.page() + 1) * this.tamanho(), this.total()));

  readonly paginas = computed(() => {
    const tp = this.totalPaginas();
    const cur = this.page();
    const win: number[] = [];
    const ini = Math.max(0, Math.min(cur - 1, tp - 3));
    const max = Math.min(tp, ini + 3);
    for (let i = ini; i < max; i++) win.push(i);
    return win;
  });

  ir(n: number) {
    if (n < 0 || n >= this.totalPaginas() || n === this.page()) return;
    this.mudou.emit(n);
  }
}
