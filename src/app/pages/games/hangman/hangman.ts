import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { interval, Subscription } from 'rxjs';
import { HangmanService } from '../../../services/games/hangman/hangman-service';
import { HangmanWord } from '../../../models/games/hangman/HangmanWord';

type GameState = 'ready' | 'playing' | 'won' | 'lost';

@Component({
  selector: 'app-hangman',
  imports: [CommonModule],
  templateUrl: './hangman.html',
  styleUrl: './hangman.css'
})
export class Hangman implements OnInit, OnDestroy {
  lettersRows = [
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L','Ñ'],
    ['Z','X','C','V','B','N','M']
  ];

  gameState: GameState = 'ready';
  images = signal<{id: number, stage_img: string}[]>([]);
  isLoading = signal(false);
  
  currentWord = signal<HangmanWord | null>(null);
  displayedWord: string[] = [];
  pressedLetters: string[] = [];
  
  leftAttempts = signal(6);
  elapsedSeconds = signal(0);
  private timerSub?: Subscription;

  finalScore: number = 0;

  constructor(
    private hangmanService: HangmanService
  ) { }

  ngOnInit(): void {
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  async startGame() {
    if (this.isLoading()) return;
    
    try {
      this.isLoading.set(true);
      this.stopTimer();
      this.leftAttempts.set(6);
      
      const wordData = await this.hangmanService.getRandomWord();

      // Siempre intentamos cargar las imágenes
      const images = await this.hangmanService.getHangmanImages();

      if (images) {
        // Ordenar las imágenes por id antes de guardarlas
        const sortedImages = [...images].sort((a, b) => a.id - b.id);
        this.images.set(sortedImages);
      }
      
      if (wordData && wordData.secret_word) {
        this.currentWord.set(wordData);
        this.displayedWord = wordData.secret_word.split('').map((_: string) => '');
        this.pressedLetters = [];
        this.leftAttempts.set(6);
        this.elapsedSeconds.set(0);
        this.finalScore = 0;
        this.gameState = 'playing';
        this.startTimer();
      } else {
        console.error('No se pudo obtener una palabra del servicio.');
      }
    } catch (error) {
      console.error('Error al iniciar el juego:', error);
    } finally {
      this.isLoading.set(false);
    }
  }

  async onLetterClick(letter: string) {
    if (this.gameState !== 'playing') return;

    if (this.pressedLetters.includes(letter.toUpperCase())) return;

    this.pressedLetters.push(letter.toUpperCase());
    this.checkLetterOnHiddenWord(letter);
    console.log(this.images);

    if (this.currentWord() && this.displayedWord.join('') === this.currentWord()?.secret_word) {
      this.gameState = 'won';
      this.stopTimer();
      await this.saveSession();
    } else if (this.leftAttempts() <= 0) {
      this.gameState = 'lost';
      this.stopTimer();
    }
  }

  async saveSession() {
    try {
      const realWrongAttempts = 6 - this.leftAttempts();
      const wordLength = this.currentWord()?.secret_word.length || 0;
      this.finalScore = (wordLength * 1000) - (realWrongAttempts * 500) - (this.elapsedSeconds() * 5);
      
      await this.hangmanService.saveHangmanSession(
        this.elapsedSeconds(), 
        this.leftAttempts(),
        this.currentWord()?.id.toString() || '',
        this.finalScore
      );
    } catch (error) {
      console.error(error);
    }
  }

  checkLetterOnHiddenWord(chosenLetter: string) {
    const foundLetterIndexes = [];
    const word = this.currentWord()?.secret_word || '';
    for (let i = 0; i < word.length; i++) {
      if (chosenLetter.toUpperCase() === word[i]) {
        foundLetterIndexes.push(i);
      }
    }

    if (foundLetterIndexes.length > 0) {
      foundLetterIndexes.forEach(i => {
        this.displayedWord[i] = chosenLetter.toUpperCase();
      }) 
    } else {
      this.leftAttempts.update(n => n - 1);
    }
  }

  private startTimer() {
    this.stopTimer();
    this.timerSub = interval(1000).subscribe(() => {
      this.elapsedSeconds.update(s => s + 1);
    });
  }

  private stopTimer() {
    this.timerSub?.unsubscribe();
    this.timerSub = undefined;
  }

  formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  currentStageImage() {
    const wrongAttempts = 6 - this.leftAttempts();
    const images = this.images();
    
    // Asegurarse de que las imágenes estén ordenadas por id
    const sortedImages = [...images].sort((a, b) => a.id - b.id);
    
    // El índice corresponde a los intentos fallidos (0-6)
    return sortedImages[wrongAttempts];
  }
}
