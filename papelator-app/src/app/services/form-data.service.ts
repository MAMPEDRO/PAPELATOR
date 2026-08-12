import { Injectable, signal } from '@angular/core';
import { Servicio, nuevoServicio } from '../models/servicio.model';
import { HojaServicio } from '../models/hoja-servicio.model';

/**
 * Estado central del formulario. Las imágenes de firma NO se guardan aquí:
 * se leen en vivo del canvas (ver FirmasComponent) justo antes de exportar,
 * igual que el `canvasDataURL()` del original — mantenerlas en un signal
 * quedaría desincronizado mientras el usuario dibuja.
 */
@Injectable({ providedIn: 'root' })
export class FormDataService {
  readonly fecha = signal('');
  readonly turno = signal('');
  readonly indicativo = signal('');
  readonly tutor = signal('');
  readonly ordenes = signal('');
  readonly incidencias = signal('');
  readonly firmaAgenteNombre = signal('');
  readonly firmaTutorNombre = signal('');
  readonly servicios = signal<Servicio[]>([]);

  addServicio(data?: Partial<Servicio>): void {
    this.servicios.update(list => [...list, nuevoServicio(data)]);
  }

  delServicio(index: number): void {
    this.servicios.update(list => list.filter((_, i) => i !== index));
  }

  updateServicio(index: number, patch: Partial<Servicio>): void {
    this.servicios.update(list =>
      list.map((sv, i) => (i === index ? { ...sv, ...patch } : sv))
    );
  }

  /** Payload sin las imágenes de firma; el llamador debe fusionarlas desde FirmasComponent. */
  getData(): HojaServicio {
    return {
      fecha: this.fecha(),
      turno: this.turno(),
      indicativo: this.indicativo(),
      tutor: this.tutor(),
      ordenes: this.ordenes(),
      incidencias: this.incidencias(),
      firmaAgente: this.firmaAgenteNombre(),
      firmaTutor: this.firmaTutorNombre(),
      firmaAgenteImg: null,
      firmaTutorImg: null,
      sv: this.servicios().map(sv => ({ ...sv, fotos: [...sv.fotos] })),
    };
  }

  setData(d: Partial<HojaServicio>): void {
    this.fecha.set(d.fecha ?? '');
    this.turno.set(d.turno ?? '');
    this.indicativo.set(d.indicativo ?? '');
    this.tutor.set(d.tutor ?? '');
    this.ordenes.set(d.ordenes ?? '');
    this.incidencias.set(d.incidencias ?? '');
    this.firmaAgenteNombre.set(d.firmaAgente ?? '');
    this.firmaTutorNombre.set(d.firmaTutor ?? '');
    this.servicios.set((d.sv ?? []).map(sv => nuevoServicio(sv)));
  }

  limpiar(): void {
    this.fecha.set(new Date().toISOString().slice(0, 10));
    this.turno.set('');
    this.indicativo.set('');
    this.tutor.set('');
    this.ordenes.set('');
    this.incidencias.set('');
    this.firmaAgenteNombre.set('');
    this.firmaTutorNombre.set('');
    this.servicios.set([]);
    this.addServicio();
  }
}
