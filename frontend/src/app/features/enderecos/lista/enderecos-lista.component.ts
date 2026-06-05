import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Dialog } from '@angular/cdk/dialog';
import { AuthService } from '../../../core/services/auth.service';
import { EnderecoService } from '../../../core/services/endereco.service';
import { Endereco } from '../../../core/models/endereco.model';
import { EnderecoFormDialogComponent } from '../form/endereco-form-dialog.component';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { SearchToolbarComponent } from '../../../shared/ui/search-toolbar/search-toolbar.component';
import { PaginationComponent } from '../../../shared/ui/pagination/pagination.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { IconTrashComponent, IconEditComponent, IconMapPinComponent } from '../../../shared/icons';

@Component({
  selector: 'app-enderecos-lista',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    PageHeaderComponent,
    SearchToolbarComponent,
    PaginationComponent,
    EmptyStateComponent,
    IconTrashComponent,
    IconEditComponent,
    IconMapPinComponent,
  ],
  templateUrl: './enderecos-lista.component.html',
})
export class EnderecosListaComponent implements OnInit {
  private readonly service = inject(EnderecoService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(Dialog);

  readonly enderecos = signal<Endereco[]>([]);
  readonly carregando = signal(true);
  readonly busca = signal('');
  readonly page = signal(0);
  readonly tamanho = 10;
  readonly total = signal(0);

  readonly filtrados = computed(() => {
    const q = this.busca().toLowerCase().trim();
    if (!q) return this.enderecos();
    return this.enderecos().filter(
      (e) =>
        (e.logradouro ?? '').toLowerCase().includes(q) ||
        (e.cidade ?? '').toLowerCase().includes(q) ||
        (e.cep ?? '').includes(q),
    );
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.service.listar(this.page(), this.tamanho).subscribe({
      next: (resp) => {
        this.enderecos.set(resp.conteudo ?? []);
        this.total.set(resp.totalElementos ?? 0);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }

  mudarPagina(n: number): void {
    this.page.set(n);
    this.carregar();
  }

  abrirFormulario(endereco?: Endereco): void {
    const ref = this.dialog.open<boolean>(EnderecoFormDialogComponent, {
      data: { usuarioId: this.auth.usuario()?.id, endereco },
      panelClass: 'pgr-dialog-pane',
    });
    ref.closed.subscribe((r) => {
      if (r) this.carregar();
    });
  }

  deletar(id: string): void {
    if (!confirm('Excluir este endereço?')) return;
    this.service.deletar(id).subscribe({ next: () => this.carregar() });
  }
}
