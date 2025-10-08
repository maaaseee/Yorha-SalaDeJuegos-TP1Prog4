import { Injectable } from '@angular/core';
import { SupabaseService } from '../supabase/supabase-service';
import { GameBase } from '../../models/games/GameBase';

@Injectable({
  providedIn: 'root'
})
export class RankingService {

  constructor(private supabaseService: SupabaseService) {}
  
  async getGamesRankings(): Promise<GameBase[] | null> {
    const { data, error } = await this.supabaseService.client
      .from('game_sessions')
      .select(`
        *,
        users: user_id (username)
      `);

    if (error) {
      console.error('Error al obtener rankings:', error);
      return [];
    }

    return data as GameBase[];
  }
}
