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

  async saveHangmanSession(time_played_seconds: number, attempts_left: number, word_played_id: string, score: number) {
    const user = await firstValueFrom(this.authService.user$);
  
    if (!user) {
      throw new Error('Usuario no autenticado');
    }

    const { data, error } = await this.supabase.client.from('hangman_sessions')
      .insert({
        user_id: user.id,
        time_played_seconds,
        attempts_left,
        word_played_id,
        score
      })

    if (error) throw error;

    return data;
  }
}
