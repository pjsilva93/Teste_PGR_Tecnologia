import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { AuditoriaService } from '../../core/services/auditoria.service';
import { AuditoriaResposta } from '../../core/models/auditoria.model';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule,
    MatCardModule, MatProgressSpinnerModule, MatIconModule,
    PageHeaderComponent
  ],
  templateUrl: './auditoria.component.html',
  styleUrl: './auditoria.component.scss'
})
export class AuditoriaComponent implements OnInit {
  private readonly auditoriaService = inject(AuditoriaService);

  readonly colunas = ['acaoAuditoria', 'entidade', 'sucesso', 'criadoEm'];
  readonly registros = signal<AuditoriaResposta[]>([]);
  readonly total = signal(0);
  readonly carregando = signal(false);
  pagina = 0;
  tamanho = 20;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.auditoriaService.listar(this.pagina, this.tamanho).subscribe({
      next: page => {
        this.registros.set(page.conteudo);
        this.total.set(page.totalElementos);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false)
    });
  }

  mudarPagina(ev: PageEvent): void {
    this.pagina = ev.pageIndex;
    this.tamanho = ev.pageSize;
    this.carregar();
  }
}
