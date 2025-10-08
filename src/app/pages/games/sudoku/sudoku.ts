import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { TimerPipe } from '../../../pipes/games/timer-pipe';
import { SudokuService } from '../../../services/games/sudoku/sudoku-service';
import { SudokuPuzzle } from '../../../models/games/sudoku/SudokuPuzzle';
import { SudokuCell } from '../../../models/games/sudoku/SudokuCell';
import { GameState } from '../../../models/games/GameState';


@Component({
  selector: 'app-sudoku',
  imports: [CommonModule, TimerPipe],
  templateUrl: './sudoku.html',
  styleUrls: ['./sudoku.css'],
  standalone: true
})
export class Sudoku implements OnInit {
  gameState: GameState = 'ready';
  board = signal<SudokuCell[][]>([]);
  solvedBoard = signal<number[][]>([]);
  elapsedTime = signal<number>(0);
  mistakes = signal<number>(0);
  selectedCell: SudokuCell | null = null;
  selectedNumber: number | null = null;
  showShake = false;
  private timer: any;
  finalScore = signal<number>(0);
  isLoading = signal(false);
  userSurrendered = signal(false);

  constructor(private sudokuService: SudokuService) {}

  ngOnInit() {}

  async startGame() {
    if (this.isLoading()) return;
    this.isLoading.set(true);

    try {
      this.elapsedTime.set(0);
      this.mistakes.set(0);
      this.selectedCell = null;
      this.selectedNumber = null;
      this.userSurrendered.set(false);
      await this.initializeBoard();

      this.initializeBoard();
      
      const levels: SudokuPuzzle = await this.sudokuService.getSudokuPuzzles();
      this.transformToCellBoard(levels.initial_board);
      this.solvedBoard.set(levels.solution_board);

      this.startTimer();
      this.gameState = 'playing';
    } catch (error) {
      console.error('Error al iniciar el juego:', error);
    } finally {
      this.isLoading.set(false);
    }
  }

  restart() {
    clearInterval(this.timer);
    this.board.set([]);
    this.solvedBoard.set([]);
    this.userSurrendered.set(false);
    this.gameState = 'ready';
  }

  private async initializeBoard() {
    const newBoard: SudokuCell[][] = Array.from({ length: 9 }, (_, i) =>
      Array.from({ length: 9 }, (_, j) => ({
        row: i,
        col: j,
        value: null,
        fixed: false,
        error: false,
        notes: [],
        affected: false
      }))
    );

    this.board.set(newBoard);
  }

  private transformToCellBoard(numbers: number[][]) {
    const currentBoard = this.board();
    numbers.forEach((row, i) => {
      row.forEach((num, j) => {
        if (num !== 0) {
          currentBoard[i][j].value = num;
          currentBoard[i][j].fixed = true;
        }
      });
    });
    this.board.set(currentBoard);
  }

