import { Component, OnInit, signal } from '@angular/core';
import { RegisterForm } from "../../components/register-form/register-form";
import { UserSignUp } from '../../models/user/UserSignUp';
import { AuthService } from '../../services/user/auth-service';
import { ProfileService } from '../../services/user/profile-service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SupabaseService } from '../../services/supabase/supabase-service';
import { SpinnerService } from '../../services/loading-service/spinner-service';

@Component({
  selector: 'app-register',
  imports: [RegisterForm, CommonModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register implements OnInit {
  errorMessage = signal('');  

  constructor(
    private authService: AuthService, 
    private profileService: ProfileService,
    private router: Router,
    private spinner: SpinnerService
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      if (user) {
        this.router.navigateByUrl('/home');
      }
    })
  }

  async handleSignUp(user: UserSignUp) {
    try {
      this.spinner.start();

      const authUser = await this.authService.signUp(user.email, user.password);
      const authId = authUser?.id;

      if (authId) {
        await this.profileService.signUpProfile(authId, user.first_name, user.last_name, user.username, user.birth_date);

        await this.authService.signIn(user.email, user.password);

        this.router.navigateByUrl('/home');
      }
    } catch (error: any) {
      console.error(error);
      this.errorMessage.set(error.message || 'Error al iniciar sesión');
    } finally {
      this.spinner.stop();
    }
  }
}
