import { Component, inject, signal, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged, filter, finalize, switchMap } from 'rxjs';
import { UsuarioService } from '../../../core/services/usuario.service';
import { EnderecoService } from '../../../core/services/endereco.service';
import { VinculoService } from '../../../core/services/vinculo.service';
import { UsuarioBuscaResposta } from '../../../core/models/usuario.model';
import { EnderecoBuscaResposta } from '../../../core/models/endereco.model';
import { VinculoResposta } from '../../../core/models/vinculo.model';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';

interface VinculoFormData {
  vinculo?: VinculoResposta;
}

@Component({
  selector: 'app-vinculo-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatAutocompleteModule,
    MatButtonModule, MatIconModule, MatChipsModule,
    MatProgressSpinnerModule, MatSnackBarModule,
    AvatarComponent
  ],
  templateUrl: './vinculo-form-dialog.component.html',
  styleUrl: './vinculo-form-dialog.component.scss'
})
export class VinculoFormDialogComponent implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly enderecoService = inject(EnderecoService);
  private readonly vinculoService = inject(VinculoService);
  private readonly snackBar = inject(MatSnackBar);
  readonly dialogRef = inject(MatDialogRef<VinculoFormDialogComponent>);

  readonly isEdicao = signal(false);

  readonly usuarioControl = new FormControl<string | UsuarioBuscaResposta | null>(
    null,
    { nonNullable: false, validators: [Validators.required] }
  );
  readonly enderecoControl = new FormControl<string | EnderecoBuscaResposta | null>(
    null,
    { nonNullable: false, validators: [Validators.required] }
  );

  readonly usuariosFiltrados = signal<UsuarioBuscaResposta[]>([]);
  readonly enderecosFiltrados = signal<EnderecoBuscaResposta[]>([]);
  readonly carregandoUsuarios = signal(false);
  readonly carregandoEnderecos = signal(false);
  readonly salvando = signal(false);

  constructor(@Inject(MAT_DIALOG_DATA) readonly data: VinculoFormData = {}) {}

  ngOnInit(): void {
    if (this.data.vinculo) {
      this.isEdicao.set(true);
      const v = this.data.vinculo;
      this.usuarioControl.setValue({ id: v.usuarioId, nome: v.usuarioNome, email: v.usuarioEmail });
      this.usuarioControl.disable();
      this.enderecoControl.setValue({ id: v.enderecoId, descricaoCurta: v.enderecoResumo });
    }

    this.usuarioControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      filter(v => typeof v === 'string' && v.length >= 2),
      switchMap(termo => {
        this.carregandoUsuarios.set(true);
        return this.usuarioService.buscarPorTermo(termo as string).pipe(
          finalize(() => this.carregandoUsuarios.set(false))
        );
      })
    ).subscribe(page => this.usuariosFiltrados.set(page.conteudo));

    this.enderecoControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      filter(v => typeof v === 'string' && v.length >= 2),
      switchMap(termo => {
        this.carregandoEnderecos.set(true);
        return this.enderecoService.buscarPorTermo(termo as string).pipe(
          finalize(() => this.carregandoEnderecos.set(false))
        );
      })
    ).subscribe(page => this.enderecosFiltrados.set(page.conteudo));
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

  podeSalvar(): boolean {
    if (this.salvando()) return false;
    const u = this.usuarioControl.value;
    const e = this.enderecoControl.value;
    const usuarioOk = !!u && typeof u !== 'string';
    const enderecoOk = !!e && typeof e !== 'string';
    if (!usuarioOk || !enderecoOk) return false;
    if (this.isEdicao()) {
      const novoEnderecoId = (e as EnderecoBuscaResposta).id;
      return novoEnderecoId !== this.data.vinculo!.enderecoId;
    }
    return true;
  }

  salvar(): void {
    if (!this.podeSalvar()) return;
    const u = this.usuarioControl.value as UsuarioBuscaResposta;
    const e = this.enderecoControl.value as EnderecoBuscaResposta;
    this.salvando.set(true);

    if (this.isEdicao()) {
      const antigo = this.data.vinculo!;
      this.vinculoService.criar({ usuarioId: antigo.usuarioId, enderecoId: e.id }).subscribe({
        next: () => {
          this.vinculoService.remover(antigo.usuarioId, antigo.enderecoId).subscribe({
            next: () => {
              this.snackBar.open('Vínculo atualizado!', 'Fechar', { duration: 3000 });
              this.dialogRef.close(true);
            },
            error: err => {
              this.snackBar.open(
                `Novo vínculo criado, mas o antigo permanece. ${err.error?.mensagem ?? ''}`.trim(),
                'Fechar',
                { duration: 5000 }
              );
              this.salvando.set(false);
              this.dialogRef.close(true);
            }
          });
        },
        error: err => {
          this.snackBar.open(err.error?.mensagem ?? err.error?.message ?? 'Erro ao atualizar vínculo', 'Fechar', { duration: 4000 });
          this.salvando.set(false);
        }
      });
      return;
    }

    this.vinculoService.criar({ usuarioId: u.id, enderecoId: e.id }).subscribe({
      next: () => {
        this.snackBar.open('Vínculo criado!', 'Fechar', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: err => {
        this.snackBar.open(err.error?.mensagem ?? err.error?.message ?? 'Erro ao vincular', 'Fechar', { duration: 4000 });
        this.salvando.set(false);
      }
    });
  }
}
