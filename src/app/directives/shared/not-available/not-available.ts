import { Directive, ElementRef, inject, Input, OnInit, Renderer2, HostListener } from '@angular/core';
import { GameInfo } from '../../../components/game-card/game-card';

@Directive({
  selector: '[appNotAvailable]'
})
export class NotAvailable implements OnInit {
  private el = inject(ElementRef<HTMLElement>);
  private renderer = inject(Renderer2);
  private overlay: HTMLElement | null = null;
  
  @Input('appNotAvailable') game!: GameInfo;

  ngOnInit() {
    if (this.game?.linkTree.length === 0) {
      const host = this.el.nativeElement;
      this.renderer.setStyle(host, 'position', 'relative');
      this.renderer.setStyle(host, 'cursor', 'not-allowed');
      this.renderer.addClass(host, 'not-available');

      this.overlay = this.renderer.createElement('div');
      const text = this.renderer.createText('No disponible');
      this.renderer.appendChild(this.overlay, text);

      const styles = {
        'position': 'absolute',
        'inset': '0',
        'background': 'rgba(0, 0, 0, 0.3)',
        'backdrop-filter': 'blur(2px)',
        'color': 'white',
        'display': 'flex',
        'align-items': 'center',
        'justify-content': 'center',
        'font-size': '16px',
        'font-weight': 'normal',
        'letter-spacing': '0.2rem',
        'font-family': 'helvetica',
        'border-radius': 'inherit',
        'z-index': '1000',
        'opacity': '0',
        'transition': 'opacity 0.3s ease-in-out'
      };

      Object.entries(styles).forEach(([property, value]) => {
        this.renderer.setStyle(this.overlay, property, value);
      });

      this.renderer.appendChild(host, this.overlay);
    }
  }

  @HostListener('mouseenter')
  onMouseEnter() {
    if (this.overlay) {
      this.renderer.setStyle(this.overlay, 'opacity', '1');
    }
  }

  @HostListener('mouseleave')
  onMouseLeave() {
    if (this.overlay) {
      this.renderer.setStyle(this.overlay, 'opacity', '0');
    }
  }
}
