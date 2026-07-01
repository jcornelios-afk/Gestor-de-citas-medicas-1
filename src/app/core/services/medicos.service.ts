import { Injectable, Injector, runInInjectionContext } from '@angular/core';
import { Firestore, collection, getDocs, query, where } from '@angular/fire/firestore';
import { Medico } from '../../shared/models/medico.model';

@Injectable({
  providedIn: 'root'
})
export class MedicosService {
  constructor(
    private firestore: Firestore,
    private injector: Injector
  ) {}

  async getMedicosPorEspecialidad(especialidadId: string): Promise<Medico[]> {
    return runInInjectionContext(this.injector, async () => {
      const col = collection(this.firestore, 'medicos');
      const q = query(col, where('especialidad_id', '==', especialidadId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Medico));
    });
  }
}
