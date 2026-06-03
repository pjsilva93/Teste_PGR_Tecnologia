import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../../core/services/auth.service';
import { EnderecoService } from '../../../core/services/endereco.service';
import { Endereco } from '../../../core/models/endereco.model';
import { EnderecoFormDialogComponent } from '../form/endereco-form-dialog.component';

@Component({
  selector: 'app-enderecos-lista',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatDialogModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatCardModule
  ],
  templateUrl: './enderecos-lista.component.html',
  styleUrl: './enderecos-lista.component.scss'
})
export class EnderecosListaComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly enderecoService = inject(EnderecoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly colunas = ['cep', 'logradouro', 'numero', 'cidade', 'estado', 'acoes'];
  readonly enderecos = signal<Endereco[]>([]);
  readonly total = signal(0);
  readonly carregando = signal(false);
  pagina = 0;
  tamanho = 10;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    const usuarioId = this.auth.usuario()!.id;
    this.carregando.set(true);
    this.enderecoService.listar(usuarioId, this.pagina, this.tamanho).subscribe({
      next: page => {
        this.enderecos.set(page.content);
        this.total.set(page.totalElements);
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
    const ref = this.dialog.open(EnderecoFormDialogComponent, {
      width: '600px',
      data: { usuarioId: this.auth.usuario()!.id, endereco }
    });
    ref.afterClosed().subscribe(result => {
      if (result) this.carregar();
    });
  }

  deletar(id: string): void {
    if (!confirm('Confirma exclusão do endereço?')) return;
    const usuarioId = this.auth.usuario()!.id;
    this.enderecoService.deletar(usuarioId, id).subscribe({
      next: () => {
        this.snackBar.open('Endereço removido!', 'Fechar', { duration: 3000 });
        this.carregar();
      },
      error: err => this.snackBar.open(err.error?.message ?? 'Erro ao remover', 'Fechar', { duration: 4000 })
    });
  }
}
