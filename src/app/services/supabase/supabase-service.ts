import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../enviroments/enviroment';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseAnonKey, {
      realtime: {
        params: {
          eventsPerSecond: 10,     // Limita a 2 eventos por segundo para mejorrendimiento
        },
      }
    });
  }

  get client(): SupabaseClient {
    return this.supabase;
  }
}
