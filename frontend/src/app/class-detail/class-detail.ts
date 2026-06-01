import { Component, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ClassService } from '../class.service';
import { AuthService } from '../auth.service';
import { DataRefreshService } from '../data-refresh.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
    selector: 'app-class-detail',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule
    ],
    templateUrl: './class-detail.html',
    styleUrls: ['./class-detail.scss']
})
export class ClassDetail implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private classService = inject(ClassService);
    private authService = inject(AuthService);
    private cdr = inject(ChangeDetectorRef);
    private refreshService = inject(DataRefreshService);

    classDetails: any = null;
    loading = true;
    error = '';
    isJoining = false;
    isParticipant = false;

    ngOnInit() {
        const classId = this.route.snapshot.paramMap.get('id');
        if (classId) {
            this.loadClass(Number(classId));
        } else {
            this.error = 'Invalid Class ID';
            this.loading = false;
            this.cdr.markForCheck();
        }
    }

    loadClass(id: number) {
        this.classService.getClassById(id).subscribe({
            next: (data) => {
                this.classDetails = data;
                this.checkParticipation();
                this.loading = false;
                this.cdr.markForCheck();
            },
            error: (err) => {
                console.error('Error loading class', err);
                this.error = 'Failed to load class details.';
                this.loading = false;
                this.cdr.markForCheck();
            }
        });
    }

    checkParticipation() {
        const username = this.authService.username();
        if (username && this.classDetails?.participants) {
            this.isParticipant = this.classDetails.participants.some(
                (p: any) => p.username === username
            );
        }
    }

    joinClass() {
        const username = this.authService.username();
        if (!username) {
            this.error = 'You must be logged in to join a class';
            this.cdr.markForCheck();
            return;
        }

        if (!this.classDetails?.id) return;

        this.isJoining = true;
        this.cdr.markForCheck();

        this.classService.joinClass(this.classDetails.id, username).subscribe({
            next: () => {
                this.isParticipant = true;
                this.isJoining = false;
                // Clear cache and reload to get updated participant list
                this.classService.clearCache(this.classDetails.id);
                this.loadClass(this.classDetails.id);
                // Trigger dashboard refresh
                this.refreshService.triggerClassesRefresh();
            },
            error: (err) => {
                console.error('Error joining class', err);
                console.error('Error status:', err.status);
                console.error('Error message:', err.error);
                this.error = `Failed to join class: ${err.error?.message || err.message || 'Unknown error'}`;
                this.isJoining = false;
                this.cdr.markForCheck();
            }
        });
    }

    leaveClass() {
        const username = this.authService.username();
        if (!username || !this.classDetails?.id) return;

        this.isJoining = true;
        this.cdr.markForCheck();

        this.classService.leaveClass(this.classDetails.id, username).subscribe({
            next: () => {
                this.isParticipant = false;
                this.isJoining = false;
                // Clear cache and reload to get updated participant list
                this.classService.clearCache(this.classDetails.id);
                this.loadClass(this.classDetails.id);
                // Trigger dashboard refresh
                this.refreshService.triggerClassesRefresh();
            },
            error: (err) => {
                console.error('Error leaving class', err);
                this.error = 'Failed to leave class';
                this.isJoining = false;
                this.cdr.markForCheck();
            }
        });
    }

    goBack() {
        this.router.navigate(['/dashboard']);
    }

    goToProfile(username: string) {
        if (username) {
            this.router.navigate(['/dashboard/profile', username]);
        }
    }
}
