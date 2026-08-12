import { Component, inject } from '@angular/core';
import { UiStateService } from '../../services/ui-state.service';

@Component({
  selector: 'app-foto-modal',
  standalone: true,
  templateUrl: './foto-modal.component.html',
  styleUrl: './foto-modal.component.css',
})
export class FotoModalComponent {
  protected readonly ui = inject(UiStateService);

  cerrar(evt?: Event): void {
    evt?.stopPropagation();
    this.ui.cerrarFoto();
  }
}
