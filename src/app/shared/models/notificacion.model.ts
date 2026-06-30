export interface Notificacion {
  id?: string;
  paciente_id: string;
  titulo: string;
  mensaje: string;
  fecha: any; // Firestore Timestamp
  leida: boolean;
  icono: string;
  color: string;
}
