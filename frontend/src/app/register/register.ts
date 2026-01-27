import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
})
export class Register {
  username = '';
  password = '';
  role = 'teacher';
  result: { message: string, ok: boolean } | null = null;

  constructor(private http: HttpClient, private router: Router) {}

  register() {
    this.http.post('http://localhost:8080/api/users/register', {
      username: this.username,
      password: this.password,
      role: this.role,
    }, { responseType: 'text' })
    .subscribe({
      next: msg => {
        this.result = { message: msg + ' - Please login now', ok: true };
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: err => this.result = { message: err.error || 'Registration failed', ok: false }
    });
  }
}