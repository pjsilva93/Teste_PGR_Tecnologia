import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../../core/services/usuario.service';
import { Usuario } from '../../../core/models/usuario.model';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';
import { SearchToolbarComponent } from '../../../shared/ui/search-toolbar/search-toolbar.component';
import { PaginationComponent } from '../../../shared/ui/pagination/pagination.component';
import { IconTrashComponent } from '../../../shared/icons';

@Component({
  selector: 'app-usuarios-lista',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, PageHeaderComponent, AvatarComponent,
    SearchToolbarComponent, PaginationComponent,
    IconTrashComponent
  ],
  templateUrl: './usuarios-lista.component.html'
})
export class UsuariosListaComponent implements OnInit {
  private readonly service = inject(UsuarioService);

  readonly usuarios = signal<Usuario[]>([]);
  readonly carregando = signal(true);
  readonly busca = signal('');
  readonly page = signal(0);
  readonly tamanho = 10;
  readonly total = signal(0);

  readonly filtrados = computed(() => {
    const q = this.busca().toLowerCase().trim();
    if (!q) return this.usuarios();
    return this.usuarios().filter(u =>
      u.nome.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.service.listar(this.page(), this.tamanho).subscribe({
      next: (resp) => {
        this.usuarios.set(resp.conteudo ?? []);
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

  deletar(id: string, nome: string) {
    if (!confirm(`Excluir ${nome}? Esta ação não pode ser desfeita.`)) return;
    this.service.deletar(id).subscribe({ next: () => this.carregar() });
  }

  aindaNaoImplementado() {
    alert('Criação de usuário via admin ainda não está implementada.');
  }
}
