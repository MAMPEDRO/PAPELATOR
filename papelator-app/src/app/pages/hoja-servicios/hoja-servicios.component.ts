import { Component, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { CabeceraComponent } from '../../components/cabecera/cabecera.component';
import { FirmasComponent } from '../../components/firmas/firmas.component';
import { FotoModalComponent } from '../../components/foto-modal/foto-modal.component';
import { LoadingModalComponent } from '../../components/loading-modal/loading-modal.component';
import { ServicioCardComponent } from '../../components/servicio-card/servicio-card.component';
import { ToolbarComponent } from '../../components/toolbar/toolbar.component';
import { AutoResizeDirective } from '../../directives/auto-resize.directive';
import { HojaServicio } from '../../models/hoja-servicio.model';
import { FormDataService } from '../../services/form-data.service';
import { PdfExportService } from '../../services/pdf-export.service';
import { StorageService } from '../../services/storage.service';
import { UiStateService } from '../../services/ui-state.service';

const AUTOSAVE_MS = 90000;

@Component({
  selector: 'app-hoja-servicios',
  standalone: true,
  imports: [
    ToolbarComponent,
    CabeceraComponent,
    ServicioCardComponent,
    FirmasComponent,
    FotoModalComponent,
    LoadingModalComponent,
    AutoResizeDirective,
  ],
  templateUrl: './hoja-servicios.component.html',
  styleUrl: './hoja-servicios.component.css',
})
export class HojaServiciosComponent implements OnInit, OnDestroy {
  @ViewChild(FirmasComponent) firmas!: FirmasComponent;

  protected readonly formData = inject(FormDataService);
  protected readonly ui = inject(UiStateService);
  private readonly storageService = inject(StorageService);
  private readonly pdfExportService = inject(PdfExportService);

  private autosaveHandle?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.formData.fecha.set(new Date().toISOString().slice(0, 10));

    const sesion = this.storageService.cargarSesion();
    if (sesion && sesion.sv && sesion.sv.length > 0) {
      this.formData.setData(sesion);
      queueMicrotask(() => this.firmas.restore(sesion.firmaAgenteImg, sesion.firmaTutorImg));
    } else {
      this.formData.addServicio();
    }

    this.autosaveHandle = setInterval(() => {
      this.storageService.autoguardar(this.buildFullData());
    }, AUTOSAVE_MS);
  }

  ngOnDestroy(): void {
    if (this.autosaveHandle) clearInterval(this.autosaveHandle);
  }

  private buildFullData(): HojaServicio {
    const data = this.formData.getData();
    data.firmaAgenteImg = this.firmas.getAgenteDataUrl();
    data.firmaTutorImg = this.firmas.getTutorDataUrl();
    return data;
  }

  onAddServicio(): void {
    this.formData.addServicio();
  }

  onGuardarSesion(): void {
    this.storageService.guardarJSON(this.buildFullData());
    this.ui.mostrarGuardado();
  }

  async onCargarSesion(file: File): Promise<void> {
    try {
      const d = await this.storageService.cargarJSON(file);
      this.formData.setData(d);
      this.firmas.restore(d.firmaAgenteImg, d.firmaTutorImg);
    } catch (err) {
      alert('Error al leer el archivo.');
      console.error(err);
    }
  }

  async onExportarPdf(): Promise<void> {
    this.ui.loading.set(true);
    await new Promise(r => setTimeout(r, 150));
    try {
      const data = this.buildFullData();
      await this.pdfExportService.generarPDF(data, () => this.ui.loading.set(false));
    } catch (err) {
      this.ui.loading.set(false);
      alert('Error al generar el PDF:\n' + (err as Error).message);
      console.error(err);
    }
  }

  onLimpiar(): void {
    if (!confirm('¿Limpiar todos los datos del formulario?')) return;
    this.formData.limpiar();
    this.firmas.restore(null, null);
  }
}
