import { Component } from '@angular/core';

interface FooterLink {
  label: string;
  url: string;
  iconClass?: string;
  target?: string;
}

@Component({
  selector: 'yorha-footer',
  imports: [],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {
  footerLinks: FooterLink[] = [
    { label: 'Repositorio', url: 'https://github.com/maaaseee/Yorha-SalaDeJuegos-TP1Prog4', iconClass: 'fa-brands fa-github', target: '_blank' },
    { label: 'Acerca de', url: '/about-me', iconClass: 'fas fa-info-circle' },
    { label: 'Contacto', url: 'mailto:federicoaieta@gmail.com', iconClass: 'fas fa-envelope' },
  ];
}
