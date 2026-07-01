import { Injectable, Injector, NgZone, runInInjectionContext } from '@angular/core';
import { Firestore, addDoc, collection, doc, getDocs, query, updateDoc, where, onSnapshot } from '@angular/fire/firestore';
import { Cita } from '../../shared/models/cita.model';
import { NotificacionesService } from './notificaciones.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CitasService {
  constructor(
    private firestore: Firestore,
    private notificacionesService: NotificacionesService,
    private injector: Injector,
    private zone: NgZone
  ) {}

  async agendarCita(cita: Cita): Promise<Cita> {
    return runInInjectionContext(this.injector, async () => {
      const col = collection(this.firestore, 'citas');
      const ahora = new Date();
      const timestamp = ahora.getTime().toString().slice(-4);
      const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      const codigo = `#CITA-${ahora.getFullYear()}-${timestamp}${random}`;

      const dataCita = {
        ...cita,
        codigo,
        fecha_creacion: ahora,
        estado: 'pendiente' as const
      };

      const docRef = await addDoc(col, dataCita);

      await this.notificacionesService.crearNotificacion({
        paciente_id: cita.paciente_id,
        titulo: 'Cita Agendada',
        mensaje: `Tu cita con ${cita.medico} para el ${cita.dia}/${(cita.mes_index ?? 0) + 1} ha sido agendada.`,
        icono: 'checkmark-circle-outline',
        color: '#5a9e7e'
      });

      return { ...dataCita, id: docRef.id };
    });
  }

  async getCitasPorPaciente(pacienteId: string): Promise<Cita[]> {
    return runInInjectionContext(this.injector, async () => {
      const col = collection(this.firestore, 'citas');
      const q = query(col, where('paciente_id', '==', pacienteId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Cita));
    });
  }

  getProximaCita$(pacienteId: string): Observable<Cita | null> {
    return new Observable(subscriber => {
      return runInInjectionContext(this.injector, () => {
        const col = collection(this.firestore, 'citas');
        const q = query(
          col,
          where('paciente_id', '==', pacienteId),
          where('estado', '==', 'pendiente')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
          const citas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Cita));

          const ahora = new Date();
          const proxima = citas
            .sort((a, b) => {
              const fechaA = new Date(a.anio ?? ahora.getFullYear(), a.mes_index ?? 0, a.dia ?? 1, ...this.parseHora(a.hora));
              const fechaB = new Date(b.anio ?? ahora.getFullYear(), b.mes_index ?? 0, b.dia ?? 1, ...this.parseHora(b.hora));
              return fechaA.getTime() - fechaB.getTime();
            })
            .find(c => {
              const fechaCita = new Date(c.anio ?? ahora.getFullYear(), c.mes_index ?? 0, c.dia ?? 1, ...this.parseHora(c.hora));
              return fechaCita >= ahora;
            });

          // Forzamos a Angular a detectar el cambio
          this.zone.run(() => {
            subscriber.next(proxima || null);
          });
        }, error => this.zone.run(() => subscriber.error(error)));

        return () => unsubscribe();
      });
    });
  }

  private parseHora(hora: string): [number, number] {
    const [horaTexto, meridiano] = hora.split(' ');
    const [h, m] = horaTexto.split(':').map(Number);
    let h24 = h;
    if (meridiano === 'PM' && h24 !== 12) h24 += 12;
    if (meridiano === 'AM' && h24 === 12) h24 = 0;
    return [h24, m];
  }

  async getHorasOcupadas(medicoId: string, dia: number, mesIndex: number, anio: number): Promise<string[]> {
    return runInInjectionContext(this.injector, async () => {
      const col = collection(this.firestore, 'citas');
      const q = query(
        col,
        where('medico_id', '==', medicoId),
        where('dia', '==', dia),
        where('mes_index', '==', mesIndex),
        where('anio', '==', anio)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs
        .map(doc => doc.data())
        .filter(cita => cita['estado'] !== 'cancelada')
        .map(cita => cita['hora']);
    });
  }

  async cancelarCita(cita: Cita): Promise<Cita> {
    return runInInjectionContext(this.injector, async () => {
      const citaId = await this.obtenerIdCita(cita);
      if (!citaId) throw new Error('No se encontro la cita');

      const citaRef = doc(this.firestore, 'citas', citaId);
      await updateDoc(citaRef, { estado: 'cancelada' });

      await this.notificacionesService.crearNotificacion({
        paciente_id: cita.paciente_id,
        titulo: 'Cita Cancelada',
        mensaje: `Tu cita con ${cita.medico} ha sido cancelada.`,
        icono: 'close-circle-outline',
        color: '#c75b6e'
      });

      return { ...cita, id: citaId, estado: 'cancelada' };
    });
  }

  async reprogramarCita(cita: Cita, dia: number, mesIndex: number, anio: number, hora: string, mesNombre: string): Promise<Cita> {
    return runInInjectionContext(this.injector, async () => {
      const citaId = await this.obtenerIdCita(cita);
      if (!citaId) throw new Error('No se encontro la cita');

      const citaRef = doc(this.firestore, 'citas', citaId);
      await updateDoc(citaRef, { dia, mes_index: mesIndex, anio, hora, mes: mesNombre });

      await this.notificacionesService.crearNotificacion({
        paciente_id: cita.paciente_id,
        titulo: 'Cita Reprogramada',
        mensaje: `Cita reprogramada para el ${dia}/${mesIndex + 1} a las ${hora}.`,
        icono: 'swap-horizontal-outline',
        color: '#7b6faa'
      });

      return { ...cita, id: citaId, dia, mes_index: mesIndex, anio, hora, mes: mesNombre, estado: 'pendiente' };
    });
  }

  private async obtenerIdCita(cita: Cita): Promise<string | null> {
    return runInInjectionContext(this.injector, async () => {
      if (cita.id) return cita.id;
      const col = collection(this.firestore, 'citas');
      const q = query(col, where('codigo', '==', cita.codigo ?? ''));
      const snapshot = await getDocs(q);
      const documento = snapshot.docs.find(docSnap => docSnap.data()['estado'] !== 'cancelada');
      return documento?.id ?? null;
    });
  }
}
