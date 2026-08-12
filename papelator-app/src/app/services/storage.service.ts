import { Injectable } from '@angular/core';
import { HojaServicio } from '../models/hoja-servicio.model';

const SESSION_KEY = 'pl_sesion';

@Injectable({ providedIn: 'root' })
export class StorageService {
  guardarJSON(data: HojaServicio): void {
    const fecha = data.fecha || new Date().toISOString().slice(0, 10);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `hoja_servicios_${fecha}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    this.autoguardar(data);
  }

  cargarJSON(file: File): Promise<HojaServicio> {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = e => {
        try {
          resolve(JSON.parse(e.target!.result as string));
        } catch {
          reject(new Error('Error al leer el archivo.'));
        }
      };
      r.onerror = () => reject(new Error('Error al leer el archivo.'));
      r.readAsText(file);
    });
  }

  autoguardar(data: HojaServicio): void {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    } catch {
      /* localStorage no disponible o cuota excedida */
    }
  }

  cargarSesion(): HojaServicio | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
