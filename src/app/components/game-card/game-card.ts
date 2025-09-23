import { Component, input } from '@angular/core';
import { GamesRoutingModule } from "../../pages/games/games-routing-module";

export type GameInfo = {
  title: string;
  description: string;
  linkTree: string;
  // imageUrl: string;
};

@Component({
  selector: 'game-card',
  imports: [GamesRoutingModule],
  templateUrl: './game-card.html',
  styleUrl: './game-card.css',
  standalone: true
})

export class GameCard {
  game = input.required<GameInfo>();
}
