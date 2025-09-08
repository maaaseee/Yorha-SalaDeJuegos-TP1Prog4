import { Component, OnInit } from '@angular/core';
import { LoginForm } from '../../components/login-form/login-form';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-auth',
  imports: [LoginForm],
  templateUrl: './auth.html',
  styleUrl: './auth.css'
})
export class Auth implements OnInit {

  loginForm = FormGroup;

  constructor(
    private fb: FormBuilder
  ) {

  }

  ngOnInit(): void {
      
  }
}
