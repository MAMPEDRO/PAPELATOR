import { Servicio } from './servicio.model';

export interface HojaServicio {
  fecha: string;
  turno: string;
  indicativo: string;
  tutor: string;
  ordenes: string;
  incidencias: string;
  firmaAgente: string;
  firmaTutor: string;
  firmaAgenteImg: string | null;
  firmaTutorImg: string | null;
  sv: Servicio[];
}
