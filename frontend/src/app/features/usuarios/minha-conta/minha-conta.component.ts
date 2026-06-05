import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';

@Component({
  selector: 'app-minha-conta',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, PageHeaderComponent, AvatarComponent],
  templateUrl: './minha-conta.component.html'
})
export class MinhaContaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly service = inject(UsuarioService);

  readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]]
  });
  readonly carregando = signal(false);
  readonly mensagem = signal<string | null>(null);
  readonly sucesso = signal(false);

  ngOnInit() {
    const u = this.auth.usuario();
    if (u) this.form.patchValue({ nome: u.nome, email: u.email });
  }

  salvar() {
    if (this.form.invalid) return;
    const id = this.auth.usuario()?.id;
    if (!id) return;
    this.carregando.set(true);
    this.mensagem.set(null);
    const { nome, email } = this.form.getRawValue();
    this.service.atualizarProprio({ nome: nome!, email: email! }).subscribe({
      next: () => {
        this.carregando.set(false);
        this.sucesso.set(true);
        this.mensagem.set('Dados atualizados com sucesso.');
      },
      error: (err) => {
        this.carregando.set(false);
        this.sucesso.set(false);
        this.mensagem.set(err?.error?.message ?? 'Erro ao salvar.');
      }
    });
  }

  get usuario() { return this.auth.usuario(); }
}
