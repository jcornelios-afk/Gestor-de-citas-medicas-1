import { Injectable, Injector, NgZone, runInInjectionContext } from '@angular/core';
import { Firestore, collection, addDoc, query, where, getDocs, orderBy, doc, updateDoc, onSnapshot } from '@angular/fire/firestore';
import { Notificacion } from '../../shared/models/notificacion.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificacionesService {
  constructor(
    private firestore: Firestore,
    private injector: Injector,
    private zone: NgZone
  ) {}

  async getNotificaciones(pacienteId: string): Promise<Notificacion[]> {
    return runInInjectionContext(this.injector, async () => {
      const col = collection(this.firestore, 'notificaciones');
      const q = query(
        col,
        where('paciente_id', '==', pacienteId),
        orderBy('fecha', 'desc')
      );

      try {
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notificacion));
      } catch (error: any) {
        if (error.code === 'failed-precondition' || error.message.includes('index')) {
          const simpleQ = query(col, where('paciente_id', '==', pacienteId));
          const simpleSnapshot = await getDocs(simpleQ);
          return simpleSnapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as Notificacion))
            .sort((a, b) => (b.fecha?.seconds ?? 0) - (a.fecha?.seconds ?? 0));
        }
        throw error;
      }
    });
  }

  async crearNotificacion(notificacion: Partial<Notificacion>) {
    return runInInjectionContext(this.injector, async () => {
      const col = collection(this.firestore, 'notificaciones');
      return await addDoc(col, {
        ...notificacion,
        fecha: new Date(),
        leida: false
      });
    });
  }

  async marcarComoLeida(id: string) {
    return runInInjectionContext(this.injector, async () => {
      const docRef = doc(this.firestore, 'notificaciones', id);
      return await updateDoc(docRef, { leida: true });
    });
  }

  async marcarTodasComoLeidas(pacienteId: string) {
    return runInInjectionContext(this.injector, async () => {
      const col = collection(this.firestore, 'notificaciones');
      const q = query(
        col,
        where('paciente_id', '==', pacienteId),
        where('leida', '==', false)
      );
      const snapshot = await getDocs(q);
      const promesas = snapshot.docs.map(docSnap =>
        updateDoc(doc(this.firestore, 'notificaciones', docSnap.id), { leida: true })
      );
      return await Promise.all(promesas);
    });
  }

  tieneNotificacionesPendientes$(pacienteId: string): Observable<boolean> {
    return new Observable(subscriber => {
      return runInInjectionContext(this.injector, () => {
        const col = collection(this.firestore, 'notificaciones');
        const q = query(
          col,
          where('paciente_id', '==', pacienteId),
          where('leida', '==', false)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
          this.zone.run(() => {
            subscriber.next(!snapshot.empty);
          });
        }, error => this.zone.run(() => subscriber.error(error)));

        return () => unsubscribe();
      });
    });
  }
}
