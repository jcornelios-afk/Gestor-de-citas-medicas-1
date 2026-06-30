import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { CitasService } from '../../../core/services/citas.service';
import { SessionStorageService } from '../../../core/services/session-storage.service';
import { UiUtilsService } from '../../../core/services/ui-utils.service';
import { Cita } from '../../../shared/models/cita.model';

@Component({
  selector: 'app-gestionar-cita',
  templateUrl: './gestionar-cita.page.html',
  styleUrls: ['./gestionar-cita.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class GestionarCitaPage {
  cita: Cita | null = null;
  modoReprogramar = false;
  guardando = false;
  cargandoHoras = false;
  mensaje = '';

  diasSemana = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  diasNumeros = [1, 2, 3, 4, 5, 6, 7];
  mesActual = '';
  mesIndex = 0;
  anioActual = 0;
  diaSeleccionado: number | null = null;
  horaSeleccionada = '';
  horasOcupadas: string[] = [];

  horas = ['08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'];

  constructor(
    private router: Router,
    private citasService: CitasService,
    private sessionStorage: SessionStorageService,
    private uiUtils: UiUtilsService
  ) {
    this.cita = this.sessionStorage.getCita();
    this.diaSeleccionado = this.cita?.dia ?? null;
    this.horaSeleccionada = this.cita?.hora ?? '';

    const ahora = new Date();
    this.mesIndex = this.cita?.mes_index ?? ahora.getMonth();
    this.anioActual = this.cita?.anio ?? ahora.getFullYear();
    this.actualizarMesActual();
  }

  private actualizarMesActual() {
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    this.mesActual = meses[this.mesIndex] + ' ' + this.anioActual;
  }

  volver() {
    this.router.navigate(['/home']);
  }

  async seleccionarDia(dia: number) {
    this.diaSeleccionado = dia;
    this.horaSeleccionada = '';
    await this.cargarHorasOcupadas();
  }

  seleccionarHora(hora: string) {
    if (this.esHoraNoDisponible(hora)) return;
    this.horaSeleccionada = hora;
  }

  async mostrarReprogramacion() {
    this.mensaje = '';
    this.modoReprogramar = true;
    await this.cargarHorasOcupadas();
  }

  async cargarHorasOcupadas() {
    if (!this.cita?.medico_id || !this.diaSeleccionado) {
      this.horasOcupadas = [];
      return;
    }

    this.cargandoHoras = true;
    this.horasOcupadas = await this.citasService.getHorasOcupadas(
      this.cita.medico_id,
      this.diaSeleccionado,
      this.mesIndex,
      this.anioActual
    );
    this.cargandoHoras = false;
  }

  esCitaActual(hora: string): boolean {
    return this.cita?.dia === this.diaSeleccionado &&
      this.cita?.mes_index === this.mesIndex &&
      this.cita?.anio === this.anioActual &&
      this.cita?.hora === hora;
  }

  esHoraOcupada(hora: string): boolean {
    return this.horasOcupadas.includes(hora) || this.esCitaActual(hora);
  }

  esHoraPasada(hora: string): boolean {
    if (!this.diaSeleccionado) return false;

    const fechaHora = this.crearFechaDesdeSeleccion(this.diaSeleccionado, hora);
    return fechaHora.getTime() <= new Date().getTime();
  }

  esHoraNoDisponible(hora: string): boolean {
    return this.esHoraOcupada(hora) || this.esHoraPasada(hora);
  }

  private crearFechaDesdeSeleccion(dia: number, hora: string): Date {
    const [horaTexto, meridiano] = hora.split(' ');
    const [horaBaseTexto, minutosTexto] = horaTexto.split(':');
    let hora24 = Number(horaBaseTexto);

    if (meridiano === 'PM' && hora24 !== 12) hora24 += 12;
    if (meridiano === 'AM' && hora24 === 12) hora24 = 0;

    return new Date(this.anioActual, this.mesIndex, dia, hora24, Number(minutosTexto));
  }

  tieneCambios(): boolean {
    return Boolean(
      this.cita &&
      this.diaSeleccionado &&
      this.horaSeleccionada &&
      (this.cita.dia !== this.diaSeleccionado ||
        this.cita.mes_index !== this.mesIndex ||
        this.cita.anio !== this.anioActual ||
        this.cita.hora !== this.horaSeleccionada)
    );
  }

  async cancelarCita() {
    if (!this.cita || this.guardando) return;

    this.guardando = true;
    this.mensaje = '';

    try {
      this.cita = await this.citasService.cancelarCita(this.cita);
      this.sessionStorage.setCita(this.cita);
      await this.uiUtils.mostrarToast('Cita cancelada correctamente.', 'warning', 'close-circle-outline');
      this.modoReprogramar = false;
      this.horasOcupadas = [];
    } catch {
      await this.uiUtils.mostrarToast('Error al cancelar la cita.', 'danger', 'alert-circle-outline');
    } finally {
      this.guardando = false;
    }
  }

  async guardarReprogramacion() {
    if (
      !this.cita ||
      !this.diaSeleccionado ||
      !this.horaSeleccionada ||
      this.esHoraNoDisponible(this.horaSeleccionada) ||
      !this.tieneCambios() ||
      this.guardando
    ) return;

    this.guardando = true;
    this.mensaje = '';

    try {
      this.cita = await this.citasService.reprogramarCita(
        this.cita,
        this.diaSeleccionado,
        this.mesIndex,
        this.anioActual,
        this.horaSeleccionada,
        this.mesActual
      );
      this.sessionStorage.setCita(this.cita);
      await this.uiUtils.mostrarToast('Cita reprogramada correctamente.', 'success', 'calendar-outline');
      this.modoReprogramar = false;
      await this.cargarHorasOcupadas();
    } catch {
      await this.uiUtils.mostrarToast('Error al reprogramar la cita.', 'danger', 'alert-circle-outline');
    } finally {
      this.guardando = false;
    }
  }
}
