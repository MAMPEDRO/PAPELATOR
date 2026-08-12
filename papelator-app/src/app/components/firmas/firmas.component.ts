import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { FormDataService } from '../../services/form-data.service';
import { SignatureService } from '../../services/signature.service';

@Component({
  selector: 'app-firmas',
  standalone: true,
  templateUrl: './firmas.component.html',
  styleUrl: './firmas.component.css',
})
export class FirmasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvasAgente') canvasAgenteRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('canvasTutor') canvasTutorRef!: ElementRef<HTMLCanvasElement>;

  protected readonly formData = inject(FormDataService);
  private readonly signatureService = inject(SignatureService);

  private detachAgente?: () => void;
  private detachTutor?: () => void;

  ngAfterViewInit(): void {
    this.detachAgente = this.signatureService.attach(this.canvasAgenteRef.nativeElement);
    this.detachTutor = this.signatureService.attach(this.canvasTutorRef.nativeElement);
  }

  ngOnDestroy(): void {
    this.detachAgente?.();
    this.detachTutor?.();
  }

  clearAgente(): void {
    this.signatureService.clear(this.canvasAgenteRef.nativeElement);
  }

  clearTutor(): void {
    this.signatureService.clear(this.canvasTutorRef.nativeElement);
  }

  getAgenteDataUrl(): string | null {
    return this.signatureService.dataURL(this.canvasAgenteRef.nativeElement);
  }

  getTutorDataUrl(): string | null {
    return this.signatureService.dataURL(this.canvasTutorRef.nativeElement);
  }

  restore(agenteImg: string | null, tutorImg: string | null): void {
    this.clearAgente();
    this.clearTutor();
    if (agenteImg) this.signatureService.restore(this.canvasAgenteRef.nativeElement, agenteImg);
    if (tutorImg) this.signatureService.restore(this.canvasTutorRef.nativeElement, tutorImg);
  }
}
