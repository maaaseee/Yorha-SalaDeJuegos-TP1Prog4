import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { UserSignUp } from '../../models/user/UserSignUp';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'register-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register-form.html',
  styleUrl: './register-form.css'
})
export class RegisterForm implements OnInit {
  registerForm!: FormGroup;
  showPassword = false;
  @Input() serverError = '';
  @Output() onRegisterSubmit = new EventEmitter<UserSignUp>();

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      username: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(32)]],
      first_name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(40)]],
      last_name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(40)]],
      birth_date: ['', [Validators.required, this.noFutureDateValidator(), this.validRangeDateValidator()]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(32)]]
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      const formData = this.registerForm.value;

      const payload: UserSignUp = {
        ...formData,
        birth_date: new Date(this.registerForm.value.birth_date)
      };
      
      this.onRegisterSubmit.emit(payload);
      this.registerForm.reset();
    } else {
      this.registerForm.markAllAsTouched();
    }
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  noFutureDateValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null; // Si está vacío, no valida aquí

      const today = new Date();
      const value = new Date(control.value);

      return value > today ? { futureDate: true } : null;
    };
  }

  validRangeDateValidator(minYear: number = 1900): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;

      const value = new Date(control.value);

      if (isNaN(value.getTime())) {
        return { invalidDate: true };
      }

      return value.getFullYear() < minYear
        ? { oldDate: true }
        : null;
    };
  }
}
