import { Injectable, OnDestroy } from '@angular/core';
import { SupabaseService } from '../supabase/supabase-service';
import ChatMessage from '../../models/chat/ChatMessage';
import { AuthService } from '../user/auth-service';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChatService implements OnDestroy {
  private realtime: any = null;
  private messageLimit = 25;

  private messagesSubject = new BehaviorSubject<ChatMessage[]>([]);
  messages$ = this.messagesSubject.asObservable();

  constructor(
    private supabaseService: SupabaseService, 
    private authService: AuthService
  ) {
    this.init();
    this.setUpRealtime();
  }

  ngOnDestroy(): void {
    try {
      if (this.realtime) {
        this.supabaseService.client.removeChannel(this.realtime);
        this.realtime = null;
      }
    } catch (err) {
      console.warn('Failed to remove realtime channel', err);
    }
  }

  private async init() {
    const messages = await this.bringAllMessages();
    this.messagesSubject.next(messages);
  }

  private setUpRealtime() {
    try {
      this.realtime = this.supabaseService.client
      .channel("public:chat")
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat' },
        async (payload: any) => {
          if (payload.new) {
            const newMessage = await this.bringLastMessage(payload.new.id);
            if (newMessage) {
              this.updateChatMessages(newMessage);
            }
          }
        }
      )
      .subscribe((status: any) => {
        console.log('🔌 Realtime status:', status);
      });
    } catch (error) {
      console.log("NO SE PUDO REALIZAR LA CONEXION", error);
    }
  }

  private updateChatMessages(newMessage: ChatMessage) {
    const currentMessages = this.messagesSubject.getValue();
    if (currentMessages.length >= this.messageLimit) {
      currentMessages.shift(); // Elimina el mensaje más antiguo
    }
    currentMessages.push(newMessage); // Agrega el nuevo mensaje
    this.messagesSubject.next(currentMessages); // Actualiza el BehaviorSubject
  }

  private mapToChatMessage(data: any): ChatMessage {
    return {
      id: data.id,
      msg_content: data.msg_content,
      created_at: new Date(data.created_at),
      user: {
        id: data.user.id,
        username: data.user.username
      }
    };
  }

  async bringAllMessages(): Promise<ChatMessage[]> {
    const { data, error } = await this.supabaseService.client
      .from('chat')
      .select(`
        id,
        msg_content,
        created_at,
        user:profiles (
          id,
          username
        )
      `)
      .order('created_at', { ascending: false }) 
      .limit(this.messageLimit); // solo 25

    if (error) {
      console.error('Error fetching messages:', error);
      return [];
    }

    return data.reverse().map(item => this.mapToChatMessage(item));
  }


  async bringLastMessage(msgId: number): Promise<ChatMessage | null> {
    const { data, error } = await this.supabaseService.client.from('chat')
    .select(`
      id,
      msg_content,
      created_at,
      user:profiles (
        id,
        username
      )
    `)
    .eq('id', msgId)
    .single();

    if (error) {
      console.error('Error fetching message:', error);
      return null;
    }

    return this.mapToChatMessage(data);
  }

  async createMessage(message: string): Promise<void> {
    const user = await this.authService.getCurrentUser();
    if (!user) {
      throw new Error('No hay usuario autenticado');
    }

    await this.supabaseService.client.from('chat').insert({
      msg_content: message,
      user_id: user.id
    })
  }
}
