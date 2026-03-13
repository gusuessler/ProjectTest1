import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HttpClient } from '@angular/common/http';
import { MentorshipService, Lineage, Mentorship } from './mentorship.service';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ActivatedRoute, Router } from '@angular/router';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatDialogModule,
        MatChipsModule,
        MatMenuModule,
        MatProgressSpinnerModule,
        ReactiveFormsModule,
        FormsModule,
        MatFormFieldModule,
        MatSelectModule,
        MatTooltipModule
    ],
    templateUrl: './profile.html',
    styleUrls: ['./profile.scss']
})
export class ProfileComponent implements OnInit {
    authService = inject(AuthService);
    mentorshipService = inject(MentorshipService);
    http = inject(HttpClient);
    cdr = inject(ChangeDetectorRef);
    dialog = inject(MatDialog);
    route = inject(ActivatedRoute);
    router = inject(Router);

    user: any = null;
    loading = true;
    isOwnProfile = false;
    isSaving = false;
    error = '';

    // Lineage & Mentorship Data
    allLineages: Lineage[] = [];
    userLineages: Lineage[] = [];
    teachers: Mentorship[] = [];
    students: Mentorship[] = [];

    // Editing Lineages
    isEditingLineages = false;
    selectedLineages = new FormControl<Lineage[]>([]);

    ngOnInit() {
        this.route.paramMap.subscribe(params => {
            const usernameParam = params.get('username');
            this.loadProfile(usernameParam);
        });
        this.loadReferenceData();
    }

    loadReferenceData() {
        this.mentorshipService.getLineages().subscribe(lineages => {
            this.allLineages = lineages;
        });
    }

    loadProfile(usernameParam: string | null) {
        const currentUser = this.authService.username();
        const targetUser = usernameParam || currentUser;

        if (!targetUser) {
            this.error = 'No user logged in';
            this.loading = false;
            this.cdr.markForCheck();
            return;
        }

        this.loading = true;
        this.isOwnProfile = (targetUser === currentUser);

        this.http.get<any>(`http://localhost:8080/api/users/${targetUser}`)
            .subscribe({
                next: (data) => {
                    this.user = data;
                    this.userLineages = data.lineages || [];
                    this.selectedLineages.setValue(this.userLineages);
                    this.loading = false;
                    this.cdr.markForCheck();

                    this.loadRelationships(targetUser);
                },
                error: (err) => {
                    console.error('Error fetching profile', err);
                    this.error = 'Failed to load profile';
                    this.loading = false;
                    this.cdr.markForCheck();
                }
            });
    }

    loadRelationships(username: string) {
        this.mentorshipService.getTeachers(username).subscribe(t => {
            this.teachers = t;
            this.cdr.markForCheck();
        });

        if (this.user.role === 'TEACHER') {
            this.mentorshipService.getStudents(username).subscribe(s => {
                this.students = s;
                this.cdr.markForCheck();
            });
        }
    }

    // Template Helpers
    getProfileImageUrl(): string {
        return this.user?.profilePictureUrl || 'assets/placeholder-profile.png';
    }

    hasProfilePicture(): boolean {
        return !!this.user?.profilePictureUrl;
    }

    triggerFileInput() {
        document.getElementById('profilePictureInput')?.click();
    }

    backToDashboard() {
        this.dialog.closeAll(); // Close any open dialogs if using within a dialog (not typical here but safe)
        // Since we don't have router injected in this truncated view, let's just go back in history or window location
        // But better to inject Router. Let's fix imports first if needed.
        // Actually, we are in a component that likely needs Router.
        // Let's rely on window.location for now as MVP fallback or just window.history.back()
        window.history.back();
    }

    // Lineage Logic
    compareLineages(l1: Lineage, l2: Lineage): boolean {
        return l1 && l2 && l1.id === l2.id;
    }

    toggleEditLineages() {
        this.isEditingLineages = !this.isEditingLineages;
        if (!this.isEditingLineages) {
            this.selectedLineages.setValue(this.userLineages);
        }
    }

    saveLineages() {
        if (!this.user) return;
        const newLineages = this.selectedLineages.value || [];
        this.isSaving = true;

        this.mentorshipService.updateUserLineages(this.user.username, newLineages).subscribe({
            next: () => {
                this.userLineages = newLineages;
                this.isEditingLineages = false;
                this.isSaving = false;
                this.cdr.markForCheck();
            },
            error: (err) => {
                console.error('Error updating lineages', err);
                this.isSaving = false;
            }
        });
    }

    // Mentorship Logic
    findMentor() {
        const teacherName = prompt("Enter a teacher's username to request mentorship:");
        if (teacherName) {
            this.mentorshipService.requestMentorship(teacherName).subscribe({
                next: () => {
                    alert('Mentorship requested!');
                    this.loadRelationships(this.user.username);
                },
                error: (err) => alert('Failed to request mentorship. Check username.')
            });
        }
    }

    acceptStudent(id: number) {
        this.mentorshipService.acceptMentorship(id).subscribe({
            next: () => this.loadRelationships(this.user.username)
        });
    }

    onFileSelected(event: any) {
        const file: File = event.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) return;

            const reader = new FileReader();
            reader.onload = (e: any) => {
                const base64 = e.target.result;
                this.updateProfilePicture(base64);
            };
            reader.readAsDataURL(file);
        }
    }

    navigateToProfile(username: string) {
        this.router.navigate(['/dashboard/profile', username]);
    }

    updateProfilePicture(url: string) {
        if (!this.user) return;
        this.isSaving = true;
        this.http.put(`http://localhost:8080/api/users/${this.user.username}/profile-picture`, {
            profilePictureUrl: url
        }, { responseType: 'text' }).subscribe({
            next: () => {
                this.user.profilePictureUrl = url;
                if (this.isOwnProfile) {
                    this.authService.updateProfilePicture(url);
                }
                this.isSaving = false;
                this.cdr.markForCheck();
            },
            error: (err) => {
                console.error('Error updating profile picture', err);
                alert('Failed to update profile picture');
                this.isSaving = false;
            }
        });
    }

    sendMessage() {
        if (!this.user) return;

        // Navigate to chat page with query parameter for the user to message
        this.router.navigate(['/dashboard/chat'], {
            queryParams: { user: this.user.username }
        });
    }
}
