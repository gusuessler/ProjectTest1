import { Injectable, signal, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly API_URL = 'http://localhost:4200/api/users'; // Using proxy or direct URL if CORS allowed
  // Change to 4000 if not using proxy and if backend is on 4000. 
  // User said backend is on 4000. But I set CORS to 4200.
  // Ideally, frontend calls backend directly or via proxy.
  // I will use direct URL to backend (4000? 8080?)
  // User said "backend localhost to 4000". So API is at localhost:4000.
  private readonly BACKEND_URL = 'http://localhost:4000/api/users';

  loggedIn = signal(false);

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient
  ) {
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

  register(user: any): Observable<any> {
    return this.http.post(`${this.BACKEND_URL}/register`, user, { responseType: 'text' });
  }

  login(credentials: any): Observable<any> {
    return this.http.post(`${this.BACKEND_URL}/login`, credentials, { responseType: 'text' })
      .pipe(
        tap((token: string) => {
          this.saveToken(token);
        })
      );
  }
}
