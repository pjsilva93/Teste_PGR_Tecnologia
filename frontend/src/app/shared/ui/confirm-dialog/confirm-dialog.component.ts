import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  destrutivo?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="pgr-dialog__header">
      <h2 mat-dialog-title data-testid="titulo-confirmacao">
        <mat-icon class="pgr-confirm__icon" [class.pgr-confirm__icon--warn]="data.destrutivo">
          {{ data.destrutivo ? 'warning' : 'help_outline' }}
        </mat-icon>
        {{ data.titulo }}
      </h2>
    </div>

    <mat-dialog-content class="pgr-dialog__content">
      <p class="pgr-confirm__msg" data-testid="mensagem-confirmacao">{{ data.mensagem }}</p>
    </mat-dialog-content>

    <mat-dialog-actions class="pgr-dialog__actions">
      <button mat-button mat-dialog-close data-testid="botao-cancelar-confirmacao">
        {{ data.textoCancelar ?? 'Cancelar' }}
      </button>
      <button
        mat-flat-button
        [color]="data.destrutivo ? 'warn' : 'primary'"
        class="pgr-dialog__btn-save"
        (click)="confirmar()"
        data-testid="botao-confirmar-confirmacao">
        {{ data.textoConfirmar ?? 'Confirmar' }}
      </button>
    </mat-dialog-actions>
  `,
  styleUrl: './confirm-dialog.component.scss'
})
export class ConfirmDialogComponent {
  constructor(
    public readonly dialogRef: MatDialogRef<ConfirmDialogComponent, boolean>,
    @Inject(MAT_DIALOG_DATA) public readonly data: ConfirmDialogData
  ) {}

  confirmar(): void {
    this.dialogRef.close(true);
  }
}
