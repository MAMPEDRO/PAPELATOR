import { Injectable } from '@angular/core';
import { HojaServicio } from '../models/hoja-servicio.model';
import { Servicio } from '../models/servicio.model';

/* A4 a 96dpi, márgenes 10mm c/lado: 190mm×3.7795=718px / 277mm×3.7795=1047px */
const PDF_W = 710;
const PAGE_H = 1047;
const FOOTER_H = 92;
const SV_GAP = 10;

type SvBlockData = Partial<Servicio> & { _resultadoCont?: string };

interface PdfPageItem {
  html: string;
  h: number;
}
interface PdfPage {
  items: PdfPageItem[];
  hUsed: number;
  isFirst: boolean;
}

@Injectable({ providedIn: 'root' })
export class PdfExportService {
  private escudoDataUrl: string | null = null;

  private async getEscudoDataUrl(): Promise<string> {
    if (this.escudoDataUrl) return this.escudoDataUrl;
    const res = await fetch('/escudo.jpg');
    const blob = await res.blob();
    this.escudoDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('No se pudo cargar el escudo'));
      reader.readAsDataURL(blob);
    });
    return this.escudoDataUrl;
  }

  private esc(t: string | undefined | null): string {
    return (t || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');
  }

  private svBlockHTML(num: number, sv: SvBlockData, label: string | null): string {
    const displayNum: number | string = label || num;
    const numCell =
      typeof displayNum === 'number'
        ? `<div style="display:flex;align-items:center;justify-content:center;width:44px;min-height:52px;
        font-size:20pt;font-weight:900;color:#ffd060;background:#003087;padding:6px 2px;
        border-right:1px solid rgba(255,255,255,.2);flex-shrink:0;
        -webkit-print-color-adjust:exact;print-color-adjust:exact;">${displayNum}</div>`
        : `<div style="display:flex;align-items:center;justify-content:center;width:44px;min-height:36px;
        font-size:9pt;font-weight:bold;color:#ffd060;background:#003087;padding:4px 2px;
        border-right:1px solid rgba(255,255,255,.2);flex-shrink:0;text-align:center;
        -webkit-print-color-adjust:exact;print-color-adjust:exact;">${displayNum}</div>`;

    if (label) {
      return `<div style="border:1.8px solid #003087;margin-bottom:${SV_GAP}px;border-radius:3px;overflow:hidden;">
      <div style="display:flex;background:#003087;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
        ${numCell}
        <div style="flex:1;padding:8px 12px;display:flex;align-items:center;">
          <span style="color:rgba(255,255,255,.9);font-size:10pt;font-style:italic;">↩ Continuación – ${label}</span>
        </div>
      </div>
      <div style="display:flex;align-items:stretch;border-top:1.2px solid #c0d0e8;">
        <div style="min-width:102px;max-width:102px;padding:6px 8px;font-size:8pt;font-weight:bold;
          color:#003087;text-transform:uppercase;letter-spacing:.4px;background:#eef3fb;
          border-right:1.8px solid #003087;display:flex;align-items:flex-start;
          -webkit-print-color-adjust:exact;print-color-adjust:exact;">Resultado<br/>(cont.)</div>
        <div style="flex:1;padding:7px 10px;font-size:10.5pt;line-height:1.6;white-space:pre-wrap;word-wrap:break-word;">${this.esc(sv._resultadoCont)}</div>
      </div>
    </div>`;
    }

    return `<div style="border:1.8px solid #003087;margin-bottom:${SV_GAP}px;border-radius:3px;overflow:hidden;">
    <div style="display:flex;background:#003087;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
      ${numCell}
      <div style="display:flex;flex-direction:column;padding:6px 8px;border-right:1px solid rgba(255,255,255,.2);min-width:110px;">
        <span style="font-size:7pt;color:rgba(255,255,255,.7);text-transform:uppercase;margin-bottom:2px;">Hora Inicio</span>
        <span style="font-size:11pt;color:white;font-weight:bold;">${this.esc(sv.inicio) || '—'}</span>
      </div>
      <div style="display:flex;flex-direction:column;padding:6px 8px;border-right:1px solid rgba(255,255,255,.2);min-width:110px;">
        <span style="font-size:7pt;color:rgba(255,255,255,.7);text-transform:uppercase;margin-bottom:2px;">Hora Final</span>
        <span style="font-size:11pt;color:white;font-weight:bold;">${this.esc(sv.final) || '—'}</span>
      </div>
      <div style="display:flex;flex-direction:column;padding:6px 8px;flex:1;">
        <span style="font-size:7pt;color:rgba(255,255,255,.7);text-transform:uppercase;margin-bottom:2px;">Agentes con los que se realiza</span>
        <span style="font-size:10.5pt;color:white;">${this.esc(sv.agentes) || '—'}</span>
      </div>
    </div>
    ${
      sv.lugar
        ? `<div style="display:flex;align-items:stretch;border-top:1.2px solid #c0d0e8;background:#f4f7fb;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
      <div style="min-width:102px;max-width:102px;padding:6px 8px;font-size:8pt;font-weight:bold;color:#003087;text-transform:uppercase;letter-spacing:.4px;background:#e4ecf8;border-right:1.8px solid #003087;display:flex;align-items:center;-webkit-print-color-adjust:exact;print-color-adjust:exact;">Lugar /<br/>Localiz.</div>
      <div style="flex:1;padding:7px 10px;font-size:10.5pt;">${this.esc(sv.lugar)}</div>
    </div>`
        : ''
    }
    ${
      sv.servicio
        ? `<div style="display:flex;align-items:stretch;border-top:1.2px solid #c0d0e8;">
      <div style="min-width:102px;max-width:102px;padding:6px 8px;font-size:8pt;font-weight:bold;color:#003087;text-transform:uppercase;letter-spacing:.4px;background:#eef3fb;border-right:1.8px solid #003087;display:flex;align-items:flex-start;-webkit-print-color-adjust:exact;print-color-adjust:exact;">Servicio</div>
      <div style="flex:1;padding:7px 10px;font-size:10.5pt;line-height:1.6;white-space:pre-wrap;word-wrap:break-word;">${this.esc(sv.servicio)}</div>
    </div>`
        : ''
    }
    ${
      sv.resultado !== undefined
        ? `<div style="display:flex;align-items:stretch;border-top:1.2px solid #c0d0e8;">
      <div style="min-width:102px;max-width:102px;padding:6px 8px;font-size:8pt;font-weight:bold;color:#003087;text-transform:uppercase;letter-spacing:.4px;background:#eef3fb;border-right:1.8px solid #003087;display:flex;align-items:flex-start;-webkit-print-color-adjust:exact;print-color-adjust:exact;">Resultado</div>
      <div style="flex:1;padding:7px 10px;font-size:10.5pt;line-height:1.6;white-space:pre-wrap;word-wrap:break-word;">${this.esc(sv.resultado)}</div>
    </div>`
        : ''
    }
    ${
      sv.fotos && sv.fotos.length
        ? `<div style="display:flex;align-items:stretch;border-top:1.2px solid #c0d0e8;">
      <div style="min-width:102px;max-width:102px;padding:6px 8px;font-size:8pt;font-weight:bold;color:#003087;text-transform:uppercase;letter-spacing:.4px;background:#eef3fb;border-right:1.8px solid #003087;display:flex;align-items:flex-start;-webkit-print-color-adjust:exact;print-color-adjust:exact;">Fotografías</div>
      <div style="flex:1;padding:7px 10px;display:flex;flex-wrap:wrap;gap:6px;">
        ${sv.fotos.map(f => `<img src="${f}" style="width:90px;height:90px;object-fit:cover;border:1px solid #c0d0e8;border-radius:3px;"/>`).join('')}
      </div>
    </div>`
        : ''
    }
  </div>`;
  }

  private ordenesHTML(text: string): string {
    if (!text) return '';
    const HDR =
      'background:#003087;color:white;padding:7px 10px;font-size:8.5pt;' +
      'font-weight:bold;text-transform:uppercase;letter-spacing:.5px;' +
      '-webkit-print-color-adjust:exact;print-color-adjust:exact;';
    return `<div style="border:1.8px solid #003087;border-radius:3px;margin-bottom:10px;overflow:hidden;">
    <div style="${HDR}">ORDENES DEL DIA, COMUNICADOS, INCIDENCIAS:</div>
    <div style="padding:8px 10px;font-size:10.5pt;line-height:1.6;white-space:pre-wrap;word-wrap:break-word;">${this.esc(text)}</div>
  </div>`;
  }

  private incidenciasHTML(text: string): string {
    if (!text) return '';
    return `<div style="border:1.8px solid #003087;border-radius:3px;margin-bottom:10px;overflow:hidden;">
    <div style="display:flex;align-items:stretch;">
      <div style="min-width:102px;max-width:102px;padding:6px 8px;font-size:8pt;font-weight:bold;color:#003087;text-transform:uppercase;letter-spacing:.4px;background:#eef3fb;border-right:1.8px solid #003087;display:flex;align-items:center;-webkit-print-color-adjust:exact;print-color-adjust:exact;">Incidencias</div>
      <div style="flex:1;padding:7px 10px;font-size:10.5pt;line-height:1.6;white-space:pre-wrap;word-wrap:break-word;">${this.esc(text)}</div>
    </div>
  </div>`;
  }

  private footerHTML(d: HojaServicio): string {
    const aImg = d.firmaAgenteImg
      ? `<img src="${d.firmaAgenteImg}" style="max-height:36px;max-width:160px;display:block;margin-top:4px;" alt=""/>`
      : '';
    const tImg = d.firmaTutorImg
      ? `<img src="${d.firmaTutorImg}"  style="max-height:36px;max-width:160px;display:block;margin-top:4px;" alt=""/>`
      : '';
    return `<div style="display:grid;grid-template-columns:1fr 1fr;border:1.8px solid #003087;border-radius:3px;overflow:hidden;background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
    <div style="padding:7px 10px;border-right:1.8px solid #003087;">
      <div style="font-size:7.5pt;font-weight:bold;color:#003087;text-transform:uppercase;letter-spacing:.4px;margin-bottom:3px;">Firmado por – Agente en Prácticas</div>
      <div style="font-size:10pt;color:#111;">${this.esc(d.firmaAgente) || '&nbsp;'}</div>
      ${aImg}
    </div>
    <div style="padding:7px 10px;">
      <div style="font-size:7.5pt;font-weight:bold;color:#003087;text-transform:uppercase;letter-spacing:.4px;margin-bottom:3px;">Visto Bueno – Oficial Tutor</div>
      <div style="font-size:10pt;color:#111;">${this.esc(d.firmaTutor) || '&nbsp;'}</div>
      ${tImg}
    </div>
  </div>`;
  }

  private fullHeaderHTML(d: HojaServicio, escudo: string): string {
    const fmtF = d.fecha ? d.fecha.split('-').reverse().join('/') : '—';
    return `<div style="display:grid;grid-template-columns:250px 1fr;gap:14px;align-items:center;margin-bottom:10px;">
    <div style="display:flex;align-items:center;gap:8px;">
      <img src="${escudo}"
           style="width:72px;height:72px;object-fit:contain;flex-shrink:0;" alt=""/>
      <div style="font-size:11pt;font-weight:900;color:#003087;line-height:1.3;text-transform:uppercase;">
        Policía Local<br/>Alhaurín de la Torre</div>
    </div>
    <table style="border-collapse:separate;border-spacing:0 6px;font-size:11pt;">
      <tr>
        <td style="white-space:nowrap;font-size:8.5pt;font-weight:bold;color:#003087;text-transform:uppercase;padding-right:6px;">Fecha:</td>
        <td style="border-bottom:1.8px solid #003087;padding:1px 4px;width:130px;font-weight:bold;color:#003087;">${fmtF}</td>
        <td style="white-space:nowrap;font-size:8.5pt;font-weight:bold;color:#003087;text-transform:uppercase;padding:0 6px 0 14px;">Turno:</td>
        <td style="border-bottom:1.8px solid #003087;padding:1px 4px;width:105px;font-weight:bold;color:#003087;">${this.esc(d.turno) || '—'}</td>
      </tr>
      <tr>
        <td style="white-space:nowrap;font-size:8.5pt;font-weight:bold;color:#003087;text-transform:uppercase;padding-right:6px;">Indicativo:</td>
        <td style="border-bottom:1.8px solid #003087;padding:1px 4px;font-weight:bold;color:#003087;">${this.esc(d.indicativo) || '—'}</td>
        <td style="white-space:nowrap;font-size:8.5pt;font-weight:bold;color:#003087;text-transform:uppercase;padding:0 6px 0 14px;">Oficial Tutor:</td>
        <td style="border-bottom:1.8px solid #003087;padding:1px 4px;font-weight:bold;color:#003087;">${this.esc(d.tutor) || '—'}</td>
      </tr>
    </table>
  </div>
  <div style="text-align:center;font-size:12pt;font-weight:900;color:#003087;text-transform:uppercase;letter-spacing:.4px;border-top:2.5px solid #003087;border-bottom:2.5px solid #003087;padding:5px 0;margin-bottom:8px;">Hoja de Servicios Diarios de Agentes en Prácticas</div>
  <div style="font-size:9pt;color:#555;margin-bottom:10px;line-height:1.5;">El Agente en prácticas que suscribe da parte a Vd. que en el día de la fecha y durante el servicio asignado ha realizado los siguientes servicios:</div>`;
  }

  private compactHeaderHTML(d: HojaServicio, pageNum: number, escudo: string): string {
    const fechaFmt = d.fecha ? d.fecha.split('-').reverse().join('/') : '—';
    return `<div style="display:flex;align-items:center;gap:12px;border-bottom:2px solid #003087;padding-bottom:7px;margin-bottom:8px;">
    <img src="${escudo}" style="width:36px;height:36px;object-fit:contain;" alt=""/>
    <div style="flex:1;">
      <div style="font-size:10pt;font-weight:900;color:#003087;text-transform:uppercase;">Policía Local · Alhaurín de la Torre</div>
      <div style="font-size:8.5pt;color:#555;">Fecha: ${fechaFmt} &nbsp;·&nbsp; Turno: ${this.esc(d.turno) || '—'} &nbsp;·&nbsp; Indicativo: ${this.esc(d.indicativo) || '—'}</div>
    </div>
    <div style="font-size:9pt;font-weight:bold;color:#003087;">Pág. ${pageNum}</div>
  </div>`;
  }

  private async measureHTML(html: string): Promise<number> {
    const mz = document.getElementById('mz');
    if (!mz) return 0;
    mz.style.width = PDF_W + 'px';
    mz.innerHTML = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;">${html}</div>`;
    await new Promise<void>(r => requestAnimationFrame(() => r()));
    const h = (mz.firstChild as HTMLElement)?.offsetHeight ?? 0;
    mz.innerHTML = '';
    return h;
  }

  private async paginate(
    d: HojaServicio,
    firstHdrHeight: number,
    contHdrHeight: number
  ): Promise<PdfPage[]> {
    const pages: PdfPage[] = [];
    let currentH = 0;
    let isFirst = true;

    const avail = () => (isFirst ? PAGE_H - firstHdrHeight - FOOTER_H : PAGE_H - contHdrHeight - FOOTER_H);
    const newPage = () => {
      pages.push({ items: [], hUsed: 0, isFirst });
      isFirst = false;
      currentH = 0;
    };
    const lastPage = () => pages[pages.length - 1];
    const addItem = (html: string, h: number) => {
      const pg = lastPage();
      pg.items.push({ html, h });
      pg.hUsed += h;
      currentH += h;
    };

    newPage();

    if (d.ordenes) {
      const oHtml = this.ordenesHTML(d.ordenes);
      const oH = (await this.measureHTML(oHtml)) + 6;
      if (oH > avail() - currentH && currentH > 0) newPage();
      addItem(oHtml, oH);
    }

    for (let i = 0; i < d.sv.length; i++) {
      const sv = d.sv[i];
      const svNum = i + 1;
      const fullHtml = this.svBlockHTML(svNum, sv, null);
      let fullH = await this.measureHTML(fullHtml);
      fullH += SV_GAP;
      const space = avail() - currentH;

      if (fullH <= space) {
        addItem(fullHtml, fullH);
      } else if (fullH <= avail()) {
        newPage();
        addItem(fullHtml, fullH);
      } else {
        const svSinResultado: SvBlockData = { ...sv, resultado: '' };
        const htmlSinR = this.svBlockHTML(svNum, svSinResultado, null);
        const hSinR = (await this.measureHTML(htmlSinR)) + SV_GAP;
        const spaceAhora = avail() - currentH;
        const pageForFirst = spaceAhora > 80 ? spaceAhora : avail();

        if (spaceAhora < 80) newPage();

        const lineH = 22;
        const resultadoSpace = (pageForFirst < avail() ? pageForFirst : avail()) - hSinR;
        const linesFirst = Math.max(2, Math.floor(resultadoSpace / lineH));
        const charsPerLine = 80;
        const splitAt = linesFirst * charsPerLine;

        const texto = sv.resultado || '';
        const part1 = texto.slice(0, splitAt).trim();
        const part2 = texto.slice(splitAt).trim();

        const sv1: SvBlockData = { ...sv, resultado: part1 };
        const html1 = this.svBlockHTML(svNum, sv1, null);
        const h1 = (await this.measureHTML(html1)) + SV_GAP;
        addItem(html1, h1);

        if (part2) {
          newPage();
          const continLabel = `Servicio ${svNum}`;
          let remaining = part2;
          while (remaining) {
            const chunk = remaining.slice(0, splitAt * 2);
            remaining = remaining.slice(chunk.length).trim();
            const svCont: SvBlockData = { _resultadoCont: chunk };
            const htmlCont = this.svBlockHTML(svNum, svCont, continLabel);
            const hCont = (await this.measureHTML(htmlCont)) + SV_GAP;
            const sp = avail() - currentH;
            if (hCont > sp && currentH > 0) newPage();
            addItem(htmlCont, hCont);
            if (remaining) newPage();
          }
        }
      }
    }

    if (d.incidencias) {
      const incHtml = this.incidenciasHTML(d.incidencias);
      const incH = (await this.measureHTML(incHtml)) + 6;
      if (incH > avail() - currentH && currentH > 0) newPage();
      addItem(incHtml, incH);
    }

    return pages;
  }

  private buildPdfHTML(
    pages: PdfPage[],
    d: HojaServicio,
    firstHdrHeight: number,
    contHdrHeight: number,
    escudo: string
  ): string {
    const arr: string[] = [];
    pages.forEach((pg, idx) => {
      const pn = idx + 1;
      const hdr = pg.isFirst ? this.fullHeaderHTML(d, escudo) : this.compactHeaderHTML(d, pn, escudo);
      const hdrH = pg.isFirst ? firstHdrHeight : contHdrHeight;
      const content = pg.items.map(it => it.html).join('');
      arr.push(`<div class="pdf-page" style="width:190mm;height:277mm;
      display:flex;flex-direction:column;background:white;
      page-break-after:always;break-after:page;
      -webkit-print-color-adjust:exact;print-color-adjust:exact;
      font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;">
      <div style="height:${hdrH}px;flex-shrink:0;overflow:hidden;">${hdr}</div>
      <div style="flex:1;min-height:0;overflow:hidden;">${content}</div>
      <div style="flex-shrink:0;height:${FOOTER_H}px;border-top:2px solid #003087;padding-top:6px;
        -webkit-print-color-adjust:exact;print-color-adjust:exact;">${this.footerHTML(d)}</div>
    </div>`);
    });
    return arr.join('');
  }

  /** `onReady` se invoca justo antes de abrir la ventana de impresión (para ocultar el modal de carga, como en el original). */
  async generarPDF(d: HojaServicio, onReady?: () => void): Promise<void> {
    const escudo = await this.getEscudoDataUrl();
    const fullHtml = this.fullHeaderHTML(d, escudo);
    const compactHtml = this.compactHeaderHTML(d, 2, escudo);
    const firstHdrHeight = await this.measureHTML(fullHtml);
    const contHdrHeight = await this.measureHTML(compactHtml);
    const pages = await this.paginate(d, firstHdrHeight, contHdrHeight);
    const content = this.buildPdfHTML(pages, d, firstHdrHeight, contHdrHeight, escudo);
    const fecha = d.fecha || new Date().toISOString().slice(0, 10);
    const ind = d.indicativo || 'agente';
    onReady?.();

    const win = window.open('', '_blank', 'width=900,height=750,menubar=no,toolbar=no');
    if (!win) {
      throw new Error(
        'El navegador bloqueó la ventana emergente.\nActiva las ventanas emergentes para esta página.'
      );
    }
    win.document.write(`<!DOCTYPE html>
<html lang="es"><head>
<meta charset="UTF-8"/>
<title>Hoja de Servicios – ${fecha} – ${ind}</title>
<style>
  @page{size:A4 portrait;margin:0;}
  *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;box-sizing:border-box;}
  body{margin:0;background:white;font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;}
  .pdf-page{page-break-after:always;break-after:page;}
  .pdf-page:last-child{page-break-after:avoid;break-after:avoid;}
  #printbar{background:#003087;color:white;padding:10px 20px;display:flex;
    align-items:center;justify-content:space-between;font-size:10pt;
    position:sticky;top:0;z-index:999;}
  #printbar button{background:#f0a500;border:none;padding:8px 22px;
    font-size:10pt;font-weight:bold;cursor:pointer;border-radius:4px;}
  @media print{#printbar{display:none!important;}
    body{background:white;}
    .pdf-page{margin:10mm auto!important;}}
  @media screen{body{background:#6a7b9a;}
    .pdf-page{box-shadow:0 4px 20px rgba(0,0,0,.4);margin:15px auto;}}
</style></head>
<body>
<div id="printbar">
  <span>📋 Hoja de Servicios · Alhaurín de la Torre · ${fecha}</span>
  <button onclick="window.print()">🖨️ Guardar PDF</button>
</div>
${content}
<script>
  window.addEventListener('load',()=>setTimeout(()=>window.print(),600));
<\/script>
</body></html>`);
    win.document.close();
  }
}
