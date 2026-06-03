import { Routes } from '@angular/router';
import { authGuard, adminGuard, publicGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/app/dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./features/autenticacao/login/login.component').then(m => m.LoginComponent),
    canActivate: [publicGuard]
  },
  {
    path: 'cadastro',
    loadComponent: () => import('./features/autenticacao/cadastro/cadastro.component').then(m => m.CadastroComponent),
    canActivate: [publicGuard]
  },
  {
    path: 'app',
    loadComponent: () => import('./features/shell/shell.component').then(m => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'minha-conta',
        loadComponent: () => import('./features/usuarios/minha-conta/minha-conta.component').then(m => m.MinhaContaComponent)
      },
      {
        path: 'enderecos',
        loadComponent: () => import('./features/enderecos/lista/enderecos-lista.component').then(m => m.EnderecosListaComponent)
      },
      {
        path: 'usuarios',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/usuarios/lista/usuarios-lista.component').then(m => m.UsuariosListaComponent)
      },
      {
        path: 'auditoria',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/auditoria/auditoria.component').then(m => m.AuditoriaComponent)
      }
    ]
  },
  { path: '**', redirectTo: '/app/dashboard' }
];