  private startTimer() {
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.elapsedTime.update(t => t + 1);
    }, 1000);
  }

  selectCell(cell: SudokuCell) {
    if (cell.fixed) return;
    this.selectedCell = cell;
    this.updateAffectedAreas(cell);
  }

  private updateAffectedAreas(cell: SudokuCell) {
    const currentBoard = this.board();
    
    // Limpiar áreas afectadas anteriores
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        currentBoard[i][j].affected = false;
      }
    }

    // Marcar fila
    for (let col = 0; col < 9; col++) {
      currentBoard[cell.row][col].affected = true;
    }

    // Marcar columna
    for (let row = 0; row < 9; row++) {
      currentBoard[row][cell.col].affected = true;
    }

    // Marcar cuadrante 3x3
    const boxRow = Math.floor(cell.row / 3) * 3;
    const boxCol = Math.floor(cell.col / 3) * 3;
    for (let i = boxRow; i < boxRow + 3; i++) {
      for (let j = boxCol; j < boxCol + 3; j++) {
        currentBoard[i][j].affected = true;
      }
    }

    // La celda seleccionada no debe mostrar el efecto de área afectada
    currentBoard[cell.row][cell.col].affected = false;
    
    this.board.set(currentBoard);
  }

  setNumber(num: number) {
    if (!this.selectedCell || this.selectedCell.fixed) return;

    const row = this.selectedCell.row;
    const col = this.selectedCell.col;
    const isValid = this.isValidMove(row, col, num);
    const currentBoard = this.board();
    
    if (!isValid) {
      this.mistakes.update(m => m + 1);
      currentBoard[row][col].error = true;
      this.showShake = true;
      setTimeout(() => {
        this.showShake = false;
      }, 1000);
    } else {
      // Si el número es válido, limpiamos el error si existía
      currentBoard[row][col].error = false;
    }

    currentBoard[row][col].value = num;
    this.selectedNumber = num;
    this.board.set(currentBoard);

    this.isBoardComplete();
  }

  private isValidMove(row: number, col: number, num: number): boolean {
    // Revisar fila
    for (let i = 0; i < 9; i++) {
      if (i !== col && this.board()[row][i].value === num) return false;
    }

    // Revisar columna
    for (let i = 0; i < 9; i++) {
      if (i !== row && this.board()[i][col].value === num) return false;
    }

    // Revisar cuadrante 3x3
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let i = boxRow; i < boxRow + 3; i++) {
      for (let j = boxCol; j < boxCol + 3; j++) {
        if ((i !== row || j !== col) && this.board()[i][j].value === num) return false;
      }
    }

    return true;
  }

  private isBoardComplete() {
    const checkBoard = this.board().every(row =>
      row.every(cell => cell.value !== null && !cell.error)
    );
    if (checkBoard) {
      clearInterval(this.timer);
      console.log(this.board());
      
      const finalScore = this.calculateScore();
      this.finalScore.set(finalScore);
      this.gameState = 'won';
      try {
        // Guardamos el tiempo transcurrido, no el ID del timer
        this.sudokuService.saveSudokuSession(finalScore, this.mistakes(), this.elapsedTime());
      } catch (error) {
        console.error('No se pudo guardar la sesion', error);
      }
    }
  }

  eraseNumber() {
    if (!this.selectedCell || this.selectedCell.fixed) return;
    const currentBoard = this.board();
    const cell = currentBoard[this.selectedCell.row][this.selectedCell.col];
    cell.value = null;
    
    if (cell.value === null) {
      cell.error = false;
    }
    this.board.set(currentBoard);
  }

  surrender() {
    this.transformToCellBoard(this.solvedBoard());
    try {
      clearInterval(this.timer);
      this.userSurrendered.set(true);
      const finalScore = this.calculateScore();
      this.finalScore.set(finalScore);
      // Guardamos el tiempo transcurrido, no el ID del timer
      this.sudokuService.saveSudokuSession(this.finalScore(), this.mistakes(), this.elapsedTime());
    } catch (error) {
      console.error('No se pudo guardar la sesion', error);
    }
    this.gameState = 'lost';
  }

  calculateScore(): number {
    const BASE_SCORE = 50000;
    const time = this.elapsedTime(); // segundos o milisegundos
    const mistakes = this.mistakes();

    // 🔹 Factor de errores: 5% menos por cada error
    const mistakeFactor = Math.max(0, 1 - mistakes * 0.05);

    // 🔹 Factor de tiempo: decae lentamente con una curva exponencial
    // Ejemplo: si tarda 60 seg → factor ≈ 0.55 | 120 seg → 0.30
    const timeFactor = Math.exp(-time / 1000); // cuanto mayor sea el divisor, más lenta la penalización

    console.log(this.userSurrendered());
    
    // 🔹 Penalización por rendirse
    const surrenderFactor = this.userSurrendered() ? 0.1 : 1;

    console.log(surrenderFactor);

    // 🔹 Cálculo final
    const score = BASE_SCORE * mistakeFactor * timeFactor * surrenderFactor;

    return Math.floor(score);
  }
}
