import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { SessionStorageService } from '../../../core/services/session-storage.service';
import { CitasService } from '../../../core/services/citas.service';
import { Cita } from '../../../shared/models/cita.model';
import { Especialidad } from '../../../shared/models/especialidad.model';
import { Medico } from '../../../shared/models/medico.model';

@Component({
  selector: 'app-horario',
  templateUrl: './horario.page.html',
  styleUrls: ['./horario.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class HorarioPage implements OnInit {
  medico: Medico | null = null;
  especialidad: Especialidad | null = null;

  diasSemana = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  diasNumeros: number[] = [];
  diaSeleccionado: number | null = null;

  horasManana = ['08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM'];
  horasTarde = ['02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM'];
  horaSeleccionada: string = '';

  mesActual: string = '';
  mesNumero: number = 0;
  anioActual: number = 0;
  mesAdelantado: boolean = false;
  diasNoDisponibles: number[] = [];
  horasOcupadas: string[] = [];

  constructor(
    private router: Router,
    private sessionStorage: SessionStorageService,
    private citasService: CitasService
  ) {
    this.medico = this.sessionStorage.getMedico();
    this.especialidad = this.sessionStorage.getEspecialidad();
  }

  ngOnInit() {
    const ahora = new Date();
    this.anioActual = ahora.getFullYear();
    this.mesNumero = ahora.getMonth();
    this.generarCalendario();
  }

  generarCalendario() {
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    this.mesActual = meses[this.mesNumero] + ' ' + this.anioActual;

    const diasEnMes = new Date(this.anioActual, this.mesNumero + 1, 0).getDate();
    this.diasNumeros = [];
    for (let i = 1; i <= diasEnMes; i++) {
      this.diasNumeros.push(i);
    }

    this.diasNoDisponibles = [];
    const ahora = new Date();
    if (this.mesNumero === ahora.getMonth() && this.anioActual === ahora.getFullYear()) {
      const hoy = ahora.getDate();
      for (let i = 1; i < hoy; i++) {
        this.diasNoDisponibles.push(i);
      }
    }

    this.diaSeleccionado = null;
    this.horaSeleccionada = '';
    this.horasOcupadas = [];
  }

  avanzarMes() {
    if (!this.mesAdelantado) {
      if (this.mesNumero === 11) {
        this.mesNumero = 0;
        this.anioActual++;
      } else {
        this.mesNumero++;
      }
      this.mesAdelantado = true;
      this.generarCalendario();
    }
  }

  retrocederMes() {
    if (this.mesAdelantado) {
      if (this.mesNumero === 0) {
        this.mesNumero = 11;
        this.anioActual--;
      } else {
        this.mesNumero--;
      }
      const ahora = new Date();
      if (this.mesNumero === ahora.getMonth() && this.anioActual === ahora.getFullYear()) {
        this.mesAdelantado = false;
      }
      this.generarCalendario();
    }
  }

  esDiaNoDisponible(dia: number): boolean {
    return this.diasNoDisponibles.includes(dia);
  }

  async seleccionarDia(dia: number) {
    if (!this.esDiaNoDisponible(dia)) {
      this.diaSeleccionado = dia;
      this.horaSeleccionada = '';
      this.horasOcupadas = await this.citasService.getHorasOcupadas(
        this.medico?.id ?? '',
        dia,
        this.mesNumero,
        this.anioActual
      );
    }
  }

  esHoraOcupada(hora: string): boolean {
    return this.horasOcupadas.includes(hora);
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

    return new Date(this.anioActual, this.mesNumero, dia, hora24, Number(minutosTexto));
  }

  seleccionarHora(hora: string) {
    if (!this.esHoraNoDisponible(hora)) {
      this.horaSeleccionada = hora;
    }
  }

  continuar() {
    if (this.diaSeleccionado && this.horaSeleccionada) {
      const cita: Cita = {
        especialidad: this.especialidad?.nombre ?? '',
        medico: this.medico?.nombre ?? '',
        dia: this.diaSeleccionado,
        hora: this.horaSeleccionada,
        mes: this.mesActual,
        mes_index: this.mesNumero,
        anio: this.anioActual,
        medico_id: this.medico?.id ?? '',
        especialidad_id: this.especialidad?.id ?? ''
      };
      this.sessionStorage.setCita(cita);
      this.router.navigate(['/confirmacion']);
    }
  }

  volver() {
    this.router.navigate(['/medicos']);
  }
}
