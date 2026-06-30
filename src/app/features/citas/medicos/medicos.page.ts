import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { MedicosService } from '../../../core/services/medicos.service';
import { SessionStorageService } from '../../../core/services/session-storage.service';
import { Especialidad } from '../../../shared/models/especialidad.model';
import { Medico } from '../../../shared/models/medico.model';

@Component({
  selector: 'app-medicos',
  templateUrl: './medicos.page.html',
  styleUrls: ['./medicos.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class MedicosPage implements OnInit {
  especialidad: Especialidad | null = null;
  textoBusqueda: string = '';
  medicos: Medico[] = [];

  constructor(
    private router: Router,
    private medicosService: MedicosService,
    private sessionStorage: SessionStorageService
  ) {
    this.especialidad = this.sessionStorage.getEspecialidad();
  }

  async ngOnInit() {
    if (this.especialidad?.id) {
      this.medicos = await this.medicosService.getMedicosPorEspecialidad(this.especialidad.id);
    }
  }

  ionViewWillEnter() {
    this.textoBusqueda = ''; // Limpiar búsqueda al entrar a la pantalla
  }

  get medicosFiltrados() {
    if (!this.textoBusqueda) return this.medicos;
    return this.medicos.filter(m =>
      m.nombre.toLowerCase().includes(this.textoBusqueda.toLowerCase())
    );
  }

  getEstrellas(cantidad = 0): number[] {
    return Array(cantidad).fill(0);
  }

  getEstrellasVacias(cantidad = 0): number[] {
    return Array(5 - cantidad).fill(0);
  }

  seleccionarMedico(medico: Medico) {
    this.sessionStorage.setMedico(medico);
    this.router.navigate(['/horario']);
  }

  volver() {
    this.router.navigate(['/especialidades']);
  }
}
