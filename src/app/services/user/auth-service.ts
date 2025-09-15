import { Injectable } from '@angular/core';
import { SupabaseService } from '../supabase/supabase-service';
import { BehaviorSubject, Observable } from 'rxjs';
import { Session, User } from '@supabase/supabase-js';
import { ProfileService } from './profile-service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private sessionSubject = new BehaviorSubject<Session | null>(null);
  private userSubject = new BehaviorSubject<User | null>(null);
  session$: Observable<Session | null> = this.sessionSubject.asObservable();
  user$ = this.userSubject.asObservable();
  
  constructor(
    private supabaseClient: SupabaseService,
    private profileService: ProfileService
  ) {
    this.supabaseClient.client.auth.getSession().then(({ data }) => {
      this.sessionSubject.next(data.session);
      this.userSubject.next(data.session?.user ?? null);
    });

    // suscribirse a cambios de sesión
    this.supabaseClient.client.auth.onAuthStateChange((_event, session) => {
      this.sessionSubject.next(session);
      this.userSubject.next(session?.user ?? null);
    });
  }

  get currentSession(): Session | null {
    return this.sessionSubject.value;
  }

  get currentUser(): User | null {
    return this.sessionSubject.value?.user ?? null;
  }

  async signUp(email: string, password: string) {
    const { data, error } = await this.supabaseClient.client.auth.signUp({ 
        email, 
        password
      }
    );
    if (error) throw error;
    
    this.sessionSubject.next(data.session);
    this.userSubject.next(data.user);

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
