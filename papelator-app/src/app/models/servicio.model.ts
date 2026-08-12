export interface Servicio {
  inicio: string;
  final: string;
  agentes: string;
  lugar: string;
  servicio: string;
  resultado: string;
  fotos: string[];
}

export function nuevoServicio(data?: Partial<Servicio>): Servicio {
  return {
    inicio: data?.inicio ?? '',
    final: data?.final ?? '',
    agentes: data?.agentes ?? '',
    lugar: data?.lugar ?? '',
    servicio: data?.servicio ?? '',
    resultado: data?.resultado ?? '',
    fotos: data?.fotos ? [...data.fotos] : [],
  };
}
