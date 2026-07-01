import { Injectable, Injector, runInInjectionContext } from '@angular/core';
import { Auth, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, updateEmail } from '@angular/fire/auth';
import { Firestore, doc, updateDoc, getDoc, collection, query, where, getDocs, setDoc } from '@angular/fire/firestore';
import { Paciente } from '../../shared/models/paciente.model';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private usuarioSubject = new BehaviorSubject<Paciente | null>(null);
  usuario$: Observable<Paciente | null> = this.usuarioSubject.asObservable();

  constructor(
    private auth: Auth,
    private firestore: Firestore,
    private injector: Injector
  ) {
    this.cargarSesion();
  }

  private cargarSesion() {
    const data = sessionStorage.getItem('paciente');
    if (data) {
      this.usuarioSubject.next(JSON.parse(data));
    }
  }

  async login(dni: string, contrasena: string): Promise<Paciente> {
    return runInInjectionContext(this.injector, async () => {
      const paciente = await this.getPacienteByDni(dni);
      if (!paciente) throw new Error('DNI_NOT_FOUND');

      await signInWithEmailAndPassword(this.auth, paciente.email!, contrasena);
      this.setUsuario(paciente);
      return paciente;
    });
  }

  async registro(paciente: Paciente, contrasena: string) {
    return runInInjectionContext(this.injector, async () => {
      const dniExiste = await this.verificarDni(paciente.dni);
      if (dniExiste) throw new Error('DNI_ALREADY_EXISTS');

      const cred = await createUserWithEmailAndPassword(this.auth, paciente.email!, contrasena);
      const nuevoPaciente = { ...paciente, uid: cred.user.uid };

      await setDoc(doc(this.firestore, 'pacientes', nuevoPaciente.uid), nuevoPaciente);
      return nuevoPaciente;
    });
  }

  async cerrarSesion() {
    return runInInjectionContext(this.injector, async () => {
      await signOut(this.auth);
      this.setUsuario(null);
    });
  }

  setUsuario(paciente: Paciente | null) {
    this.usuarioSubject.next(paciente);
    if (paciente) {
      sessionStorage.setItem('paciente', JSON.stringify(paciente));
    } else {
      sessionStorage.clear();
    }
  }

  async verificarDni(dni: string): Promise<boolean> {
    return runInInjectionContext(this.injector, async () => {
      const col = collection(this.firestore, 'pacientes');
      const q = query(col, where('dni', '==', dni));
      const snapshot = await getDocs(q);
      return !snapshot.empty;
    });
  }

  async getPacienteData(uid: string): Promise<Paciente | null> {
    return runInInjectionContext(this.injector, async () => {
      const docRef = doc(this.firestore, 'pacientes', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { uid, ...docSnap.data() } as Paciente;
      }
      return null;
    });
  }

  async getPacienteByDni(dni: string): Promise<Paciente | null> {
    return runInInjectionContext(this.injector, async () => {
      const col = collection(this.firestore, 'pacientes');
      const q = query(col, where('dni', '==', dni));
      const snapshot = await getDocs(q);

      if (snapshot.empty) return null;

      const docSnap = snapshot.docs[0];
      return { uid: docSnap.id, ...docSnap.data() } as Paciente;
    });
  }

  async actualizarPerfil(paciente: Paciente) {
    return runInInjectionContext(this.injector, async () => {
      const user = this.auth.currentUser;
      if (!user) throw new Error('No hay usuario autenticado');

      if (paciente.email && paciente.email !== user.email) {
        try {
          await updateEmail(user, paciente.email);
        } catch (error: any) {
          if (error.code === 'auth/requires-recent-login') {
            throw new Error('REAUTH_REQUIRED');
          }
          throw error;
        }
      }

      const docRef = doc(this.firestore, 'pacientes', user.uid);
      await updateDoc(docRef, {
        email: paciente.email,
        telefono: paciente.telefono
      });

      this.setUsuario(paciente);
    });
  }
}
