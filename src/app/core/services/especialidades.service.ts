import { Injectable, Injector, runInInjectionContext } from '@angular/core';
import { Firestore, collection, getDocs, query, where } from '@angular/fire/firestore';
import { Especialidad } from '../../shared/models/especialidad.model';

@Injectable({
  providedIn: 'root'
})
export class EspecialidadesService {
  constructor(
    private firestore: Firestore,
    private injector: Injector
  ) {}

  async getEspecialidades(): Promise<Especialidad[]> {
    return runInInjectionContext(this.injector, async () => {
      const especialidadesCol = collection(this.firestore, 'especialidades');
      const especialidadesSnapshot = await getDocs(especialidadesCol);
      return especialidadesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), medicos: 0 } as Especialidad));
    });
  }

  async contarMedicos(especialidadId: string): Promise<number> {
    return runInInjectionContext(this.injector, async () => {
      const medicosCol = collection(this.firestore, 'medicos');
      const q = query(medicosCol, where('especialidad_id', '==', especialidadId));
      const snapshot = await getDocs(q);
      return snapshot.size;
    });
  }
}
