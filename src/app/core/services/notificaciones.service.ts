import { Injectable } from '@angular/core';
import { Firestore, collection, addDoc, query, where, getDocs, orderBy, doc, updateDoc } from '@angular/fire/firestore';
import { Notificacion } from '../../shared/models/notificacion.model';

@Injectable({
  providedIn: 'root'
})
export class NotificacionesService {
  constructor(private firestore: Firestore) {}

  async getNotificaciones(pacienteId: string): Promise<Notificacion[]> {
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
      // Si falta el índice, cargamos los datos y ordenamos localmente para que la app no se bloquee
      if (error.code === 'failed-precondition' || error.message.includes('index')) {
        console.warn('Falta índice en Firestore. Ordenando localmente...');
        const simpleQ = query(col, where('paciente_id', '==', pacienteId));
        const simpleSnapshot = await getDocs(simpleQ);
        return simpleSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Notificacion))
          .sort((a, b) => {
            const dateA = a.fecha?.seconds ?? 0;
            const dateB = b.fecha?.seconds ?? 0;
            return dateB - dateA;
          });
      }
      throw error;
    }
  }

  async crearNotificacion(notificacion: Partial<Notificacion>) {
    const col = collection(this.firestore, 'notificaciones');
    return await addDoc(col, {
      ...notificacion,
      fecha: new Date(),
      leida: false
    });
  }

  async marcarComoLeida(id: string) {
    const docRef = doc(this.firestore, 'notificaciones', id);
    return await updateDoc(docRef, { leida: true });
  }

  async marcarTodasComoLeidas(pacienteId: string) {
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
  }

  async tieneNotificacionesPendientes(pacienteId: string): Promise<boolean> {
    const col = collection(this.firestore, 'notificaciones');
    const q = query(
      col,
      where('paciente_id', '==', pacienteId),
      where('leida', '==', false)
    );
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  }
}
