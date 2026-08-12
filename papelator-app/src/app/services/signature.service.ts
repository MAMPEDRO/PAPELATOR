import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SignatureService {
  /** Engancha los listeners de dibujo (ratón + táctil) a un canvas de firma. Devuelve función de limpieza. */
  attach(canvas: HTMLCanvasElement): () => void {
    const ctx = canvas.getContext('2d')!;
    let drawing = false;

    const pos = (e: MouseEvent | TouchEvent) => {
      const r = canvas.getBoundingClientRect();
      const s = 'touches' in e && e.touches.length ? e.touches[0] : (e as MouseEvent);
      return {
        x: (s.clientX - r.left) * (canvas.width / r.width),
        y: (s.clientY - r.top) * (canvas.height / r.height),
      };
    };
    const start = (e: MouseEvent | TouchEvent) => {
      e.preventDefault();
      drawing = true;
      const p = pos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    };
    const draw = (e: MouseEvent | TouchEvent) => {
      if (!drawing) return;
      e.preventDefault();
      const p = pos(e);
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#003087';
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    };
    const stop = () => {
      drawing = false;
    };

    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stop);
    canvas.addEventListener('mouseleave', stop);
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stop);

    return () => {
      canvas.removeEventListener('mousedown', start);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stop);
      canvas.removeEventListener('mouseleave', stop);
      canvas.removeEventListener('touchstart', start);
      canvas.removeEventListener('touchmove', draw);
      canvas.removeEventListener('touchend', stop);
    };
  }

  clear(canvas: HTMLCanvasElement): void {
    canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
  }

  dataURL(canvas: HTMLCanvasElement): string | null {
    const ctx = canvas.getContext('2d')!;
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const blank = d.every(v => v === 0);
    return blank ? null : canvas.toDataURL('image/png');
  }

  restore(canvas: HTMLCanvasElement, dataUrl: string): void {
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0);
    img.src = dataUrl;
  }
}
