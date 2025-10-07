import { Component, input } from '@angular/core';
import { GamesRoutingModule } from "../../pages/games/games-routing-module";
import { NotAvailable } from '../../directives/shared/not-available/not-available';

export type GameInfo = {
  title: string;
  description: string;
  linkTree: string;
};

@Component({
  selector: 'game-card',
  imports: [GamesRoutingModule, NotAvailable],
  templateUrl: './game-card.html',
  styleUrl: './game-card.css',
  hostDirectives: [NotAvailable],
  standalone: true
})

export class GameCard {
  game = input.required<GameInfo>();
}
