import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/user/auth-service';
import { ProfileService } from '../../../services/user/profile-service';
import { firstValueFrom, Subscription } from 'rxjs';
import { SpinnerService } from '../../../services/loading-service/spinner-service';
import { ModalService } from '../../../services/modal-service/modal-service';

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

  modalService = inject(ModalService);

  constructor(
    private authService: AuthService, 
    private profileService: ProfileService,
    private loaderService: SpinnerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Cuando cambia el perfil en cache
    this.subs = this.authService.user$.subscribe(async user => {
      if (user) {
        await this.loadProfile(user.id);
      } else {
        this.username.set('');
      }
    });
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  async loadProfile(userId: string) {
    try {
      const profile = await this.profileService.getOwnProfile(userId);
      if (profile) {
        this.username.set(profile.username);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  }

  async logout() {
    const confirmed = await firstValueFrom(
      this.modalService.confirm(
        '¿Está seguro que quiere cerrar sesión?',
        'Atención',
        'warning',
        'Cerrar Sesión',
        'Quedarse',
        {
          popup: 'my-popup-class',
          confirmButton: 'my-confirm-button',
          cancelButton: 'my-cancel-button'
        }
      )
    );

    if (confirmed) {
      this.loaderService.start()
      await this.authService.signOut();
      this.router.navigateByUrl('/');
      this.loaderService.stop();
    }
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu() {
    this.isMenuOpen = false;
  }
}
