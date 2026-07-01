import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { SessionStorageService } from '../../../core/services/session-storage.service';
import { CitasService } from '../../../core/services/citas.service';
import { UiUtilsService } from '../../../core/services/ui-utils.service';
import { Cita } from '../../../shared/models/cita.model';

@Component({
  selector: 'app-confirmacion',
  templateUrl: './confirmacion.page.html',
  styleUrls: ['./confirmacion.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class ConfirmacionPage {
  cita: Cita | null = null;

  constructor(
    private router: Router,
    private sessionStorage: SessionStorageService,
    private citasService: CitasService,
    private uiUtils: UiUtilsService
  ) {
    this.cita = this.sessionStorage.getCita();
    this.guardarCita();
  }

  async guardarCita() {
    if (this.cita && !this.cita.id) {
      try {
        const paciente = this.sessionStorage.getPaciente();
        // Estandarizamos: Usamos el UID de Firebase como identificador principal
        this.cita.paciente_id = paciente?.uid || paciente?.dni || '';

        this.cita = await this.citasService.agendarCita(this.cita);
        this.sessionStorage.setCita(this.cita);

        await this.uiUtils.mostrarToast('¡Cita agendada con éxito!', 'success', 'checkmark-circle-outline');
      } catch (error) {
        await this.uiUtils.mostrarToast('Error al agendar la cita.', 'danger', 'alert-circle-outline');
      }
    }
  }

  volverHome() {
    this.sessionStorage.clearCitaFlow();
    this.router.navigateByUrl('/home', { replaceUrl: true });
  }
}
