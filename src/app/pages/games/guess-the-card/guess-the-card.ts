import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Card } from '../../../models/games/guess_the_card/Card';
import { GuessTheCardService } from '../../../services/games/guess_the_card/guess-the-card-service';

@Component({
  selector: 'app-guess-the-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './guess-the-card.html',
  styleUrl: './guess-the-card.css'
})
export class GuessTheCard implements OnInit {
  currentCard = signal<Card | null>(null);
  nextCard = signal<Card | null>(null);
  score = signal<number>(0);
  isGameOver = signal<boolean>(false);
  message = signal<string>('¿La siguiente carta será mayor o menor?');

  isLoadingCurrent = signal(true);
  isLoadingNext = signal(true);

  constructor(private cardService: GuessTheCardService) {}

  ngOnInit(): void {
    this.startGame();
  }

  async startGame(): Promise<void> {
    try {
      await this.cardService.resetDeck();
      
      const firstCard = this.cardService.drawCard();
      const secondCard = this.cardService.drawCard();
      
      if (!firstCard || !secondCard) {
        throw new Error('No se pudieron cargar las cartas');
      }
      
      this.isLoadingCurrent.set(true);
      this.currentCard.set(firstCard);

      this.isLoadingNext.set(true);
      this.nextCard.set(secondCard);
      
      this.score.set(0);
      this.isGameOver.set(false);
      this.message.set('¿La siguiente carta será mayor o menor?');
    }
    catch (error) {
      console.error(error);
    }
  }

  guessHigher() {
    if (this.isGameOver()) return;

    const isCorrect = this.nextCard()!.value >= this.currentCard()!.value;
    if (isCorrect) {
      this.score.update(s => s + 1);
      this.message.set('¡Correcto! Sigue jugando.');
      this.currentCard.set(this.nextCard()!);
      this.nextCard.set(this.cardService.drawCard());
      if (!this.nextCard()) {
        this.endGame('¡Ganaste! No hay más cartas.');
      }
    } else {
      this.endGame('Incorrecto. Fin del juego.');
    }
  }

  guessLower(): void {
    if (this.isGameOver()) return;

    const isCorrect = this.nextCard()!.value <= this.currentCard()!.value;
    if (isCorrect) {
      this.score.update(s => s + 1);
      this.message.set('¡Correcto! Sigue jugando.');
      this.currentCard.set(this.nextCard());
      this.nextCard.set(this.cardService.drawCard());
      if (!this.nextCard()) {
        this.endGame('¡Ganaste! No hay más cartas.');
      }
    } else {
      this.endGame('Incorrecto. Fin del juego.');
    }
  }

  // Lógica para terminar el juego
  endGame(endMessage: string) {
    this.isGameOver.set(true);
    this.message.set(endMessage + ` Puntuación final: ${this.score()}`);
    this.cardService.saveGameSession(this.score());
  }

  onCurrentImageLoaded() { this.isLoadingCurrent.set(false); }

  onNextImageLoaded() { this.isLoadingNext.set(false); }
}
