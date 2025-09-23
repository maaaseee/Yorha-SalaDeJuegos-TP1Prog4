import { Injectable } from '@angular/core';
import { SupabaseService } from '../supabase/supabase-service';
import { ProfileService } from './profile-service';
import { BehaviorSubject } from 'rxjs';
import { User } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();
  
  constructor(
    private supabaseClient: SupabaseService,
    private profileService: ProfileService
  ) {
    this.loadInitialUser();

    this.supabaseClient.client.auth.onAuthStateChange((event, session) => {
      const user = session?.user ?? null;
      this.userSubject.next(user);
    });
  }
  
  private async loadInitialUser() {
    const { data: { user } } = await this.supabaseClient.client.auth.getUser();
    this.userSubject.next(user ?? null);
  }

  async restoreSession() {
    await this.supabaseClient.client.auth.refreshSession();
  }

  async getCurrentUser() {
    try {
      const { data } = await this.supabaseClient.client.auth.getUser();
      return data.user ?? null;
    } catch (err) {
      console.error('Error obteniendo user', err);
      return null;
    }
  }

  async signUp(email: string, password: string) {
    const { data, error } = await this.supabaseClient.client.auth.signUp({ 
        email, 
        password
      }
    );
    if (error) throw error;

    return data.user;
  }

  async signIn(email: string, password: string) {
    const { data, error } = await this.supabaseClient.client.auth.signInWithPassword({ email, password });

    if (error) throw error;

    return data.user;
  }

  async signOut() {
    await this.supabaseClient.client.auth.signOut();
    this.profileService.clearProfile();
  }
}
