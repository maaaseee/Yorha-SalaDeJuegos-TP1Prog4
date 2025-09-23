import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Hangman } from './hangman/hangman';
import { authGuard } from '../../guards/auth/auth-guard-guard';
import { GuessTheCard } from './guess-the-card/guess-the-card';

const routes: Routes = [
  {
    path: 'hangman', 
    component: Hangman,
    canActivate: [authGuard]
  },
  {
    path: 'guess-the-card',
    component: GuessTheCard,
    canActivate: [authGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GamesRoutingModule { }
