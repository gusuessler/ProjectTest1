import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  constructor(
    public authService: AuthService,
    private router: Router
  ) { }

  logout() {
    this.authService.removeToken();
    this.router.navigate(['/login']);
  }

  ngOnInit() {
    // Auth status is checked automatically by AuthService constructor
  }
}