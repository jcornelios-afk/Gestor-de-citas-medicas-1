import { Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class UiUtilsService {

  constructor(private toastCtrl: ToastController) {}

  async mostrarToast(mensaje: string, color: string = 'success', icono: string = 'information-circle-outline') {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 2500,
      color: color,
      position: 'top', // Cambiado a 'top' para que baje como una notificación push
      icon: icono,
      layout: 'baseline',
      mode: 'ios',
      cssClass: 'custom-mobile-toast',
      buttons: [
        {
          side: 'end',
          icon: 'close-outline',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }
}
