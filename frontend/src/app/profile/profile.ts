import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../auth.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
    templateUrl: './profile.html',
    styleUrls: ['./profile.scss']
})
export class Profile implements OnInit {
    authService = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    user: any = null;
    loading = true;
    error = false;
    isOwnProfile = false;

    ngOnInit() {
        this.route.paramMap.subscribe(params => {
            const username = params.get('username');
            if (username) {
                this.loadUser(username);
            }
        });
    }

    loadUser(username: string) {
        this.loading = true;
        this.error = false;

        // Check if viewing own profile to avoid extra fetch if desired, 
        // OR always fetch to get latest data. Let's always fetch implies "public profile" endpoint.
        // But if endpoint fails, fallback to authService if it matches?
        this.isOwnProfile = this.authService.username() === username;

        this.authService.getUserProfile(username).subscribe({
            next: (data) => {
                this.user = data;
                this.loading = false;
            },
            error: (err) => {
                console.error("Error loading user profile", err);
                // Fallback for demo/mock if backend not ready:
                if (this.isOwnProfile) {
                    this.user = {
                        username: this.authService.username(),
                        role: this.authService.userRole()
                    };
                    this.loading = false;
                } else {
                    this.error = true;
                    this.loading = false;
                }
            }
        });
    }

    backToDashboard() {
        this.router.navigate(['/dashboard']);
    }
}
