import { Component, EventEmitter, Output, inject } from '@angular/core';
import { UiStateService } from '../../services/ui-state.service';

@Component({
  selector: 'app-toolbar',
  standalone: true,
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.css',
})
export class ToolbarComponent {
  protected readonly ui = inject(UiStateService);

  @Output() addServicio = new EventEmitter<void>();
  @Output() guardarSesion = new EventEmitter<void>();
  @Output() cargarSesion = new EventEmitter<File>();
  @Output() exportarPdf = new EventEmitter<void>();
  @Output() limpiar = new EventEmitter<void>();

  onFileChange(evt: Event): void {
    const input = evt.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.cargarSesion.emit(file);
    input.value = '';
  }
}
