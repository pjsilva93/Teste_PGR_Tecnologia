import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LogoComponent } from '../../../shared/ui/logo/logo.component';
import { IconEyeComponent, IconEyeOffComponent, IconCheckComponent } from '../../../shared/icons';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LogoComponent, IconEyeComponent, IconEyeOffComponent, IconCheckComponent],
  templateUrl: './cadastro.component.html'
})
export class CadastroComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(8)]],
    confirmar: ['', [Validators.required]]
  });
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);
  readonly mostrarSenha = signal(false);

  readonly senha = computed(() => this.form.get('senha')?.value ?? '');
  readonly temMaiuscula = computed(() => /[A-Z]/.test(this.senha()));
  readonly temMinuscula = computed(() => /[a-z]/.test(this.senha()));
  readonly temEspecial = computed(() => /[^A-Za-z0-9]/.test(this.senha()));
  readonly tem8Chars = computed(() => this.senha().length >= 8);
  readonly senhaForte = computed(() => this.temMaiuscula() && this.temMinuscula() && this.temEspecial() && this.tem8Chars());
  readonly senhasIguais = computed(() => this.senha() === (this.form.get('confirmar')?.value ?? ''));

  cadastrar(): void {
    if (this.form.invalid || !this.senhaForte() || !this.senhasIguais()) return;
    this.carregando.set(true);
    this.erro.set(null);
    const { nome, email, senha } = this.form.getRawValue();
    this.auth.cadastrar({ nome: nome!, email: email!, senha: senha! }).subscribe({
      next: () => this.router.navigateByUrl('/app/dashboard'),
      error: (err) => {
        this.erro.set(err?.error?.mensagem ?? err?.error?.message ?? 'Não foi possível cadastrar.');
        this.carregando.set(false);
      }
    });
  }
}
