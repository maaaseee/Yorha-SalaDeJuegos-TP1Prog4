import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Card } from '../../../models/games/guess_the_card/Card';
import { GuessTheCardService } from '../../../services/games/guess_the_card/guess-the-card-service';
import { GameState } from '../../../models/games/GameState';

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
  message = signal<string>('¿La siguiente carta será mayor o menor?');
  isLoadingGame = signal<boolean>(false);

  gameState: GameState = 'ready';

  isLoadingCurrent = signal(true);
  isLoadingNext = signal(true);

  constructor(private cardService: GuessTheCardService) {}

  ngOnInit(): void {
  }

  async startGame(): Promise<void> {
    if (this.isLoadingGame()) return;

    try {
      this.isLoadingGame.set(true);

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
      this.gameState = 'playing';
      this.isLoadingGame.set(false);
      
      this.message.set('¿La siguiente carta será mayor o menor?');
    }
    catch (error) {
      console.error(error);
    } finally {
      this.isLoadingGame.set(false);
    }
  }

  guessHigher() {
    if (this.gameState !== 'playing') return;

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
    if (this.gameState !== 'playing') return;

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
    this.gameState = 'lost';
    this.message.set(endMessage + ` Puntuación final: ${this.score()}`);
    try {
      this.cardService.saveGameSession(this.score());
    } catch (error) {
      console.error('No se pudo guardar el score.', error);
    }
  }

  onCurrentImageLoaded() { this.isLoadingCurrent.set(false); }

  onNextImageLoaded() { this.isLoadingNext.set(false); }

  checkGameOver(): boolean {
    return (this.gameState === 'lost');
  }
}
