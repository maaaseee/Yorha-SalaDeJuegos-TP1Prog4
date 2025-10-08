import { Injectable } from '@angular/core';
import { SupabaseService } from '../../supabase/supabase-service';
import { AuthService } from '../../user/auth-service';
import { TriviaQuestion } from '../../../models/games/trivia/TriviaQuestion';
import { TriviaCategory } from '../../../models/games/trivia/TriviaCategory';

@Injectable({
  providedIn: 'root'
})
export class TriviaService {
  private askedQuestions: string[] = [];

  constructor(
    private supabase: SupabaseService,
    private authService: AuthService
  ) { }

  async getRandomQuestionByCategory(categoryId: number | null): Promise<TriviaQuestion | null>  {
    const { data, error } = await this.supabase.client.rpc('get_random_question_with_answers', {
      cat_id: categoryId ?? null
    });

    if (error) {
      console.error('Error obteniendo pregunta:', error);
      return null;
    }

    const question = data?.[0];
    if (!question) return null;

    // Evita repetidos
    if (this.askedQuestions.includes(question.id)) {
      // Evita recursión infinita si hay pocas preguntas
      if (this.askedQuestions.length > 50) return null; 
      return this.getRandomQuestionByCategory(categoryId);
    }

    this.askedQuestions.push(question.id);
    return question;
  }

  resetGame(): void {
    this.askedQuestions = [];
  }

  async getTriviaCategories() {
    const { data, error } = await this.supabase.client.from('trivia_categories').select('*').order('id', { ascending: true });
    
    if (error) {
      console.error('Error al obtener categorias:', error);
      return [];
    }
    
    return data as TriviaCategory[];
  }

  async saveTriviaSession(
    score: number, 
    questions_answered: number, 
    correct_streak: number, 
    time_accumulated: number
  ) {
    const user = await this.authService.getCurrentUser();
    if (!user) {
      throw new Error('Usuario no autenticado');
    }

    const { data, error } = await this.supabase.client.from('game_sessions')
      .insert({
        user_id: user.id,
        game_id: 3,
        score,
        extra_data: {
          correct_streak,
          questions_answered,
          time_accumulated
        }
      });

    if (error) throw error;
  }
}
