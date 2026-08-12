import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SpeechService {
  private readonly SR: any =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  private activeRec: any = null;
  private activeKey: unknown = null;

  get supported(): boolean {
    return !!this.SR;
  }

  /**
   * Alterna dictado por voz para `key` (identificador del textarea que dicta).
   * `onTranscript` recibe cada fragmento reconocido; `onListeningChange` refleja si está escuchando.
   */
  toggle(
    key: unknown,
    onTranscript: (text: string) => void,
    onListeningChange: (listening: boolean) => void
  ): void {
    if (!this.SR) return;
    if (this.activeRec && this.activeKey === key) {
      this.activeRec.stop();
      return;
    }
    if (this.activeRec) this.activeRec.stop();

    const rec = new this.SR();
    rec.lang = 'es-ES';
    rec.interimResults = false;
    rec.continuous = true;
    rec.onstart = () => {
      onListeningChange(true);
      this.activeRec = rec;
      this.activeKey = key;
    };
    rec.onresult = (e: any) => {
      const t = Array.from(e.results)
        .map((r: any) => r[0].transcript)
        .join(' ');
      onTranscript(t);
    };
    rec.onend = () => {
      onListeningChange(false);
      this.activeRec = null;
      this.activeKey = null;
    };
    rec.onerror = rec.onend;
    rec.start();
  }
}
