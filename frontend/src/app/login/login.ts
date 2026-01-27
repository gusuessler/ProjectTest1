import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
})
export class Login {
  username = '';
  password = '';
  result: { message: string, ok: boolean } | null = null;
  

  constructor(
    private http: HttpClient, 
    private router: Router,
    private authService: AuthService
  ) {}

  login() {
    this.http.post('http://localhost:8080/api/users/login', {
      username: this.username,
      password: this.password,
    }, { responseType: 'text' })
    .subscribe({
      next: (response) => {
        // Validate that response is a JWT token (should be a long string with dots)
        // JWT tokens typically have 3 parts separated by dots (header.payload.signature)
        if (response && response.includes('.') && response.length > 20) {
          // Save the JWT token
          this.authService.saveToken(response);
          this.result = { message: 'Login successful!', ok: true };
          setTimeout(() => this.router.navigate(['/dashboard']), 1000);
        } else {
          // Response doesn't look like a valid token
          this.result = { message: 'Invalid response from server', ok: false };
        }
      },
      error: err => {
        const errorMessage = err.error || err.message || 'Login failed';
        this.result = { message: errorMessage, ok: false };
      }
    });
  }
}