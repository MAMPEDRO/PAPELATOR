import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavLink {
  path: string;
  label: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  protected readonly menuAbierto = signal(false);

  protected readonly links: NavLink[] = [
    { path: '/hoja-servicios', label: 'Hoja de Servicios' },
    { path: '/partes', label: 'Partes' },
    { path: '/turnos', label: 'Turnos' },
    { path: '/informes', label: 'Informes' },
  ];

  toggleMenu(): void {
    this.menuAbierto.update(v => !v);
  }

  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }
}
