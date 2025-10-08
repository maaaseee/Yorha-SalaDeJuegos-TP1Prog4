import { Component, ElementRef, ViewChild } from '@angular/core';
import { GameCard, GameInfo } from '../../components/game-card/game-card';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'home',
  imports: [GameCard, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
  standalone: true
})
export class Home {
  // Con ViewChild, obtenemos la referencia al elemento 'section' en el DOM.
  @ViewChild('gamesContainer') gamesContainer!: ElementRef<HTMLElement>;

  homeTitle = "YoRHa Game Room"
  games: GameInfo[] = [
    {
      title: 'Ahorcado',
      description: 'Adivina la palabra oculta. Cada error te acerca a la derrota.',
      linkTree: '/games/hangman'
    },
    {
      title: 'Mayor o menor',
      description: 'Adivina si la siguiente carta es mayor o menor a la actual.',
      linkTree: '/games/guess-the-card'
    },
    {
      title: 'Preguntados',
      description: 'Responde preguntas de cultura general y demuestra tu conocimiento.',
      linkTree: '/games/trivia'
    },
    {
      title: 'Sudoku',
      description: 'Los números no deben repetirse en la fila o columna',
      linkTree: '/games/sudoku'
    }
  ];

  scrollLeft(): void {
    const element = this.gamesContainer.nativeElement;
    const scrollAmount = element.firstElementChild?.clientWidth || 300; // Por defecto 300px si no hay elementos
    element.scrollLeft -= scrollAmount + 40; 
  }

  scrollRight(): void {
    const element = this.gamesContainer.nativeElement;
    const scrollAmount = element.firstElementChild?.clientWidth || 300;
    element.scrollLeft += scrollAmount + 40;
  }
}
