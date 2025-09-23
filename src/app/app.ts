import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './components/shared/header/header';
import { Footer } from './components/shared/footer/footer';
import { Spinner } from "./components/shared/spinner/spinner";
import { ChatWidget } from './components/chat-widget/chat-widget';
import { AuthService } from './services/user/auth-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, Spinner, ChatWidget],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  constructor(private authService : AuthService) { }

  async ngOnInit() {
    await this.authService.restoreSession(); //Synchronize sessionStorage on app init with Supabase session
  }
}
