import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { exitConfirmGuard } from '../../guards/games/exit-confirm-guard';

const routes: Routes = [
  {
    path: 'hangman', 
    loadComponent: () => import('./hangman/hangman').then(m => m.Hangman),
    canDeactivate: [exitConfirmGuard]
  },
  {
    path: 'guess-the-card',
    loadComponent: () => import('./guess-the-card/guess-the-card').then(m => m.GuessTheCard),
    canDeactivate: [exitConfirmGuard]
  },
  {
    path: 'trivia',
    loadComponent: () => import('./trivia/trivia').then(m => m.Trivia),
    canDeactivate: [exitConfirmGuard]
  },
  {
    path: 'sudoku',
    loadComponent: () => import('./sudoku/sudoku').then(m => m.Sudoku),
    canDeactivate: [exitConfirmGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GamesRoutingModule { }
