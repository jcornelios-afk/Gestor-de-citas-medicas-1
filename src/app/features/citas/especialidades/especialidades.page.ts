import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { EspecialidadesService } from '../../../core/services/especialidades.service';
import { SessionStorageService } from '../../../core/services/session-storage.service';
import { Especialidad } from '../../../shared/models/especialidad.model';

@Component({
  selector: 'app-especialidades',
  templateUrl: './especialidades.page.html',
  styleUrls: ['./especialidades.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class EspecialidadesPage implements OnInit {
  textoBusqueda: string = '';
  especialidades: Especialidad[] = [];
  cargando: boolean = true;

  constructor(
    private router: Router,
    private authService: AuthService,
    private especialidadesService: EspecialidadesService,
    private sessionStorage: SessionStorageService
  ) {}

  async ngOnInit() {
    this.especialidades = await this.especialidadesService.getEspecialidades();
    this.cargando = false;
    this.cargarConteos();
  }

  async cargarConteos() {
    for (const esp of this.especialidades) {
      esp.medicos = await this.especialidadesService.contarMedicos(esp.id);
    }
  }

  get especialidadesFiltradas() {
    if (!this.textoBusqueda) return this.especialidades;
    return this.especialidades.filter(esp =>
      esp.nombre.toLowerCase().includes(this.textoBusqueda.toLowerCase())
    );
  }

  seleccionarEspecialidad(esp: Especialidad) {
    this.sessionStorage.setEspecialidad(esp);
    this.router.navigate(['/medicos']);
  }

  irHome() {
    this.router.navigate(['/home']);
  }

  async cerrarSesion() {
    await this.authService.cerrarSesion();
    this.sessionStorage.clear();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
