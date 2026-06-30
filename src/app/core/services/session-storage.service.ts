import { Injectable } from '@angular/core';
import { Cita } from '../../shared/models/cita.model';
import { Especialidad } from '../../shared/models/especialidad.model';
import { Medico } from '../../shared/models/medico.model';
import { Paciente } from '../../shared/models/paciente.model';

@Injectable({
  providedIn: 'root'
})
export class SessionStorageService {
  private getItem<T>(key: string): T | null {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) as T : null;
  }

  private setItem<T>(key: string, value: T): void {
    sessionStorage.setItem(key, JSON.stringify(value));
  }

  getPaciente(): Paciente | null {
    return this.getItem<Paciente>('paciente');
  }

  setPaciente(paciente: Paciente): void {
    this.setItem('paciente', paciente);
  }

  getEspecialidad(): Especialidad | null {
    return this.getItem<Especialidad>('especialidad');
  }

  setEspecialidad(especialidad: Especialidad): void {
    this.setItem('especialidad', especialidad);
  }

  getMedico(): Medico | null {
    return this.getItem<Medico>('medico');
  }

  setMedico(medico: Medico): void {
    this.setItem('medico', medico);
  }

  getCita(): Cita | null {
    return this.getItem<Cita>('cita');
  }

  setCita(cita: Cita): void {
    this.setItem('cita', cita);
  }

  getCitaDetalle(): Cita | null {
    return this.getItem<Cita>('citaDetalle');
  }

  setCitaDetalle(cita: Cita): void {
    this.setItem('citaDetalle', cita);
  }

  clearCitaFlow(): void {
    sessionStorage.removeItem('especialidad');
    sessionStorage.removeItem('medico');
    sessionStorage.removeItem('cita');
    sessionStorage.removeItem('citaDetalle');
  }

  clear(): void {
    sessionStorage.clear();
  }
}
