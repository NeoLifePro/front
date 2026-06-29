import { Component } from '@angular/core';

@Component({
  selector: 'app-auth',
  imports: [],
  templateUrl: './auth.html',
  styleUrl: './auth.css',
})
export class Auth {
  isRegisterMode = false;

  showLogin(): void {
    this.isRegisterMode = false;
  }

  showRegister(): void {
    this.isRegisterMode = true;
  }
}
