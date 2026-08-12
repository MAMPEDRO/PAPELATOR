import { Component, Input, computed, inject, signal } from '@angular/core';
import { AutoResizeDirective } from '../../directives/auto-resize.directive';
import { FormDataService } from '../../services/form-data.service';
import { PhotoService } from '../../services/photo.service';
import { SpeechService } from '../../services/speech.service';
import { UiStateService } from '../../services/ui-state.service';

type Campo = 'servicio' | 'resultado';

@Component({
  selector: 'app-servicio-card',
  standalone: true,
  imports: [AutoResizeDirective],
  templateUrl: './servicio-card.component.html',
  styleUrl: './servicio-card.component.css',
})
export class ServicioCardComponent {
  @Input({ required: true }) index!: number;

  protected readonly formData = inject(FormDataService);
  private readonly photoService = inject(PhotoService);
  private readonly speechService = inject(SpeechService);
  protected readonly ui = inject(UiStateService);

  protected readonly micSupported = this.speechService.supported;
  protected readonly listening = signal<Record<Campo, boolean>>({
    servicio: false,
    resultado: false,
  });

  protected readonly servicio = computed(() => this.formData.servicios()[this.index]);
  protected readonly numero = computed(() => this.index + 1);

  onField(campo: 'inicio' | 'final' | 'agentes' | 'lugar' | 'servicio' | 'resultado', evt: Event): void {
    const value = (evt.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.formData.updateServicio(this.index, { [campo]: value } as any);
  }

  toggleMic(campo: Campo): void {
    this.speechService.toggle(
      `${this.index}-${campo}`,
      texto => {
        const actual = this.servicio()[campo] || '';
        const nuevo = (actual + ' ' + texto).trim();
        this.formData.updateServicio(this.index, { [campo]: nuevo } as any);
      },
      escuchando => this.listening.update(l => ({ ...l, [campo]: escuchando }))
    );
  }

  eliminar(): void {
    if (!confirm(`¿Eliminar el Servicio ${this.numero()}?`)) return;
    this.formData.delServicio(this.index);
  }

  async onFotosSeleccionadas(evt: Event): Promise<void> {
    const input = evt.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    input.value = '';
    if (!files.length) return;
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      try {
        const dataUrl = await this.photoService.resizeImage(f);
        const fotos = [...this.servicio().fotos, dataUrl];
        this.formData.updateServicio(this.index, { fotos });
      } catch (err) {
        console.error(err);
      }
    }
  }

  eliminarFoto(i: number): void {
    const fotos = this.servicio().fotos.filter((_, fi) => fi !== i);
    this.formData.updateServicio(this.index, { fotos });
  }

  verFoto(src: string): void {
    this.ui.abrirFoto(src);
  }
}
