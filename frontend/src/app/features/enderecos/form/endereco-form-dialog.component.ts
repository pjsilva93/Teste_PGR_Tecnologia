import { ChangeDetectionStrategy, Component, inject, signal, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { debounceTime, distinctUntilChanged, filter, switchMap } from 'rxjs';
import { EnderecoService } from '../../../core/services/endereco.service';
import { Endereco } from '../../../core/models/endereco.model';
import { IconXComponent } from '../../../shared/icons';

@Component({
  selector: 'app-endereco-form-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, IconXComponent],
  templateUrl: './endereco-form-dialog.component.html'
})
export class EnderecoFormDialogComponent implements OnInit {
  private readonly enderecoService = inject(EnderecoService);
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
  readonly erro = signal<string | null>(null);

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
      error: () => this.buscandoCep.set(false)
    });
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.salvando.set(true);
    this.erro.set(null);
    const raw = this.form.getRawValue();
    const payload = Object.fromEntries(
      Object.entries(raw).map(([k, v]) => [k, v ?? undefined])
    ) as Record<string, string | undefined>;

    const obs = this.isEdicao()
      ? this.enderecoService.atualizar(this.data.endereco!.id, payload)
      : this.enderecoService.criar(payload as any);

    obs.subscribe({
      next: () => {
        this.dialogRef.close(true);
      },
      error: err => {
        this.erro.set(err?.error?.mensagem ?? err?.error?.message ?? 'Erro ao salvar');
        this.salvando.set(false);
      }
    });
  }
}
