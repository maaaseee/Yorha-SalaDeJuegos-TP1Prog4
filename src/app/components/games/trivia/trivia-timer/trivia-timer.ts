import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, signal } from '@angular/core';

@Component({
  selector: 'app-trivia-timer',
  imports: [],
  templateUrl: './trivia-timer.html',
  styleUrls: ['./trivia-timer.css'],
  standalone: true
})
export class TriviaTimer implements OnDestroy, OnInit {
  @Input() totalTime: number = 20; // 20 segundos por defecto
  
  @Output() timeUp = new EventEmitter<void>();

  remainingTime = signal(0);
  remainingPercentage = signal(100);
  isRunning = signal(false);
  expired = signal(false);
  private startTime!: number;
  private intervalRef: any;

  ngOnInit() {
    this.startTimer();
  }

  ngOnDestroy(): void {
    this.clearInterval();
  }

  remainingSeconds = () => Math.ceil(this.remainingTime());

  startTimer() {
    if (this.isRunning()) return;

    this.clearInterval();
    this.isRunning.set(true);
    this.remainingTime.set(this.totalTime);
    this.remainingPercentage.set(100);
    
    this.startTime = Date.now();

    this.intervalRef = setInterval(() => {
      const elapsed = (Date.now() - this.startTime) / 1000;
      const newTime = this.totalTime - elapsed;

      this.remainingTime.set(Math.max(0, newTime));
      this.remainingPercentage.set(Math.max(0, (newTime / this.totalTime) * 100));

      if (newTime < 0) {
        this.clearInterval();
        this.isRunning.set(false);
          this.expired.set(true);
          this.timeUp.emit();
      }
    }, 100);
  }

  stopTimer() {
    this.clearInterval();
    this.isRunning.set(false);
  }

  resetTimer() {
    this.stopTimer();
    this.expired.set(false);
    this.remainingTime.set(this.totalTime);
    this.remainingPercentage.set(100);

    this.startTimer();
  }

  prepareTimer() {
    this.stopTimer();
    this.expired.set(false);
    this.remainingTime.set(this.totalTime);
    this.remainingPercentage.set(100);
    this.isRunning.set(false);
  }

  // Indica si el temporizador ya expiró en esta ronda
  isExpired(): boolean {
    return this.expired();
  }

  private clearInterval() {
    if (this.intervalRef) {
      clearInterval(this.intervalRef);
    }
  }
}
