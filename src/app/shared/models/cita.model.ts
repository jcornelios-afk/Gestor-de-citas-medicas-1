export type EstadoCita = 'pendiente' | 'completada' | 'cancelada';

export interface Cita {
  id?: string;
  especialidad: string;
  medico: string;
  fecha?: string;
  dia?: number;
  mes?: string;
  mes_index?: number; // 0-11
  anio?: number;
  hora: string;
  estado?: EstadoCita;
  codigo?: string;
  paciente_id?: string;
  medico_id?: string;
  especialidad_id?: string;
}
