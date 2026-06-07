import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { debounceTime, distinctUntilChanged, filter, finalize, switchMap } from 'rxjs';
import { VinculoService } from '../../../core/services/vinculo.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { EnderecoService } from '../../../core/services/endereco.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { VinculoResposta } from '../../../core/models/vinculo.model';
import { UsuarioBuscaResposta } from '../../../core/models/usuario.model';
import { EnderecoBuscaResposta } from '../../../core/models/endereco.model';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { VinculoFormDialogComponent } from '../form/vinculo-form-dialog.component';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';

@Component({
  selector: 'app-vinculos-lista',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatTableModule, MatPaginatorModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatFormFieldModule, MatInputModule, MatAutocompleteModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatDialogModule,
    PageHeaderComponent, AvatarComponent
  ],
  templateUrl: './vinculos-lista.component.html',
  styleUrl: './vinculos-lista.component.scss'
})
export class VinculosListaComponent implements OnInit {
  private readonly vinculoService = inject(VinculoService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly enderecoService = inject(EnderecoService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  private readonly confirmService = inject(ConfirmService);

  readonly colunas = ['usuario', 'endereco', 'criadoEm', 'acoes'];
  readonly vinculos = signal<VinculoResposta[]>([]);
  readonly total = signal(0);
  readonly carregando = signal(false);

  readonly filtroUsuarioCtrl = new FormControl<string | UsuarioBuscaResposta | null>(null);
  readonly filtroEnderecoCtrl = new FormControl<string | EnderecoBuscaResposta | null>(null);
  readonly usuariosOpcoes = signal<UsuarioBuscaResposta[]>([]);
  readonly enderecosOpcoes = signal<EnderecoBuscaResposta[]>([]);
  readonly carregandoUsuarios = signal(false);
  readonly carregandoEnderecos = signal(false);

  readonly usuarioSelecionado = signal<UsuarioBuscaResposta | null>(null);
  readonly enderecoSelecionado = signal<EnderecoBuscaResposta | null>(null);

  pagina = 0;
  tamanho = 10;

  ngOnInit(): void {
    this.carregar();

    this.filtroUsuarioCtrl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      filter(v => typeof v === 'string' && v.length >= 2),
      switchMap(termo => {
        this.carregandoUsuarios.set(true);
        return this.usuarioService.buscarPorTermo(termo as string).pipe(
          finalize(() => this.carregandoUsuarios.set(false))
        );
      })
    ).subscribe(page => this.usuariosOpcoes.set(page.conteudo));

    this.filtroEnderecoCtrl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      filter(v => typeof v === 'string' && v.length >= 2),
      switchMap(termo => {
        this.carregandoEnderecos.set(true);
        return this.enderecoService.buscarPorTermo(termo as string).pipe(
          finalize(() => this.carregandoEnderecos.set(false))
        );
      })
    ).subscribe(page => this.enderecosOpcoes.set(page.conteudo));
  }

  displayUsuario = (u: UsuarioBuscaResposta | string | null): string => {
    if (!u) return '';
    if (typeof u === 'string') return u;
    return `${u.nome} <${u.email}>`;
  };

  displayEndereco = (e: EnderecoBuscaResposta | string | null): string => {
    if (!e) return '';
    if (typeof e === 'string') return e;
    return e.descricaoCurta;
  };

  onUsuarioSelecionado(ev: MatAutocompleteSelectedEvent): void {
    this.usuarioSelecionado.set(ev.option.value as UsuarioBuscaResposta);
    this.pagina = 0;
    this.carregar();
  }

  onEnderecoSelecionado(ev: MatAutocompleteSelectedEvent): void {
    this.enderecoSelecionado.set(ev.option.value as EnderecoBuscaResposta);
    this.pagina = 0;
    this.carregar();
  }

  limparFiltroUsuario(): void {
    this.filtroUsuarioCtrl.setValue(null);
    this.usuarioSelecionado.set(null);
    this.pagina = 0;
    this.carregar();
  }

  limparFiltroEndereco(): void {
    this.filtroEnderecoCtrl.setValue(null);
    this.enderecoSelecionado.set(null);
    this.pagina = 0;
    this.carregar();
  }

  temFiltro(): boolean {
    return !!this.usuarioSelecionado() || !!this.enderecoSelecionado();
  }

  carregar(): void {
    this.carregando.set(true);
    this.vinculoService.listar({
      pagina: this.pagina,
      tamanho: this.tamanho,
      usuarioId: this.usuarioSelecionado()?.id,
      enderecoId: this.enderecoSelecionado()?.id
    }).subscribe({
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
    const ref = this.dialog.open(VinculoFormDialogComponent, { data: {} });
    ref.afterClosed().subscribe(salvou => { if (salvou) this.carregar(); });
  }

  editar(v: VinculoResposta): void {
    const ref = this.dialog.open(VinculoFormDialogComponent, { data: { vinculo: v } });
    ref.afterClosed().subscribe(salvou => { if (salvou) this.carregar(); });
  }

  remover(v: VinculoResposta): void {
    this.confirmService.confirmar({
      titulo: 'Remover vínculo',
      mensagem: `Tem certeza que deseja remover o vínculo entre "${v.usuarioNome}" e este endereço?`,
      textoConfirmar: 'Remover',
      destrutivo: true
    }).subscribe(ok => {
      if (!ok) return;
      this.vinculoService.remover(v.usuarioId, v.enderecoId).subscribe({
        next: () => {
          this.snackBar.open('Vínculo removido!', 'Fechar', { duration: 3000 });
          this.carregar();
        },
        error: err => this.snackBar.open(err.error?.mensagem ?? err.error?.message ?? 'Erro ao remover', 'Fechar', { duration: 4000 })
      });
    });
  }
}
