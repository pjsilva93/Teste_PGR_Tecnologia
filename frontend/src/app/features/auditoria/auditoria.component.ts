import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditoriaService } from '../../core/services/auditoria.service';
import { AuditoriaResposta } from '../../core/models/auditoria.model';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { PaginationComponent } from '../../shared/ui/pagination/pagination.component';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, PageHeaderComponent, PaginationComponent],
  templateUrl: './auditoria.component.html'
})
export class AuditoriaComponent implements OnInit {
  private readonly service = inject(AuditoriaService);

  readonly registros = signal<AuditoriaResposta[]>([]);
  readonly carregando = signal(true);
  readonly page = signal(0);
  readonly tamanho = 20;
  readonly total = signal(0);

  ngOnInit() {
    this.carregar();
  }

  carregar() {
    this.carregando.set(true);
    this.service.listar(this.page(), this.tamanho).subscribe({
      next: (resp) => {
        this.registros.set(resp.conteudo ?? []);
        this.total.set(resp.totalElementos ?? 0);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false)
    });
  }

  mudarPagina(n: number) {
    this.page.set(n);
    this.carregar();
  }
}
