import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Hangman } from './hangman/hangman';
import { authGuard } from '../../guards/auth/auth-guard';
import { GuessTheCard } from './guess-the-card/guess-the-card';
import { Trivia } from './trivia/trivia';

const routes: Routes = [
  {
    path: 'hangman', 
    component: Hangman,
  },
  {
    path: 'guess-the-card',
    component: GuessTheCard,
  },
  {
    path: 'trivia',
    component: Trivia,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GamesRoutingModule { }
