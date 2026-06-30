import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () => import('./features/auth/login/login-routing.module').then(m => m.LoginPageRoutingModule)
  },
  {
    path: 'especialidades',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/citas/especialidades/especialidades.page').then(m => m.EspecialidadesPage)
  },
  {
    path: 'home',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/home/home.page').then(m => m.HomePage)
  },
  {
    path: 'medicos',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/citas/medicos/medicos.page').then(m => m.MedicosPage)
  },
  {
    path: 'horario',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/citas/horario/horario.page').then(m => m.HorarioPage)
  },
  {
    path: 'confirmacion',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/citas/confirmacion/confirmacion.page').then(m => m.ConfirmacionPage)
  },
  {
    path: 'gestionar-cita',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/citas/gestionar-cita/gestionar-cita.page').then(m => m.GestionarCitaPage)
  },
  {
    path: 'detalle-cita',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/citas/detalle-cita/detalle-cita.page').then(m => m.DetalleCitaPage)
  },
  {
    path: 'perfil',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/perfil/perfil.page').then(m => m.PerfilPage)
  },
  {
    path: 'historial',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/citas/historial/historial.page').then(m => m.HistorialPage)
  },
  {
    path: 'notificaciones',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/notificaciones/notificaciones.page').then(m => m.NotificacionesPage)
  },
  {
  path: 'registro',
  loadComponent: () => import('./features/auth/registro/registro.page').then(m => m.RegistroPage)
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
