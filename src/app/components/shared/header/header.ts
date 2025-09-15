import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/user/auth-service';
import { ProfileService } from '../../../services/user/profile-service';
import { Subscription } from 'rxjs';
import { SpinnerService } from '../../../services/loading-service/spinner-service';

@Component({
  selector: 'yorha-header',
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header implements OnInit, OnDestroy {
  isMenuOpen = false;
  username = signal('');
  private subs = new Subscription();

  constructor(
    private authService: AuthService, 
    private profileService: ProfileService,
    private loaderService: SpinnerService
  ) {}

  ngOnInit(): void {
    this.subs.add(
      this.authService.user$.subscribe(user => {
        if (user) {
          this.loadProfile(user.id);
        } else {
          this.profileService.clearProfile();
          this.username.set('');
        }
      })
    );

    // Cuando cambia el perfil en cache
    this.subs.add(
      this.profileService.profile$.subscribe(profile => {
        if (profile) {
          this.username.set(profile.username);
        }
      })
    );
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  async loadProfile(userId: string) {
    try {
      await this.profileService.getOwnProfile(userId);
    } catch {
      this.username.set('');
    }
  }

  async logout() {
    this.loaderService.start()
    await this.authService.signOut();
    this.loaderService.stop();
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu() {
    this.isMenuOpen = false;
  }
}
