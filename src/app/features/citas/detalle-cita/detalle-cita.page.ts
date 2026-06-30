import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { SessionStorageService } from '../../../core/services/session-storage.service';
import { Cita } from '../../../shared/models/cita.model';

@Component({
  selector: 'app-detalle-cita',
  templateUrl: './detalle-cita.page.html',
  styleUrls: ['./detalle-cita.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class DetalleCitaPage {
  cita: Cita | null = null;

  constructor(
    private router: Router,
    private sessionStorage: SessionStorageService
  ) {
    this.cita = this.sessionStorage.getCitaDetalle();
  }

  volver() {
    this.router.navigate(['/historial']);
  }
}
