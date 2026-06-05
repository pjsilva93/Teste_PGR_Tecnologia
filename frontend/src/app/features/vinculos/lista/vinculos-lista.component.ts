import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { VinculoService } from '../../../core/services/vinculo.service';
import { VinculoResposta } from '../../../core/models/vinculo.model';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { VinculoFormDialogComponent } from '../form/vinculo-form-dialog.component';

@Component({
  selector: 'app-vinculos-lista',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatDialogModule,
    PageHeaderComponent
  ],
  templateUrl: './vinculos-lista.component.html',
  styleUrl: './vinculos-lista.component.scss'
})
export class VinculosListaComponent implements OnInit {
  private readonly vinculoService = inject(VinculoService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  readonly colunas = ['usuario', 'endereco', 'criadoEm', 'acoes'];
  readonly vinculos = signal<VinculoResposta[]>([]);
  readonly total = signal(0);
  readonly carregando = signal(false);
  pagina = 0;
  tamanho = 10;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.vinculoService.listar({ pagina: this.pagina, tamanho: this.tamanho }).subscribe({
      next: page => {
        this.vinculos.set(page.conteudo);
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

  novo(): void {
    const ref = this.dialog.open(VinculoFormDialogComponent, { width: '520px' });
    ref.afterClosed().subscribe(salvou => { if (salvou) this.carregar(); });
  }

  remover(v: VinculoResposta): void {
    if (!confirm(`Remover vínculo entre "${v.usuarioNome}" e este endereço?`)) return;
    this.vinculoService.remover(v.usuarioId, v.enderecoId).subscribe({
      next: () => {
        this.snackBar.open('Vínculo removido!', 'Fechar', { duration: 3000 });
        this.carregar();
      },
      error: err => this.snackBar.open(err.error?.mensagem ?? err.error?.message ?? 'Erro ao remover', 'Fechar', { duration: 4000 })
    });
  }
}
