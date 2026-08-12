import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiStateService {
  readonly fotoModalSrc = signal<string | null>(null);
  readonly loading = signal(false);
  readonly savedMsgVisible = signal(false);

  abrirFoto(src: string): void {
    this.fotoModalSrc.set(src);
  }

  cerrarFoto(): void {
    this.fotoModalSrc.set(null);
  }

  mostrarGuardado(): void {
    this.savedMsgVisible.set(true);
    setTimeout(() => this.savedMsgVisible.set(false), 3000);
  }
}
