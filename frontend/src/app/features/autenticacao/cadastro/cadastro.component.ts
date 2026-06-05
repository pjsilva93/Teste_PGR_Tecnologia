import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';
import { LogoComponent } from '../../../shared/ui/logo/logo.component';
import { MatDividerModule } from '@angular/material/divider';

function senhaForteValidator(control: AbstractControl) {
  const v = control.value ?? '';
  if (!v) return null;
  if (v.length < 8) return { fraca: 'Mínimo 8 caracteres' };
  if (!/[A-Z]/.test(v)) return { fraca: 'Precisa de 1 letra maiúscula' };
  if (!/[a-z]/.test(v)) return { fraca: 'Precisa de 1 letra minúscula' };
  if (!/[^A-Za-z0-9]/.test(v)) return { fraca: 'Precisa de 1 caractere especial' };
  return null;
}

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    LogoComponent, MatDividerModule
  ],
  templateUrl: './cadastro.component.html',
  styleUrl: './cadastro.component.scss'
})
export class CadastroComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, senhaForteValidator]]
  });

  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);
  readonly mostrarSenha = signal(false);

  cadastrar(): void {
    if (this.form.invalid) return;
    this.carregando.set(true);
    this.erro.set(null);
    const { nome, email, senha } = this.form.getRawValue();
    this.auth.cadastrar({ nome: nome!, email: email!, senha: senha! }).subscribe({
      next: () => this.router.navigate(['/app/dashboard']),
      error: err => {
        this.erro.set(err.error?.mensagem ?? err.error?.message ?? 'Erro ao cadastrar');
        this.carregando.set(false);
      }
    });
  }
}
