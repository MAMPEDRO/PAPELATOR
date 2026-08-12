import { Component, inject } from '@angular/core';
import { FormDataService } from '../../services/form-data.service';

@Component({
  selector: 'app-cabecera',
  standalone: true,
  templateUrl: './cabecera.component.html',
  styleUrl: './cabecera.component.css',
})
export class CabeceraComponent {
  protected readonly formData = inject(FormDataService);
}
