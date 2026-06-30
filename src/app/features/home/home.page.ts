import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CitasService } from '../../core/services/citas.service';
import { NotificacionesService } from '../../core/services/notificaciones.service';
import { SessionStorageService } from '../../core/services/session-storage.service';
import { Cita } from '../../shared/models/cita.model';
import { Paciente } from '../../shared/models/paciente.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class HomePage implements OnInit, OnDestroy {
  paciente: Paciente | null = null;
  proximaCita: Cita | null = null;
  isLoading: boolean = true;
  hayNotificacionesNuevas: boolean = false;
  private userSub: Subscription | null = null;

  constructor(
    private router: Router,
    private authService: AuthService,
    private citasService: CitasService,
    private notificacionesService: NotificacionesService,
    private sessionStorage: SessionStorageService
  ) {}

  async ngOnInit() {
    this.userSub = this.authService.usuario$.subscribe(user => {
      this.paciente = user;
      if (user) {
        this.cargarHome(user);
      }
    });
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
  }

  async ionViewWillEnter() {
    if (this.paciente) {
      await this.cargarHome(this.paciente);
    }
  }

  private async cargarHome(paciente: Paciente) {
    this.isLoading = true;

    // Usamos el UID si está disponible, si no el DNI (para compatibilidad)
    const idPaciente = paciente.uid || paciente.dni;

    if (idPaciente) {
      const [proximaCita, tieneNuevas] = await Promise.all([
        this.citasService.getProximaCita(idPaciente),
        this.notificacionesService.tieneNotificacionesPendientes(idPaciente)
      ]);

      this.proximaCita = proximaCita;
      this.hayNotificacionesNuevas = tieneNuevas;
    }
    this.isLoading = false;
  }

  irAgendarCita() {
    this.router.navigate(['/especialidades']);
  }

  irHistorial() {
    this.router.navigate(['/historial']);
  }

  irGestionarCita() {
    if (this.proximaCita) {
      this.sessionStorage.setCita(this.proximaCita);
    }
    this.router.navigate(['/gestionar-cita']);
  }

  irPerfil() {
    this.router.navigate(['/perfil']);
  }

  irNotificaciones() {
    this.router.navigate(['/notificaciones']);
  }
}
