import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Modulo {
  path: string;
  icono: string;
  titulo: string;
  descripcion: string;
  disponible: boolean;
}

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css',
})
export class LandingComponent {
  protected readonly modulos: Modulo[] = [
    {
      path: '/hoja-servicios',
      icono: '📋',
      titulo: 'Hoja de Servicios',
      descripcion:
        'Rellena, firma y exporta a PDF la hoja de servicios diarios del agente en prácticas.',
      disponible: true,
    },
    {
      path: '/partes',
      icono: '🚨',
      titulo: 'Partes de Incidencia',
      descripcion: 'Redacción digital de partes con fotos y firma.',
      disponible: false,
    },
    {
      path: '/turnos',
      icono: '🕒',
      titulo: 'Gestión de Turnos',
      descripcion: 'Planificación y consulta de turnos del cuerpo.',
      disponible: false,
    },
    {
      path: '/informes',
      icono: '📊',
      titulo: 'Informes y Estadísticas',
      descripcion: 'Resúmenes y estadísticas a partir de los servicios registrados.',
      disponible: false,
    },
  ];
}
