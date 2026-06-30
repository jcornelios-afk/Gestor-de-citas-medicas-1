import { Injectable } from '@angular/core';
import { Firestore, collection, getDocs, query, where } from '@angular/fire/firestore';
import { Especialidad } from '../../shared/models/especialidad.model';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EspecialidadesService {
  constructor(private firestore: Firestore) {}

  async getEspecialidades(): Promise<Especialidad[]> {
    const especialidadesCol = collection(this.firestore, 'especialidades');
    const especialidadesSnapshot = await getDocs(especialidadesCol);
    return especialidadesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), medicos: 0 } as Especialidad));
  }

  async contarMedicos(especialidadId: string): Promise<number> {
    const medicosCol = collection(this.firestore, 'medicos');
    const q = query(medicosCol, where('especialidad_id', '==', especialidadId));
    const snapshot = await getDocs(q);
    return snapshot.size;
  }
}