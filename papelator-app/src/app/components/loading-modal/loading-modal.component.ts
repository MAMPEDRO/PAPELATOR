import { Component, inject } from '@angular/core';
import { UiStateService } from '../../services/ui-state.service';

@Component({
  selector: 'app-loading-modal',
  standalone: true,
  templateUrl: './loading-modal.component.html',
  styleUrl: './loading-modal.component.css',
})
export class LoadingModalComponent {
  protected readonly ui = inject(UiStateService);
}
