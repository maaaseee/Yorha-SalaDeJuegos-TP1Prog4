import { Injectable } from '@angular/core';
import { Card } from '../../../models/games/guess_the_card/Card';
import { SupabaseService } from '../../supabase/supabase-service';
import { AuthService } from '../../user/auth-service';

@Injectable({
  providedIn: 'root'
})
export class GuessTheCardService {
  private referenceDeck: Card[] = [];
  private activeDeck: Card[] = [];
  private currentCard: Card | null = null;

  constructor(
    private supabase: SupabaseService,
    private authService: AuthService
  ) {}

  private async loadCards(): Promise<Card[]> {
    console.log('Cargando cartas desde la base de datos...');
    const { data, error } = await this.supabase.client
      .from('playing_cards')
      .select('*')
      .order('suit', { ascending: true })
      .order('value', { ascending: true });

    if (error) {
      console.error('Error al cargar cartas:', error);
      throw error;
    }
    
    if (!data) {
      console.warn('No se encontraron cartas en la base de datos');
      return [];
    }
        
    const mappedCards = data.map(card => ({
      id: card.id,
      suit: card.suit,
      value: card.value,
      name: card.name,
      imageUrl: card.image_url
    }));

    return mappedCards;
  }

  // Inicializar el mazo
  async resetDeck(): Promise<void> {
    try {
      const cards = await this.loadCards();
      this.referenceDeck = [...cards];
      this.refreshActiveDeck();
      console.log(this.referenceDeck);
      console.log(this.activeDeck);
      this.currentCard = null;
    } catch (error) {
      console.error('Error loading cards:', error);
      throw error;
    }
  }

  private refreshActiveDeck(): void {
    this.activeDeck = [...this.referenceDeck];
    this.shuffleDeck();
  }

  // Mezclar el mazo usando el algoritmo Fisher-Yates
  private shuffleDeck(): void {
    for (let i = this.activeDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.activeDeck[i], this.activeDeck[j]] = [this.activeDeck[j], this.activeDeck[i]];
    }
  }

  drawCard(): Card | null {    
    if (this.activeDeck.length === 0) {
      console.log('Mazo vacío, refrescando...');
      this.refreshActiveDeck();
    }

    // Si es la primera carta, simplemente devuelve una aleatoria
    if (!this.currentCard) {
      const index = Math.floor(Math.random() * this.activeDeck.length);
      this.currentCard = this.activeDeck[index];
      this.activeDeck.splice(index, 1);
      return this.currentCard;
    }

    // Buscar una carta con valor diferente a la actual
    const currentValue = this.currentCard.value;
    const differentValueCards = this.activeDeck.filter(card => card.value !== currentValue);

    // Si no hay cartas con valor diferente, refrescar el mazo y buscar de nuevo
    if (differentValueCards.length === 0) {
      this.refreshActiveDeck();
      return this.drawCard();
    }

    // Seleccionar una carta aleatoria con valor diferente
    const index = Math.floor(Math.random() * differentValueCards.length);
    const selectedCard = differentValueCards[index];
    this.currentCard = selectedCard;
    
    // Remover la carta seleccionada del mazo activo
    const cardIndex = this.activeDeck.findIndex(card => 
      card.suit === selectedCard.suit && card.value === selectedCard.value
    );
    this.activeDeck.splice(cardIndex, 1);

    return selectedCard;
  }

  // Guardar la puntuación del juego
  async saveGameSession(total_guesses: number): Promise<void> {
    const user = await this.authService.getCurrentUser();
    
    if (!user) {
      throw new Error('Usuario no autenticado');
    }

    const { error } = await this.supabase.client.from('guess_the_card_sessions')
      .insert({
        user_id: user.id,
        total_guesses
      });

    if (error) throw error;
  }
}
