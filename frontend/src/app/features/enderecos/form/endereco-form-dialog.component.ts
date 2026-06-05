import { Component, inject, signal, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged, filter, switchMap } from 'rxjs';
import { EnderecoService } from '../../../core/services/endereco.service';
import { Endereco } from '../../../core/models/endereco.model';

@Component({
  selector: 'app-endereco-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule
  ],
  templateUrl: './endereco-form-dialog.component.html',
  styleUrl: './endereco-form-dialog.component.scss'
})
export class EnderecoFormDialogComponent implements OnInit {
  private readonly enderecoService = inject(EnderecoService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly fb = inject(FormBuilder);
  readonly dialogRef = inject(MatDialogRef<EnderecoFormDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) readonly data: { endereco?: Endereco }) {}

  readonly form = this.fb.group({
    cep: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    logradouro: ['', Validators.required],
    numero: [''],
    complemento: [''],
    bairro: [''],
    cidade: ['', Validators.required],
    estado: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]]
  });

  readonly salvando = signal(false);
  readonly buscandoCep = signal(false);
  readonly isEdicao = signal(false);

  ngOnInit(): void {
    if (this.data.endereco) {
      this.isEdicao.set(true);
      const e = this.data.endereco;
      this.form.patchValue({
        cep: e.cep, logradouro: e.logradouro, numero: e.numero,
        complemento: e.complemento, bairro: e.bairro, cidade: e.cidade, estado: e.estado
      });
    }

    this.form.get('cep')!.valueChanges.pipe(
      debounceTime(600),
      distinctUntilChanged(),
      filter(v => /^\d{8}$/.test(v ?? '')),
      switchMap(v => {
        this.buscandoCep.set(true);
        return this.enderecoService.consultarCep(v!);
      })
    ).subscribe({
      next: via => {
        this.buscandoCep.set(false);
        this.form.patchValue({
          logradouro: via.logradouro || this.form.value.logradouro,
          bairro: via.bairro || this.form.value.bairro,
          cidade: via.localidade || this.form.value.cidade,
          estado: via.uf || this.form.value.estado
        });
      },
      error: () => {
        this.buscandoCep.set(false);
        this.snackBar.open('CEP não encontrado', 'Fechar', { duration: 4000 });
      }
    });
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.salvando.set(true);
    const raw = this.form.getRawValue();
    const payload = Object.fromEntries(
      Object.entries(raw).map(([k, v]) => [k, v ?? undefined])
    ) as Record<string, string | undefined>;
    const obs = this.isEdicao()
      ? this.enderecoService.atualizar(this.data.endereco!.id, payload)
      : this.enderecoService.criar(payload as any);

    obs.subscribe({
      next: () => {
        this.snackBar.open('Endereço salvo!', 'Fechar', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: err => {
        this.snackBar.open(err.error?.mensagem ?? err.error?.message ?? 'Erro ao salvar', 'Fechar', { duration: 4000 });
        this.salvando.set(false);
      }
    });
  }
}
