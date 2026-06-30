import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IonicModule, LoadingController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UiUtilsService } from '../../../core/services/ui-utils.service';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IonicModule]
})
export class RegistroPage implements OnInit {
  registroForm: FormGroup;
  mensajeError: string = '';
  mostrarContrasena: boolean = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private uiUtils: UiUtilsService,
    private loadingCtrl: LoadingController
  ) {
    this.registroForm = this.fb.group({
      dni: ['', [Validators.required, Validators.pattern('^[0-9]{8}$')]],
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      contrasena: ['', [Validators.required, Validators.minLength(6)]],
      confirmarContrasena: ['', [Validators.required]]
    }, { validators: this.passwordsMatchValidator });
  }

  ngOnInit() {}

  passwordsMatchValidator(g: FormGroup) {
    return g.get('contrasena')?.value === g.get('confirmarContrasena')?.value
      ? null : { mismatch: true };
  }

  async registro() {
    if (this.registroForm.invalid) {
      this.mensajeError = 'Por favor, completa correctamente todos los campos';
      return;
    }

    const { dni, nombre, email, contrasena } = this.registroForm.value;

    const loading = await this.loadingCtrl.create({
      message: 'Creando cuenta...',
      mode: 'ios'
    });
    await loading.present();

    try {
      await this.authService.registro({ dni, nombre, email }, contrasena);

      await loading.dismiss();
      await this.uiUtils.mostrarToast('Cuenta creada con éxito', 'success', 'checkmark-circle-outline');
      this.router.navigate(['/login']);
    } catch (err: any) {
      await loading.dismiss();
      if (err.message === 'DNI_ALREADY_EXISTS') {
        this.mensajeError = 'Este DNI ya está registrado';
      } else if (err.code === 'auth/email-already-in-use') {
        this.mensajeError = 'Este correo ya está registrado';
      } else {
        this.mensajeError = 'Error al crear la cuenta';
      }
    }
  }

  toggleContrasena() {
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  irLogin() {
    this.router.navigate(['/login']);
  }
}
