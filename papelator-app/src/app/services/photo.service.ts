import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PhotoService {
  resizeImage(file: File, maxDim = 1280, quality = 0.72): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => reject(new Error('No se pudo leer la imagen'));
        img.src = e.target!.result as string;
      };
      reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
      reader.readAsDataURL(file);
    });
  }

  async processFiles(files: File[]): Promise<string[]> {
    const results: string[] = [];
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      try {
        results.push(await this.resizeImage(f));
      } catch (err) {
        console.error(err);
      }
    }
    return results;
  }
}
