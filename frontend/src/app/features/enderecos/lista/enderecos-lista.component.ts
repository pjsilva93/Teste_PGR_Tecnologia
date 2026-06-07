import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { EnderecoService } from '../../../core/services/endereco.service';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { Endereco } from '../../../core/models/endereco.model';
import { EnderecoFormDialogComponent } from '../form/endereco-form-dialog.component';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

@Component({
  selector: 'app-enderecos-lista',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatDialogModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatCardModule,
    PageHeaderComponent
  ],
  templateUrl: './enderecos-lista.component.html',
  styleUrl: './enderecos-lista.component.scss'
})
export class EnderecosListaComponent implements OnInit {
  private readonly enderecoService = inject(EnderecoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly confirmService = inject(ConfirmService);
  readonly auth = inject(AuthService);

  readonly colunas = ['cep', 'logradouro', 'numero', 'cidade', 'estado', 'acoes'];
  readonly enderecos = signal<Endereco[]>([]);
  readonly total = signal(0);
  readonly carregando = signal(false);
  readonly titulo = computed(() => this.auth.isAdmin() ? 'Endereços' : 'Meus endereços');
  readonly subtitulo = computed(() =>
    this.auth.isAdmin() ? 'Catálogo de endereços do sistema' : 'Endereços vinculados à sua conta'
  );
  pagina = 0;
  tamanho = 10;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    const obs = this.auth.isAdmin()
      ? this.enderecoService.listarCatalogo(this.pagina, this.tamanho)
      : this.enderecoService.listarMeus(this.pagina, this.tamanho);
    obs.subscribe({
      next: page => {
        this.enderecos.set(page.conteudo);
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

  abrirFormulario(endereco?: Endereco): void {
    const ref = this.dialog.open(EnderecoFormDialogComponent, { data: { endereco } });
    ref.afterClosed().subscribe(result => {
      if (result) this.carregar();
    });
  }

  deletar(id: string): void {
    this.confirmService.confirmar({
      titulo: 'Remover endereço',
      mensagem: 'Tem certeza que deseja remover este endereço? Vínculos com usuários também serão desfeitos.',
      textoConfirmar: 'Remover',
      destrutivo: true
    }).subscribe(ok => {
      if (!ok) return;
      this.enderecoService.deletar(id).subscribe({
        next: () => {
          this.snackBar.open('Endereço removido!', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: err => this.snackBar.open(err.error?.mensagem ?? err.error?.message ?? 'Erro ao remover', 'Fechar', { duration: 4000 })
      });
    });
  }
}
