import { Routes } from '@angular/router';
import { ComingSoonComponent } from './pages/coming-soon/coming-soon.component';
import { HojaServiciosComponent } from './pages/hoja-servicios/hoja-servicios.component';
import { LandingComponent } from './pages/landing/landing.component';

export const routes: Routes = [
  {
    path: '',
    component: LandingComponent,
    title: 'Papelator · Policía Local Alhaurín de la Torre',
  },
  {
    path: 'hoja-servicios',
    component: HojaServiciosComponent,
    title: 'Hoja de Servicios · Papelator',
  },
  {
    path: 'partes',
    component: ComingSoonComponent,
    title: 'Partes de Incidencia · Papelator',
    data: {
      icono: '🚨',
      titulo: 'Partes de Incidencia',
      descripcion:
        'Digitaliza la redacción de partes de incidencia con el mismo cuidado que la Hoja de Servicios: campos guiados, fotos y firma. Está en desarrollo y llegará próximamente.',
    },
  },
  {
    path: 'turnos',
    component: ComingSoonComponent,
    title: 'Gestión de Turnos · Papelator',
    data: {
      icono: '🕒',
      titulo: 'Gestión de Turnos',
      descripcion:
        'Planificación y consulta de turnos del cuerpo desde cualquier dispositivo. Está en desarrollo y llegará próximamente.',
    },
  },
  {
    path: 'informes',
    component: ComingSoonComponent,
    title: 'Informes · Papelator',
    data: {
      icono: '📊',
      titulo: 'Informes y Estadísticas',
      descripcion:
        'Resúmenes y estadísticas de servicios a partir de los datos ya registrados en Papelator. Está en desarrollo y llegará próximamente.',
    },
  },
  { path: '**', redirectTo: '' },
];
