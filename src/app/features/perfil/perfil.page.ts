import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, LoadingController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UiUtilsService } from '../../core/services/ui-utils.service';
import { Paciente } from '../../shared/models/paciente.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class PerfilPage implements OnInit, OnDestroy {
  paciente: Paciente | null = null;
  editando: boolean = false;
  emailEdit: string = '';
  telefonoEdit: string = '';
  private userSub: Subscription | null = null;

  constructor(
    private router: Router,
    private authService: AuthService,
    private uiUtils: UiUtilsService,
    private loadingCtrl: LoadingController
  ) {}

  ngOnInit() {
    this.userSub = this.authService.usuario$.subscribe(user => {
      this.paciente = user;
    });
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
  }

  habilitarEdicion() {
    this.editando = true;
    this.emailEdit = this.paciente?.email || '';
    this.telefonoEdit = this.paciente?.telefono || '';
  }

  cancelarEdicion() {
    this.editando = false;
  }

  async guardarCambios() {
    if (!this.paciente) return;

    if (!this.emailEdit.includes('@')) {
      await this.uiUtils.mostrarToast('Ingresa un correo válido', 'danger', 'mail-outline');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Actualizando perfil...',
      mode: 'ios'
    });
    await loading.present();

    try {
      const pacienteActualizado: Paciente = {
        ...this.paciente,
        email: this.emailEdit,
        telefono: this.telefonoEdit
      };

      await this.authService.actualizarPerfil(pacienteActualizado);
      this.editando = false;

      await loading.dismiss();
      await this.uiUtils.mostrarToast('Perfil actualizado correctamente', 'success', 'checkmark-circle-outline');
    } catch (error: any) {
      await loading.dismiss();
      if (error.message === 'REAUTH_REQUIRED') {
        await this.uiUtils.mostrarToast('Por seguridad, cierra sesión e ingresa de nuevo para cambiar tu correo', 'warning', 'lock-closed-outline');
      } else {
        await this.uiUtils.mostrarToast('Error al actualizar perfil', 'danger', 'alert-circle-outline');
      }
    }
  }

  volver() {
    this.router.navigate(['/home']);
  }

  async cerrarSesion() {
    await this.authService.cerrarSesion();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
