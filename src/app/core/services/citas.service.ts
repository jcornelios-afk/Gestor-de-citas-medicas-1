import { Injectable } from '@angular/core';
import { Firestore, addDoc, collection, doc, getDocs, query, updateDoc, where } from '@angular/fire/firestore';
import { Cita } from '../../shared/models/cita.model';
import { NotificacionesService } from './notificaciones.service';

@Injectable({
  providedIn: 'root'
})
export class CitasService {
  constructor(
    private firestore: Firestore,
    private notificacionesService: NotificacionesService
  ) {}

  async agendarCita(cita: Cita): Promise<Cita> {
    const col = collection(this.firestore, 'citas');
    const ahora = new Date();
    // Generamos un código basado en timestamp para que sea único y rápido sin consultar toda la colección
    const timestamp = ahora.getTime().toString().slice(-4);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const codigo = `#CITA-${ahora.getFullYear()}-${timestamp}${random}`;

    const docRef = await addDoc(col, { ...cita, codigo, fecha_creacion: ahora, estado: 'pendiente' });

    // Crear notificación
    await this.notificacionesService.crearNotificacion({
      paciente_id: cita.paciente_id,
      titulo: 'Cita Agendada',
      mensaje: `Tu cita con ${cita.medico} para el ${cita.dia}/${(cita.mes_index ?? 0) + 1} ha sido agendada con éxito.`,
      icono: 'checkmark-circle-outline',
      color: '#5a9e7e'
    });

    return { ...cita, id: docRef.id, codigo, estado: 'pendiente' };
  }

  async getCitasPorPaciente(pacienteId: string): Promise<Cita[]> {
    const col = collection(this.firestore, 'citas');
    const q = query(col, where('paciente_id', '==', pacienteId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Cita));
  }

  async actualizarEstadosCitas(citas: Cita[]): Promise<void> {
    const ahora = new Date();
    const promesas = citas
      .filter(cita => cita.estado === 'pendiente')
      .map(async (cita) => {
        const fechaCita = new Date(cita.anio ?? ahora.getFullYear(), cita.mes_index ?? 0, cita.dia ?? 1, ...this.parseHora(cita.hora));
        if (fechaCita < ahora) {
          const citaRef = doc(this.firestore, 'citas', cita.id!);
          await updateDoc(citaRef, { estado: 'completada' });
        }
      });
    await Promise.all(promesas);
  }

  async getProximaCita(pacienteId: string): Promise<Cita | null> {
    const col = collection(this.firestore, 'citas');
    const q = query(
      col,
      where('paciente_id', '==', pacienteId),
      where('estado', '==', 'pendiente')
    );
    const snapshot = await getDocs(q);
    const citas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Cita));

    if (citas.length === 0) return null;

    const ahora = new Date();
    return citas
      .sort((a, b) => {
        const fechaA = new Date(a.anio ?? ahora.getFullYear(), a.mes_index ?? 0, a.dia ?? 1, ...this.parseHora(a.hora));
        const fechaB = new Date(b.anio ?? ahora.getFullYear(), b.mes_index ?? 0, b.dia ?? 1, ...this.parseHora(b.hora));
        return fechaA.getTime() - fechaB.getTime();
      })
      .find(c => {
        const fechaCita = new Date(c.anio ?? ahora.getFullYear(), c.mes_index ?? 0, c.dia ?? 1, ...this.parseHora(c.hora));
        return fechaCita >= ahora;
      }) || null;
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
  }

  async cancelarCita(cita: Cita): Promise<Cita> {
    const citaId = await this.obtenerIdCita(cita);
    if (!citaId) {
      throw new Error('No se encontro el documento de la cita para cancelarla.');
    }

    const citaRef = doc(this.firestore, 'citas', citaId);
    await updateDoc(citaRef, { estado: 'cancelada' });

    // Crear notificación
    await this.notificacionesService.crearNotificacion({
      paciente_id: cita.paciente_id,
      titulo: 'Cita Cancelada',
      mensaje: `Tu cita con ${cita.medico} ha sido cancelada correctamente.`,
      icono: 'close-circle-outline',
      color: '#c75b6e'
    });

    return { ...cita, id: citaId, estado: 'cancelada' };
  }

  async reprogramarCita(cita: Cita, dia: number, mesIndex: number, anio: number, hora: string, mesNombre: string): Promise<Cita> {
    const citaId = await this.obtenerIdCita(cita);
    if (!citaId) {
      throw new Error('No se encontro el documento de la cita para reprogramarla.');
    }

    const citaRef = doc(this.firestore, 'citas', citaId);
    await updateDoc(citaRef, { dia, mes_index: mesIndex, anio, hora, mes: mesNombre });

    // Crear notificación
    await this.notificacionesService.crearNotificacion({
      paciente_id: cita.paciente_id,
      titulo: 'Cita Reprogramada',
      mensaje: `Tu cita con ${cita.medico} ha sido reprogramada para el ${dia}/${mesIndex + 1} a las ${hora}.`,
      icono: 'swap-horizontal-outline',
      color: '#7b6faa'
    });

    return { ...cita, id: citaId, dia, mes_index: mesIndex, anio, hora, mes: mesNombre, estado: 'pendiente' };
  }

  private async obtenerIdCita(cita: Cita): Promise<string | null> {
    if (cita.id) return cita.id;

    const col = collection(this.firestore, 'citas');
    const filtros = [];

    if (cita.codigo) {
      filtros.push(where('codigo', '==', cita.codigo));
    } else {
      filtros.push(
        where('paciente_id', '==', cita.paciente_id ?? ''),
        where('medico_id', '==', cita.medico_id ?? ''),
        where('dia', '==', cita.dia ?? 0),
        where('mes_index', '==', cita.mes_index ?? 0),
        where('anio', '==', cita.anio ?? 0),
        where('hora', '==', cita.hora)
      );
    }

    const q = query(col, ...filtros);
    const snapshot = await getDocs(q);
    const documento = snapshot.docs.find(docSnap => docSnap.data()['estado'] !== 'cancelada');
    return documento?.id ?? null;
  }
}
