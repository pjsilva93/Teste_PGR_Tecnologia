import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UsuarioService } from '../../../core/services/usuario.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { Usuario } from '../../../core/models/usuario.model';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';
import { UsuarioFormDialogComponent } from '../form/usuario-form-dialog.component';

@Component({
  selector: 'app-usuarios-lista',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatChipsModule, MatSnackBarModule, MatProgressSpinnerModule,
    MatDialogModule,
    PageHeaderComponent, AvatarComponent
  ],
  templateUrl: './usuarios-lista.component.html',
  styleUrl: './usuarios-lista.component.scss'
})
export class UsuariosListaComponent implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  private readonly confirmService = inject(ConfirmService);

  readonly colunas = ['nome', 'email', 'papel', 'ativo', 'criadoEm', 'acoes'];
  readonly usuarios = signal<Usuario[]>([]);
  readonly total = signal(0);
  readonly carregando = signal(false);
  pagina = 0;
  tamanho = 10;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.usuarioService.listar(this.pagina, this.tamanho).subscribe({
      next: page => {
        this.usuarios.set(page.conteudo);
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
    const ref = this.dialog.open(UsuarioFormDialogComponent, { data: {} });
    ref.afterClosed().subscribe(salvou => { if (salvou) this.carregar(); });
  }

  editar(usuario: Usuario): void {
    const ref = this.dialog.open(UsuarioFormDialogComponent, { data: { usuario } });
    ref.afterClosed().subscribe(salvou => { if (salvou) this.carregar(); });
  }

  deletar(id: string, nome: string): void {
    this.confirmService.confirmar({
      titulo: 'Remover usuário',
      mensagem: `Tem certeza que deseja remover "${nome}"? Esta ação não pode ser desfeita.`,
      textoConfirmar: 'Remover',
      destrutivo: true
    }).subscribe(ok => {
      if (!ok) return;
      this.usuarioService.deletar(id).subscribe({
        next: () => {
          this.snackBar.open('Usuário removido!', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: err => this.snackBar.open(err.error?.mensagem ?? err.error?.message ?? 'Erro ao remover', 'Fechar', { duration: 4000 })
      });
    });
  }
}
