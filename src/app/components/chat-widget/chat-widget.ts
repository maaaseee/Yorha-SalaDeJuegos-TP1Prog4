import { Component, effect, ElementRef, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import ChatMessage from '../../models/chat/ChatMessage';
import { ChatService } from '../../services/chat/chat-service';
import { FormsModule } from '@angular/forms';
import { filter, Subscription } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { AuthService } from '../../services/user/auth-service';

@Component({
  selector: 'app-chat-widget',
  imports: [FormsModule, DatePipe, CommonModule],
  templateUrl: './chat-widget.html',
  styleUrl: './chat-widget.css'
})
export class ChatWidget implements OnInit, OnDestroy {
  messages = signal<any[]>([]);
  private subs = new Subscription();
  isUserAuthenticated = signal(false); // Using a signal
  currentUserId = signal<string | null>(null); // Using a signal
  isChatVisible = signal(false); // Using a signal
  newMessage = '';
  
  @ViewChild('messagesEnd') private messagesEnd!: ElementRef;

  constructor(
    private chatService: ChatService,
    private authService: AuthService,
    private router: Router
  ) {
    effect(() => {
      this.messages();
      this.scrollToBottom();
    });
  }

  ngOnInit(): void {
    this.subs.add(
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe((event: NavigationEnd) => {
        const visibleRoutes = ['/', '/about-me'];
        const isVisible = visibleRoutes.includes(event.urlAfterRedirects);
      })
    );

    // Subscribe to auth state changes
    this.subs.add(
      this.authService.user$.subscribe((user) => {      
        if (user) {
          this.isUserAuthenticated.set(true);
          this.currentUserId.set(user.id);
        } else {
          this.isUserAuthenticated.set(false);
          this.currentUserId.set(null);
        }
      })
    );

    // Always subscribe to messages, regardless of auth state
    this.subscribeToMessages();

  }

  private subscribeToMessages(): void {
    // Clear any existing subscription first
    this.subs.add(
      this.chatService.messages$.subscribe(msgs => {
        this.messages.set(msgs);
      })
    );
  }

  ngOnDestroy(): void {
    this.subs?.unsubscribe();
  }

  toggleChat() {
    this.isChatVisible.update(visible => !visible);
    if (this.isChatVisible()) {
      // Scroll to bottom when opening chat
      setTimeout(() => this.scrollToBottom(), 100);
    }
  }

  private scrollToBottom(): void {
    try {
      if (this.isChatVisible() && this.messagesEnd?.nativeElement) {
        this.messagesEnd.nativeElement.scrollIntoView();
      }
    } catch (err) {
      console.error("Error with scroll:", err);
    }
  }

  sendMessage() {
    try {
      this.chatService.createMessage(this.newMessage);
      this.newMessage = '';
      this.scrollToBottom();
    } catch (error) {
      console.error(error);
      this.newMessage = '';
    }
  }
}
