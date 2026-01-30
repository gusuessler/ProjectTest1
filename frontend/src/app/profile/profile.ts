import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule],
    templateUrl: './profile.html',
    styleUrls: ['./profile.scss']
})
export class Profile implements OnInit {
    authService = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private http = inject(HttpClient);

    user: any = null;
    loading = true;
    error = false;
    isOwnProfile = false;
    isEditingPicture = false;
    newProfilePictureUrl = '';
    isSaving = false;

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

    startEditingPicture() {
        this.isEditingPicture = true;
        this.newProfilePictureUrl = this.user.profilePictureUrl || '';
    }

    cancelEditingPicture() {
        this.isEditingPicture = false;
        this.newProfilePictureUrl = '';
    }

    saveProfilePicture() {
        if (!this.user?.username) return;

        this.isSaving = true;
        this.http.put(`http://localhost:4000/api/users/${this.user.username}/profile-picture`, {
            profilePictureUrl: this.newProfilePictureUrl
        }, { responseType: 'text' }).subscribe({
            next: () => {
                this.user.profilePictureUrl = this.newProfilePictureUrl;
                this.isEditingPicture = false;
                this.isSaving = false;
            },
            error: (err) => {
                console.error('Error updating profile picture', err);
                alert('Failed to update profile picture');
                this.isSaving = false;
            }
        });
    }

    getProfileImageUrl(): string {
        if (this.user?.profilePictureUrl) {
            return this.user.profilePictureUrl;
        }
        return `https://ui-avatars.com/api/?name=${this.user?.username || 'User'}&background=random&size=128`;
    }
}
