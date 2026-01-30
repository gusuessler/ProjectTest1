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
  userRole = signal<string | null>(null);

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
      this.decodeToken(token);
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
    this.userRole.set(null);
    this.username.set(null);
  }

  checkAuthStatus(): void {
    if (isPlatformBrowser(this.platformId)) {
      const token = this.getToken();
      if (token && token.length > 0) {
        this.loggedIn.set(true);
        this.decodeToken(token);
      } else {
        this.loggedIn.set(false);
        this.userRole.set(null);
        this.username.set(null);
      }
    }
  }

  username = signal<string | null>(null);
  profilePictureUrl = signal<string | null>(null);

  private decodeToken(token: string): void {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));

      const payload = JSON.parse(jsonPayload);
      this.userRole.set(payload.role || null);
      this.username.set(payload.sub || null); // 'sub' usually holds username

      // Fetch profile data to get the picture
      if (this.username()) {
        this.fetchCurrentUserProfile();
      }
    } catch (e) {
      console.error('Failed to decode token', e);
      this.userRole.set(null);
      this.username.set(null);
      this.profilePictureUrl.set(null);
    }
  }

  fetchCurrentUserProfile() {
    const user = this.username();
    if (user) {
      this.getUserProfile(user).subscribe({
        next: (profile) => {
          this.profilePictureUrl.set(profile.profilePictureUrl || null);
        },
        error: (err) => console.error('Failed to fetch user profile', err)
      });
    }
  }

  updateProfilePicture(url: string) {
    this.profilePictureUrl.set(url);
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

  getUserProfile(username: string): Observable<any> {
    return this.http.get<any>(`${this.BACKEND_URL}/${username}`);
  }
}
