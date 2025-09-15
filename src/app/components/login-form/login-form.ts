import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserLogin } from '../../models/user/UserLogin';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/user/auth-service';
import { SpinnerService } from '../../services/loading-service/spinner-service';

@Component({
  selector: 'login-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login-form.html',
  styleUrl: './login-form.css',
  standalone: true
})
export class LoginForm implements OnInit {
  @Input() serverError = '';
  @Output() onLoginSubmit = new EventEmitter<UserLogin>();
  loginForm!: FormGroup;
  showPassword = false;
  popupOpen = false;
  private testUsers = [
    {email: "maxe1111@hotmail.com", password: "papaleta31"},
    {email: "azcasuboxd@gmail.com", password: "palomaa318"},
    {email: "lucas02rideraction@gmail.com", password: "isaaccsgo"}
  ]

  constructor(
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(32)]]
    });
  }

  openPopup() {
    this.popupOpen = true;
  }

  closePopup() {
    this.popupOpen = false;
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      console.log("Form válido");
      this.onLoginSubmit.emit(this.loginForm.value as UserLogin);
      this.loginForm.reset();
    } else {
      console.error("Form inválido");
      this.loginForm.markAllAsTouched();
    }
  }

  quickLogin(userIndex: number) {
    this.popupOpen = false;

    const userSelected = this.testUsers[userIndex];
    this.loginForm.patchValue({
      email: userSelected.email,
      password: userSelected.password
    })
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }
}
