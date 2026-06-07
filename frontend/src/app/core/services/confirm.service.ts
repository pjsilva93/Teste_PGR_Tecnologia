import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import {
  ConfirmDialogComponent,
  ConfirmDialogData
} from '../../shared/ui/confirm-dialog/confirm-dialog.component';

/**
 * Substituto Material para o `confirm()` nativo do browser.
 * Emite `true` quando o usuário confirma; `false` quando cancela ou fecha.
 */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly dialog = inject(MatDialog);

  confirmar(data: ConfirmDialogData): Observable<boolean> {
    return new Observable<boolean>(subscriber => {
      const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
        ConfirmDialogComponent,
        { data, width: '440px' }
      );
      const sub = ref.afterClosed().subscribe(result => {
        subscriber.next(result === true);
        subscriber.complete();
      });
      return () => sub.unsubscribe();
    });
  }
}
