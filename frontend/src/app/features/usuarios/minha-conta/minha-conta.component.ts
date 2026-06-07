import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../core/services/auth.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';

function senhasIguais(ctrl: AbstractControl): ValidationErrors | null {
  const nova = ctrl.get('novaSenha')?.value;
  const conf = ctrl.get('confirmacao')?.value;
  if (!nova && !conf) return null;
  return nova === conf ? null : { senhasDiferentes: true };
}

@Component({
  selector: 'app-minha-conta',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatSnackBarModule, MatProgressSpinnerModule,
    MatChipsModule, MatDividerModule,
    PageHeaderComponent, AvatarComponent
  ],
  templateUrl: './minha-conta.component.html',
  styleUrl: './minha-conta.component.scss'
})
export class MinhaContaComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]]
  });

  readonly senhaForm = this.fb.group(
    {
      novaSenha: ['', [Validators.required, Validators.minLength(8)]],
      confirmacao: ['', [Validators.required]]
    },
    { validators: senhasIguais }
  );

  readonly carregando = signal(false);
  readonly alterandoSenha = signal(false);

  get usuario() { return this.auth.usuario(); }

  ngOnInit(): void {
    const u = this.auth.usuario();
    if (u) {
      this.form.patchValue({ nome: u.nome, email: u.email });
    }
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.carregando.set(true);
    const { nome, email } = this.form.getRawValue();
    this.usuarioService.atualizarProprio({ nome: nome!, email: email! }).subscribe({
      next: () => {
        this.snackBar.open('Dados atualizados com sucesso!', 'Fechar', { duration: 3000 });
        this.carregando.set(false);
      },
      error: err => {
        this.snackBar.open(err.error?.mensagem ?? err.error?.message ?? 'Erro ao atualizar', 'Fechar', { duration: 4000 });
        this.carregando.set(false);
      }
    });
  }

  alterarSenha(): void {
    if (this.senhaForm.invalid) return;
    this.alterandoSenha.set(true);
    const { novaSenha } = this.senhaForm.getRawValue();
    this.usuarioService.atualizarProprio({ senha: novaSenha! }).subscribe({
      next: () => {
        this.snackBar.open('Senha alterada com sucesso!', 'Fechar', { duration: 3000 });
        this.senhaForm.reset();
        this.alterandoSenha.set(false);
      },
      error: err => {
        this.snackBar.open(err.error?.mensagem ?? err.error?.message ?? 'Erro ao alterar senha', 'Fechar', { duration: 4000 });
        this.alterandoSenha.set(false);
      }
    });
  }
}
