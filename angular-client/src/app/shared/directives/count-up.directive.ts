import { Directive, ElementRef, Input, OnChanges, OnDestroy, SimpleChanges, inject } from '@angular/core';

@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective implements OnChanges, OnDestroy {
  private element = inject<ElementRef<HTMLElement>>(ElementRef);
  private frame = 0;
  private timer = 0;

  @Input() appCountUp: number | string | null = 0;
  @Input() countPrefix = '';
  @Input() countSuffix = '';
  @Input() countDecimals = 0;
  @Input() countDuration = 1800;
  @Input() countDelay = 0;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['appCountUp'] || changes['countPrefix'] || changes['countSuffix'] || changes['countDecimals'] || changes['countDelay']) {
      this.scheduleAnimation();
    }
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    window.clearTimeout(this.timer);
  }

  private scheduleAnimation(): void {
    cancelAnimationFrame(this.frame);
    window.clearTimeout(this.timer);
    this.write(0);
    const delay = Math.max(0, Number(this.countDelay) || 0);
    this.timer = window.setTimeout(() => this.animate(), delay);
  }

  private animate(): void {
    cancelAnimationFrame(this.frame);
    const end = this.toNumber(this.appCountUp);
    const startAt = performance.now();
    const duration = Math.max(120, Number(this.countDuration) || 900);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      this.write(end * eased);
      if (progress < 1) this.frame = requestAnimationFrame(tick);
      else this.write(end);
    };
    this.write(0);
    this.frame = requestAnimationFrame(tick);
  }

  private write(value: number): void {
    let fixed = Number(value.toFixed(this.countDecimals));
    if (Object.is(fixed, -0)) fixed = 0;
    const formatted = fixed.toLocaleString('en-US', {
      minimumFractionDigits: this.countDecimals,
      maximumFractionDigits: this.countDecimals,
    });
    this.element.nativeElement.textContent = `${this.countPrefix}${formatted}${this.countSuffix}`;
  }

  private toNumber(value: number | string | null): number {
    if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
    const normalized = String(value ?? '0').replace(/[^0-9.-]/g, '');
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }
}
