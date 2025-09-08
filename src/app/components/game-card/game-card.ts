import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type GameInfo = {
  title: string;
  description: string;
  // Puedes añadir una URL para la imagen del juego si quieres.
  // imageUrl: string;
};

@Component({
  selector: 'game-card',
  imports: [],
  templateUrl: './game-card.html',
  styleUrl: './game-card.css',
  standalone: true
})

export class GameCard {
  game = input.required<GameInfo>();
}
