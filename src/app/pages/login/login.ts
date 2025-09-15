import { Component, OnInit, signal } from '@angular/core';
import { LoginForm } from "../../components/login-form/login-form";
import { UserLogin } from '../../models/user/UserLogin';
import { AuthService } from '../../services/user/auth-service';
import { Router } from '@angular/router';
import { SpinnerService } from '../../services/loading-service/spinner-service';

@Component({
  selector: 'app-login',
  imports: [LoginForm],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login implements OnInit {
  errorMessage = signal('');

  constructor(
    private authService: AuthService, 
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

  async handleLogin(user: UserLogin) {
    try {
      this.spinner.start();

      await this.authService.signIn(user.email, user.password);

      this.router.navigateByUrl('/home');
    } catch (error: any) {
      console.error(error);
      this.errorMessage.set(error.message || 'Error al iniciar sesión');
    } finally {
      this.spinner.stop();
    }
  }
}
