import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { TriviaQuestion } from '../../../models/games/trivia/TriviaQuestion';
import { TriviaAnswer } from '../../../models/games/trivia/TriviaAnswer';
import { TriviaService } from '../../../services/games/trivia/trivia-service';
import { TriviaTimer } from '../../../components/games/trivia/trivia-timer/trivia-timer';
import { GameState } from '../../../models/games/GameState';
import { TriviaCategory } from '../../../models/games/trivia/TriviaCategory';
import { TimerPipe } from '../../../pipes/games/timer-pipe';

@Component({
  selector: 'app-trivia',
  imports: [CommonModule, TriviaTimer, TimerPipe],
  templateUrl: './trivia.html',
  styleUrls: ['./trivia.css'],
  standalone: true
})
export class Trivia implements OnInit {
  gameState: GameState;
  @ViewChild('quizTimer') quizTimer!: TriviaTimer;
  defaultImageUrl: string = '/imgs/default_cat.png';
  timePerRound: number = 20;
  roundsPlayedPerCategory: number = 5;

  question = signal<TriviaQuestion | null>(null);

  selectedAnswer = signal<string | null>(null);
  feedbackMessage = signal<string | null>(null);

  showTip = signal<boolean>(false);
  tipText = signal<string | null>(null);
  showInterstitial = signal<boolean>(false);
  previousExplanation = signal<string | null>(null);

  lives = signal<number>(3);
  jokers = signal<number>(1);
  score = signal<number>(0);
  timeAcumulated = signal<number>(0);

  correctStreak = signal<number>(0);
  questionsAnswered = signal<number>(0);
  roundAnswered = signal<boolean>(false);
  jokerUsed = signal<boolean>(false);

  categories = signal<TriviaCategory[]>([]);
  selectedCategoryId = signal<number | null>(null);
  showCategoryPrompt = signal<boolean>(false);
  changingCategoryMode = signal<boolean>(false);

  constructor(
    private triviaService: TriviaService
  ) {
    this.gameState = 'ready';
  }

  async ngOnInit() {
    this.categories.set(await this.triviaService.getTriviaCategories());
  }

  async startGame(categoryId?: number | null) {
    if (!this.changingCategoryMode()) {
      this.score.set(0);
      this.lives.set(3);
      this.jokers.set(1);
      this.correctStreak.set(0);
      this.timeAcumulated.set(0);
      this.questionsAnswered.set(0);
    }

    this.selectedAnswer.set(null);
    this.feedbackMessage.set(null);

    if (categoryId !== undefined) this.selectedCategoryId.set(categoryId);
    this.gameState = 'playing';

    await this.loadQuestion();
  }

  async loadQuestion() {
    const cat = this.selectedCategoryId() ?? null;
    this.selectedAnswer.set(null);
    this.feedbackMessage.set(null);
    this.question.set(await this.triviaService.getRandomQuestionByCategory(cat));

    setTimeout(() => {
      try {
        this.quizTimer?.resetTimer();
      } catch (e) {
      }
    }, 50);
  }

  getRemainingSeconds(): number {
    if (!this.quizTimer) return 0;
    try {
      return this.quizTimer.remainingSeconds();
    } catch {
      return 0;
    }
  }

  useJoker() {
    if (this.jokers() <= 0) return;
    const q = this.question();
    this.jokers.update(n => n - 1);
    
    const tip = q?.tip ?? 'No tengo una pista para esta pregunta.';
    this.tipText.set(tip);
    this.showTip.set(true);
    this.jokerUsed.set(true);
  }

  async checkAnswer(option: TriviaAnswer) {
    if (this.selectedAnswer() || this.roundAnswered() || this.quizTimer?.isExpired()) return; 

    this.roundAnswered.set(true);

    this.selectedAnswer.set(option.answer_text);
    this.quizTimer.stopTimer();

    if (option.is_correct) {
      this.feedbackMessage.set('¡Correcto! 🎉');
      this.score.update(s => s + this.calculateScorePerRound());
      this.correctStreak.update(c => c + 1);
    } else {
      this.feedbackMessage.set('Incorrecto. 😞');
      this.lives.update(l => l - 1);
    }

    this.timeAcumulated.update(t => t + (this.timePerRound - this.getRemainingSeconds()));
    await this.handlePostQuestionFlow();
    this.roundAnswered.set(false);
  }

  calculateScorePerRound(): number {
    const modifier = this.jokerUsed() ? 50 : 100;
    const seconds = this.getRemainingSeconds();

    const scoreSum = Math.ceil(seconds * modifier);
    
    return scoreSum < 0 ? 100 : scoreSum;
  }

  async handleTimeUp() {
    this.feedbackMessage.set('Tiempo agotado 🕛');
    this.lives.update(l => l - 1);

    if (this.roundAnswered()) return;

    this.roundAnswered.set(true);
    await this.handlePostQuestionFlow();
    this.roundAnswered.set(false);
  }

  private async handlePostQuestionFlow() {
    const q = this.question();

    this.previousExplanation.set(q?.explanation ?? null);

    setTimeout(() => {
      this.showInterstitial.set(true);
      this.showTip.set(false);
      this.jokerUsed.set(false);
    }, 1000);
  }

  async proceedFromInterstitial() {
    this.showInterstitial.set(false);
    // Incrementar el contador después de que el usuario vea la explicación
    this.questionsAnswered.update(q => q + 1);

    if (this.lives() <= 0) {
      this.gameOver();
      return;
    }

    if (this.correctStreak() > 0 && this.correctStreak() % this.roundsPlayedPerCategory === 0) {
      this.jokers.update(j => Math.min(3, j + 1));
    }

    if (this.questionsAnswered() > 0 && this.questionsAnswered() % this.roundsPlayedPerCategory === 0) {
      this.showCategoryPrompt.set(true);
      return;
    }

    this.triviaService.resetGame();
    this.quizTimer?.prepareTimer();
    setTimeout(() => this.loadQuestion(), 500);
  }

  async continueSameCategory() {
    this.showCategoryPrompt.set(false);

    if (this.lives() <= 0) {
      this.gameOver();
      return; 
    }

    await this.loadQuestion();
  }

  async showCategoryInterstitial() {
    this.showCategoryPrompt.set(false);
    this.changingCategoryMode.set(true);
  }

  async changeCategoryTo(categoryId: number) {
    this.selectedCategoryId.set(categoryId);
    this.changingCategoryMode.set(false);
  }

  async gameOver() {
    this.gameState = 'lost';
    await this.saveSession();
    return;
  }

  async saveSession() {
    try {
      await this.triviaService.saveTriviaSession(
        this.score(),
        this.questionsAnswered(),
        this.correctStreak(),
        this.timeAcumulated()
      );
    } catch (error) {
      console.error('No se pudo guardar la sesion.', error);
    }
  }
}


