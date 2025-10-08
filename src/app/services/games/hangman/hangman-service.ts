import { Injectable } from '@angular/core';
import { SupabaseService } from '../../supabase/supabase-service';
import { AuthService } from '../../user/auth-service';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HangmanService {
  
  constructor(
    private supabase: SupabaseService,
    private authService: AuthService
  ) { }

  async getHangmanImages() {
    const { data, error } = await this.supabase.client
      .from('hangman_stages')
      .select('*')
      .order('id', { ascending: true });

    if (error) throw error;

    return data;
  }

  async getRandomWord() {
    const { data, error } = await this.supabase.client.rpc('get_random_hangman_word');

    if (error) throw error;

    return data[0];
  }

  async saveHangmanSession(time_played: number, attempts_left: number, played_word_id: string, score: number) {
    const user = await firstValueFrom(this.authService.user$);
  
    if (!user) {
      throw new Error('Usuario no autenticado');
    }

    const { data, error } = await this.supabase.client.from('game_sessions')
      .insert({
        user_id: user.id,
        game_id: 1,
        score,
        extra_data: {
          time_played,
          attempts_left,
          played_word_id
        }
      })

    if (error) throw error;

    return data;
  }
}
