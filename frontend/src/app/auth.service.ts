import { Injectable, signal, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  loggedIn = signal(false);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    // Check if token exists on service initialization (only in browser)
    if (isPlatformBrowser(this.platformId)) {
      this.checkAuthStatus();
    }
  }

  saveToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.TOKEN_KEY, token);
      this.loggedIn.set(true);
    }
  }

  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }

  removeToken(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.TOKEN_KEY);
    }
    this.loggedIn.set(false);
  }

  checkAuthStatus(): void {
    if (isPlatformBrowser(this.platformId)) {
      const token = this.getToken();
      this.loggedIn.set(token !== null && token.length > 0);
    }
  }

  isAuthenticated(): boolean {
    return this.loggedIn();
  }
}

