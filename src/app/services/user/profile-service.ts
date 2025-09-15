import { Injectable } from '@angular/core';
import { SupabaseService } from '../supabase/supabase-service';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private profileSubject = new BehaviorSubject<any | null>(null);
  profile$: Observable<any | null> = this.profileSubject.asObservable();
  
  constructor(private supabaseClient: SupabaseService) {}

  async signUpProfile(id: string, first_name: string, last_name: string, username: string, birth_date: Date) {
    const { data, error } = await this.supabaseClient.client.from('profiles').insert({
      id, 
      first_name, 
      last_name, 
      username, 
      birth_date
    })
    if (error) throw error;

    this.profileSubject.next(data && data[0] ? data[0] : null);
    return data;
  }

  async getOwnProfile(userId: string) {
    const cached = this.profileSubject.value;
    if (cached && cached.id === userId) {
      return cached;
    }

    const { data, error } = await this.supabaseClient.client
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;
    
    this.profileSubject.next(data);
    return data;
  }

  clearProfile() {
    this.profileSubject.next(null);
  }

  updateProfile(id: string, data: any) {
    return this.supabaseClient.client.from('profiles').update(data).eq('id', id);
  }
}
