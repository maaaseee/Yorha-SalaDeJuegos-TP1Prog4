import { Injectable } from '@angular/core';
import { AuthService } from '../../user/auth-service';
import { SupabaseService } from '../../supabase/supabase-service';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SudokuService {
  
  constructor(
    private authService: AuthService,
    private supabaseService: SupabaseService
  ) { }

  async getSudokuPuzzles() {
    const { data, error } = await this.supabaseService.client
      .from('sudoku_levels')
      .select('*');

    if (error) throw error;

    return data[0];
  }

  async saveSudokuSession(score: number, mistakes: number, played_time: number) {
    const user = await firstValueFrom(this.authService.user$);
      
    if (!user) {
      throw new Error('Usuario no autenticado');
    }

    const { data, error } = await this.supabaseService.client
      .from('game_sessions')
      .insert({
        user_id: user.id,
        game_id: 4,
        score,
        extra_data: {
          mistakes,
          played_time
        }
      })

    if (error) throw error;
  }
}
