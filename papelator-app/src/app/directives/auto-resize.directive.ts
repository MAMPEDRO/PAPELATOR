import { AfterViewInit, Directive, ElementRef, HostListener, Input, OnChanges } from '@angular/core';

/** Ajusta la altura del textarea a su contenido, igual que autoResize() en el original. */
@Directive({
  selector: 'textarea[autoResize]',
  standalone: true,
})
export class AutoResizeDirective implements AfterViewInit, OnChanges {
  @Input('autoResize') watchValue: unknown;

  constructor(private el: ElementRef<HTMLTextAreaElement>) {}

  ngAfterViewInit(): void {
    this.resize();
  }

  ngOnChanges(): void {
    queueMicrotask(() => this.resize());
  }

  @HostListener('input')
  onInput(): void {
    this.resize();
  }

  private resize(): void {
    const el = this.el.nativeElement;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }
}
