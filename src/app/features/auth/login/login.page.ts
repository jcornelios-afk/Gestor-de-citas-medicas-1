import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, LoadingController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class LoginPage {
  dni: string = '';
  contrasena: string = '';
  mensajeError: string = '';
  mostrarContrasena: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private loadingCtrl: LoadingController
  ) {}

  async login() {
    this.mensajeError = '';

    if (!this.dni || this.dni.length !== 8) {
      this.mensajeError = 'Ingresa un DNI válido de 8 dígitos';
      return;
    }

    if (!this.contrasena) {
      this.mensajeError = 'Ingresa tu contraseña';
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Iniciando sesión...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      await this.authService.login(this.dni, this.contrasena);
      await loading.dismiss();
      this.router.navigateByUrl('/home', { replaceUrl: true });
    } catch (err: any) {
      await loading.dismiss();
      if (err.message === 'DNI_NOT_FOUND') {
        this.mensajeError = 'DNI no registrado';
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        this.mensajeError = 'DNI o contraseña incorrectos';
      } else {
        this.mensajeError = 'Error al iniciar sesión';
      }
    }
  }

  toggleContrasena() {
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  irRegistro() {
    this.router.navigate(['/registro']);
  }
}
