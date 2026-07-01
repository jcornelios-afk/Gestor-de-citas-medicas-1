import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { Notificacion } from '../../shared/models/notificacion.model';
import { NotificacionesService } from '../../core/services/notificaciones.service';
import { SessionStorageService } from '../../core/services/session-storage.service';
import { UiUtilsService } from '../../core/services/ui-utils.service';

@Component({
  selector: 'app-notificaciones',
  templateUrl: './notificaciones.page.html',
  styleUrls: ['./notificaciones.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class NotificacionesPage implements OnInit {
  notificaciones: Notificacion[] = [];
  isLoading = true;

  constructor(
    private router: Router,
    private notificacionesService: NotificacionesService,
    private sessionStorage: SessionStorageService,
    private uiUtils: UiUtilsService
  ) {}

  async ngOnInit() {
    // Ya no es necesario cargar aquí
  }

  async ionViewWillEnter() {
    await this.cargarNotificaciones();
  }

  async cargarNotificaciones() {
    this.isLoading = true;
    const paciente = this.sessionStorage.getPaciente();
    const idPaciente = paciente?.uid || paciente?.dni;

    if (idPaciente) {
      this.notificaciones = await this.notificacionesService.getNotificaciones(idPaciente);
    }
    this.isLoading = false;
  }

  async marcarLeida(notificacion: Notificacion) {
    if (notificacion.id && !notificacion.leida) {
      notificacion.leida = true;
      await this.notificacionesService.marcarComoLeida(notificacion.id);
    }
  }

  async marcarTodasComoLeidas() {
    const paciente = this.sessionStorage.getPaciente();
    const idPaciente = paciente?.uid || paciente?.dni;

    if (idPaciente) {
      await this.notificacionesService.marcarTodasComoLeidas(idPaciente);
      this.notificaciones.forEach(n => n.leida = true);
      await this.uiUtils.mostrarToast('Todas las notificaciones marcadas como leídas.', 'success', 'checkmark-done-outline');
    }
  }

  formatFecha(fecha: any): string {
    if (!fecha) return '';
    const date = fecha.toDate ? fecha.toDate() : new Date(fecha);
    const ahora = new Date();
    const difMs = ahora.getTime() - date.getTime();
    const difMin = Math.floor(difMs / 60000);
    const difHoras = Math.floor(difMin / 60);
    const difDias = Math.floor(difHoras / 24);

    if (difMin < 1) return 'Ahora mismo';
    if (difMin < 60) return `Hace ${difMin} min`;
    if (difHoras < 24) return `Hace ${difHoras} horas`;
    if (difDias === 1) return 'Ayer';
    return `Hace ${difDias} días`;
  }

  volver() {
    this.router.navigate(['/home']);
  }
}
