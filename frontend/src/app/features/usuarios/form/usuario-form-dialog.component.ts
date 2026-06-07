import { Component, inject, signal, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { UsuarioService } from '../../../core/services/usuario.service';
import { Usuario, Papel } from '../../../core/models/usuario.model';

@Component({
  selector: 'app-usuario-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule
  ],
  templateUrl: './usuario-form-dialog.component.html',
  styleUrl: './usuario-form-dialog.component.scss'
})
export class UsuarioFormDialogComponent implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly fb = inject(FormBuilder);
  readonly dialogRef = inject(MatDialogRef<UsuarioFormDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) readonly data: { usuario?: Usuario }) {}

  readonly papeis: Papel[] = ['ADMIN', 'USER'];

  readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(8)]],
    papel: ['USER' as Papel, Validators.required]
  });

  readonly salvando = signal(false);
  readonly isEdicao = signal(false);

  ngOnInit(): void {
    if (this.data.usuario) {
      this.isEdicao.set(true);
      const u = this.data.usuario;
      this.form.patchValue({ nome: u.nome, email: u.email, papel: u.papel });
      // Em edição, a senha é opcional — só envia se for preenchida; mínimo 8 quando vier.
      this.form.get('senha')!.setValidators([Validators.minLength(8)]);
      this.form.get('senha')!.updateValueAndValidity();
    }
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.salvando.set(true);
    const raw = this.form.getRawValue();

    const obs = this.isEdicao()
      ? this.usuarioService.atualizar(this.data.usuario!.id, {
          nome: raw.nome ?? undefined,
          email: raw.email ?? undefined,
          papel: raw.papel ?? undefined,
          senha: raw.senha ? raw.senha : undefined
        })
      : this.usuarioService.criar({
          nome: raw.nome!,
          email: raw.email!,
          senha: raw.senha!,
          papel: raw.papel ?? 'USER'
        });

    obs.subscribe({
      next: () => {
        this.snackBar.open('Usuário salvo!', 'Fechar', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: err => {
        this.snackBar.open(err.error?.mensagem ?? err.error?.message ?? 'Erro ao salvar', 'Fechar', { duration: 4000 });
        this.salvando.set(false);
      }
    });
  }
}
