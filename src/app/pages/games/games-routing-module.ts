import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Hangman } from './hangman/hangman';
import { authGuard } from '../../guards/auth/auth-guard-guard';

const routes: Routes = [
  {
    path: 'hangman', 
    component: Hangman,
    canActivate: [authGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GamesRoutingModule { }
