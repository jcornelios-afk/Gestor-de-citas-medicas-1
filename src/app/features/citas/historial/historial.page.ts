import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { SessionStorageService } from '../../../core/services/session-storage.service';
import { CitasService } from '../../../core/services/citas.service';
import { Cita, EstadoCita } from '../../../shared/models/cita.model';

@Component({
  selector: 'app-historial',
  templateUrl: './historial.page.html',
  styleUrls: ['./historial.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class HistorialPage implements OnInit {
  citas: Cita[] = [];
  filtro: EstadoCita | 'todas' = 'todas';
  isLoading = true;

  constructor(
    private router: Router,
    private sessionStorage: SessionStorageService,
    private citasService: CitasService
  ) {}

  async ngOnInit() {
    // Ya no es necesario cargar aquí si usamos ionViewWillEnter
  }

  async ionViewWillEnter() {
    await this.cargarCitas();
  }

  async cargarCitas() {
    this.isLoading = true;
    const paciente = this.sessionStorage.getPaciente();
    const idPaciente = paciente?.uid || paciente?.dni;

    if (idPaciente) {
      const result = await this.citasService.getCitasPorPaciente(idPaciente);
      // Ordenar por fecha descendente (más recientes primero)
      this.citas = result.sort((a, b) => {
        const ahora = new Date();
        const fechaA = new Date(a.anio ?? ahora.getFullYear(), a.mes_index ?? 0, a.dia ?? 1, ...this.parseHora(a.hora));
        const fechaB = new Date(b.anio ?? ahora.getFullYear(), b.mes_index ?? 0, b.dia ?? 1, ...this.parseHora(b.hora));
        return fechaB.getTime() - fechaA.getTime();
      });
    }
    this.isLoading = false;
  }

  private parseHora(hora: string): [number, number] {
    const [horaTexto, meridiano] = hora.split(' ');
    const [h, m] = horaTexto.split(':').map(Number);
    let h24 = h;
    if (meridiano === 'PM' && h24 !== 12) h24 += 12;
    if (meridiano === 'AM' && h24 === 12) h24 = 0;
    return [h24, m];
  }

  get citasFiltradas() {
    if (this.filtro === 'todas') return this.citas;
    return this.citas.filter(c => c.estado === this.filtro);
  }

  cambiarFiltro(filtro: EstadoCita | 'todas') {
    this.filtro = filtro;
  }

  verDetalle(cita: Cita) {
    this.sessionStorage.setCitaDetalle(cita);
    this.router.navigate(['/detalle-cita']);
  }

  volver() {
    this.router.navigate(['/home']);
  }
}
