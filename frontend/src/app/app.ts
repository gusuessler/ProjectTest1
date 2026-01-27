import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  template: `
    <nav>
      <a routerLink="/register" *ngIf="!authService.loggedIn()">Register</a>
      <a routerLink="/login" *ngIf="!authService.loggedIn()">Login</a>
      <a routerLink="/dashboard" *ngIf="authService.loggedIn()">Dashboard</a>
      <button (click)="logout()" *ngIf="authService.loggedIn()">Logout</button>
    </nav>
    <router-outlet></router-outlet>
  `,
  styleUrl: './app.scss'
})
export class App implements OnInit {
  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  logout() {
    this.authService.removeToken();
    this.router.navigate(['/login']);
  }

  ngOnInit() {
    // Auth status is checked automatically by AuthService constructor
  }
}