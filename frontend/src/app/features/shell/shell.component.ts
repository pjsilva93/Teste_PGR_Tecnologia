import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LogoComponent } from '../../shared/ui/logo/logo.component';
import { AvatarComponent } from '../../shared/ui/avatar/avatar.component';
import {
  IconDashboardComponent, IconUserComponent, IconMapPinComponent,
  IconUsersComponent, IconClockComponent, IconMenuComponent, IconLogoutComponent
} from '../../shared/icons';

@Component({
  selector: 'app-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    LogoComponent, AvatarComponent,
    IconDashboardComponent, IconUserComponent, IconMapPinComponent,
    IconUsersComponent, IconClockComponent, IconMenuComponent, IconLogoutComponent
  ],
  templateUrl: './shell.component.html'
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  readonly drawerOpen = signal(false);

  toggleDrawer() { this.drawerOpen.update(v => !v); }
  fecharDrawer() { this.drawerOpen.set(false); }
  sair() { this.auth.sair(); }
}
