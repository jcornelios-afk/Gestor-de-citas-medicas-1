import { Injectable, Injector, runInInjectionContext } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Auth, onAuthStateChanged } from '@angular/fire/auth';
import { SessionStorageService } from '../services/session-storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private auth: Auth,
    private router: Router,
    private sessionStorage: SessionStorageService,
    private injector: Injector
  ) {}

  async canActivate(): Promise<boolean | UrlTree> {
    const user = this.auth.currentUser ?? await this.esperarUsuarioFirebase();
    const tieneSesionFirebase = Boolean(user);
    const tienePaciente = Boolean(this.sessionStorage.getPaciente());

    if (tieneSesionFirebase && tienePaciente) {
      return true;
    }

    this.sessionStorage.clear();
    return this.router.createUrlTree(['/login']);
  }

  private esperarUsuarioFirebase(): Promise<unknown> {
    return runInInjectionContext(this.injector, () => {
      return new Promise(resolve => {
        const unsubscribe = onAuthStateChanged(this.auth, user => {
          unsubscribe();
          resolve(user);
        });
      });
    });
  }
}
