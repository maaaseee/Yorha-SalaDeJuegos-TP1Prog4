import { Directive, ElementRef, HostListener, Input, OnInit, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appButtonHover]',
  standalone: true
})
export class ButtonHoverDirective implements OnInit {
  // Color de Fondo deseado para HOVER
  @Input('appButtonHoverColor') hoverBgColor: string = '#E3DBC7'; // Por defecto: Beige
  // Color del Texto deseado para HOVER
  @Input('appButtonHoverTextColor') hoverTextColor: string = 'black'; 

  // Almacena el color de fondo y de texto ORIGINAL del botón para restaurarlo
  private originalBgColor: string = '';
  private originalTextColor: string = '';

  // Inyectamos Renderer2
  constructor(
    private el: ElementRef, 
    private renderer: Renderer2 // <-- Renderer2 inyectado
  ) {}

  ngOnInit(): void {
    const element = this.el.nativeElement as HTMLElement;
    
    // Obtenemos los estilos BASE (no hover) del elemento cuando se inicializa.
    const computedStyle = window.getComputedStyle(element);
    
    // Guardamos el color de fondo base 
    this.originalBgColor = computedStyle.backgroundColor || 'transparent'; 
    // Guardamos el color de texto base 
    this.originalTextColor = computedStyle.color || 'var(--color-background, #E5E5E5)'; 

    // Opcional: Para evitar que el CSS :hover interfiera, 
    // podrías considerar remover la regla :hover del CSS y dejar que la directiva lo maneje todo.
  }

  @HostListener('mouseenter') onMouseEnter() {
    this.highlight(true);
  }

  @HostListener('mouseleave') onMouseLeave() {
    this.highlight(false);
  }

  private highlight(isHovering: boolean): void {
    const element = this.el.nativeElement as HTMLElement;
    
    if (isHovering) {
      this.renderer.setStyle(element, 'background-color', this.hoverBgColor);
      this.renderer.setStyle(element, 'color', this.hoverTextColor);
      
      this.renderer.setStyle(element, 'box-shadow', '0 0 10px rgba(227, 219, 199, 0.7)');
    } else {
      this.renderer.setStyle(element, 'background-color', this.originalBgColor);
      this.renderer.setStyle(element, 'color', this.originalTextColor);
      this.renderer.removeStyle(element, 'box-shadow');
    }
  }
}
