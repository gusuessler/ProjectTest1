import { Component, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { SchoolService } from '../school.service';
import { ClassService } from '../class.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
    selector: 'app-school-profile',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTabsModule,
        MatProgressSpinnerModule,
        MatChipsModule,
        DatePipe
    ],
    template: `
    <div class="profile-container" *ngIf="school; else loadingTpl">
      <!-- Hero Section -->
      <div class="hero-section" [style.backgroundImage]="'url(' +getCoverImage() + ')'">
        <div class="hero-overlay">
          <div class="hero-content">
            <span class="badge">Yoga School</span>
            <h1>{{ school.name }}</h1>
            <p class="address">
                <mat-icon>location_on</mat-icon> 
                {{ school.address }}
            </p>
            <div class="hero-actions">
                <button mat-raised-button color="primary" class="action-btn">
                    <mat-icon>add</mat-icon> Join School
                </button>
                <button mat-stroked-button class="action-btn white-btn">
                    <mat-icon>share</mat-icon> Share
                </button>
            </div>
          </div>
        </div>
      </div>

      <div class="content-wrapper">
        <div class="grid-layout">
            <!-- Left Column: Main Info -->
            <div class="main-column">
                <mat-card class="section-card about-card">
                    <mat-card-header>
                        <mat-card-title>About {{ school.name }}</mat-card-title>
                    </mat-card-header>
                    <mat-card-content>
                        <p class="description">{{ school.description || 'Welcome to ' + school.name + '. We are dedicated to providing the best yoga experience.' }}</p>
                        
                        <div class="tags">
                            <mat-chip-set>
                                <mat-chip>Hatha Yoga</mat-chip>
                                <mat-chip>Vinyasa</mat-chip>
                                <mat-chip>Meditation</mat-chip>
                                <mat-chip>Beginner Friendly</mat-chip>
                            </mat-chip-set>
                        </div>
                    </mat-card-content>
                </mat-card>

                <mat-card class="section-card">
                    <mat-card-header>
                        <mat-card-title>Upcoming Classes</mat-card-title>
                    </mat-card-header>
                    <mat-card-content>
                        <div *ngIf="classes.length > 0; else noClasses" class="classes-list">
                            <div class="class-item" *ngFor="let cls of classes">
                                <div class="class-time">
                                    <span class="time">{{ cls.startTime | date:'shortTime' }}</span>
                                    <span class="date">{{ cls.startTime | date:'MMM d' }}</span>
                                </div>
                                <div class="class-info">
                                    <h4>{{ cls.title }}</h4>
                                    <span class="duration">{{ cls.duration }} mins • {{ cls.level || 'All Levels' }}</span>
                                </div>
                                <button mat-stroked-button color="primary">Book</button>
                            </div>
                        </div>
                        <ng-template #noClasses>
                            <div class="empty-state">
                                <mat-icon class="empty-icon">event_busy</mat-icon>
                                <h3>No classes scheduled</h3>
                                <p>Check back later for updates to the schedule.</p>
                                <button mat-button color="primary">Notify Me</button>
                            </div>
                        </ng-template>
                    </mat-card-content>
                </mat-card>

                <mat-card class="section-card">
                    <mat-card-header>
                        <mat-card-title>Reviews</mat-card-title>
                    </mat-card-header>
                    <mat-card-content>
                        <div class="rating-summary">
                            <div class="big-score">5.0</div>
                            <div class="stars">
                                <mat-icon>star</mat-icon><mat-icon>star</mat-icon><mat-icon>star</mat-icon><mat-icon>star</mat-icon><mat-icon>star</mat-icon>
                            </div>
                            <span class="count">(1 Review)</span>
                        </div>
                        <div class="review-item">
                            <div class="review-header">
                                <div class="avatar">A</div>
                                <div class="author">
                                    <span class="name">Alice Walker</span>
                                    <span class="date">1 week ago</span>
                                </div>
                            </div>
                            <p class="review-text">An amazing place to practice! The atmosphere is so calming.</p>
                        </div>
                    </mat-card-content>
                </mat-card>
            </div>

            <!-- Right Column: Sidebar -->
            <div class="side-column">
                <mat-card class="section-card contact-card">
                    <mat-card-header>
                        <mat-card-title>Contact</mat-card-title>
                    </mat-card-header>
                    <mat-card-content>
                        <div class="contact-list">
                            <div class="contact-item" *ngIf="school.website">
                                <mat-icon>language</mat-icon>
                                <a [href]="school.website" target="_blank">Website</a>
                            </div>
                             <div class="contact-item">
                                <mat-icon>email</mat-icon>
                                <span>contact&#64;{{ school.name.replace(' ', '').toLowerCase() }}.com</span>
                            </div>
                            <div class="contact-item">
                                <mat-icon>phone</mat-icon>
                                <span>(555) 123-4567</span>
                            </div>
                        </div>
                    </mat-card-content>
                </mat-card>

                <mat-card class="section-card map-card-placeholder">
                     <div class="map-bg">
                        <mat-icon>map</mat-icon>
                        <span>View on Map</span>
                     </div>
                </mat-card>

                <mat-card class="section-card instructors-card">
                    <mat-card-header>
                        <mat-card-title>Instructors</mat-card-title>
                    </mat-card-header>
                    <mat-card-content>
                        <div class="instructor-preview">
                            <div class="instructor-avatar" [title]="school.instructorUsername || 'Instructor'">
                                {{ (school.instructorUsername || 'T').charAt(0).toUpperCase() }}
                            </div>
                            <div class="instructor-info">
                                <span class="name">{{ school.instructorUsername || 'Lead Instructor' }}</span>
                                <span class="role">Head Teacher</span>
                            </div>
                        </div>
                    </mat-card-content>
                </mat-card>
            </div>
        </div>
      </div>
    </div>

    <ng-template #loadingTpl>
        <div class="loading-container">
            <mat-spinner diameter="50"></mat-spinner>
            <p>Loading school profile...</p>
        </div>
    </ng-template>

    <div *ngIf="error" class="error-container">
        <mat-icon>error_outline</mat-icon>
        <h2>School not found</h2>
        <p>The school you are looking for does not exist or has been removed.</p>
        <button mat-button routerLink="/dashboard">Return to Dashboard</button>
    </div>
  `,
    styles: [`
    .profile-container {
        min-height: 100vh;
        background: #f5f7fa;
        padding-bottom: 60px;
    }
    
    .loading-container, .error-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 60vh;
        gap: 16px;
        color: #666;
    }
    .error-container h2 { margin: 0; color: #333; }

    /* Hero */
    .hero-section {
        height: 440px; /* Increased height */
        background-size: cover;
        background-position: center;
        background-color: #2c3e50;
        position: relative;
    }
    .hero-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.8) 100%);
        display: flex;
        align-items: flex-end;
        padding-bottom: 80px; /* Push content up to avoid overlap with card */
    }
    .hero-content {
        max-width: 1200px;
        margin: 0 auto;
        width: 100%;
        padding: 0 24px;
        color: white;
    }
    .badge {
        background: rgba(255,255,255,0.2);
        backdrop-filter: blur(4px);
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 12px;
        display: inline-block;
    }
    h1 {
        font-size: 3.5rem;
        font-weight: 700;
        margin: 0 0 8px 0;
        line-height: 1.1;
        text-shadow: 0 4px 12px rgba(0,0,0,0.3);
    }
    .address {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.1rem;
        opacity: 0.9;
        margin: 0 0 24px 0;
    }
    .hero-actions {
        display: flex;
        gap: 16px;
    }
    .white-btn {
        color: white !important;
        border-color: rgba(255,255,255,0.5) !important;
    }

    /* Content Layout */
    .content-wrapper {
        max-width: 1200px;
        margin: -60px auto 0;
        padding: 0 24px;
        position: relative;
        z-index: 2;
    }
    .grid-layout {
        display: grid;
        grid-template-columns: 1fr 340px;
        gap: 24px;
    }
    @media (max-width: 900px) {
        .grid-layout { grid-template-columns: 1fr; }
    }

    .section-card {
        border-radius: 16px;
        border: none;
        box-shadow: 0 4px 20px rgba(0,0,0,0.06);
        background: white;
        margin-bottom: 24px;
        overflow: hidden;
    }
    mat-card-header { padding: 24px 24px 0; margin-bottom: 16px; }
    mat-card-title { font-size: 1.4rem; font-weight: 600; color: #2c3e50; }
    mat-card-content { padding: 0 24px 24px; }

    .description {
        line-height: 1.7;
        font-size: 1.05rem;
        color: #4a5568;
    }
    .tags { margin-top: 20px; }

    /* Classes List */
    .classes-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
    }
    .class-item {
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 16px;
        border: 1px solid #edf2f7;
        border-radius: 12px;
        transition: all 0.2s;
        background: #fff;
    }
    .class-item:hover {
        border-color: #cbd5e0;
        box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }
    .class-time {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 70px;
        padding: 8px 12px;
        background: #f0f4f8;
        border-radius: 8px;
        color: #2c3e50;
    }
    .class-time .time { font-weight: 700; font-size: 1.1rem; }
    .class-time .date { font-size: 0.75rem; text-transform: uppercase; color: #718096; }
    .class-info { flex: 1; }
    .class-info h4 { margin: 0 0 4px; font-size: 1.1rem; color: #2d3748; }
    .class-info .duration { font-size: 0.9rem; color: #718096; }

    /* Empty State */
    .empty-state {
        text-align: center;
        padding: 40px 20px;
        background: #f8fafc;
        border-radius: 8px;
        border: 2px dashed #e2e8f0;
    }
    .empty-icon { font-size: 48px; width: 48px; height: 48px; color: #cbd5e0; margin-bottom: 16px; }
    .empty-state h3 { margin: 0 0 8px; color: #4a5568; }
    .empty-state p { margin: 0 0 16px; color: #718096; }

    /* Reviews */
    .rating-summary {
        display: flex;
        align-items: flex-end;
        gap: 12px;
        margin-bottom: 24px;
        padding-bottom: 24px;
        border-bottom: 1px solid #edf2f7;
    }
    .big-score { font-size: 3rem; font-weight: 800; line-height: 1; color: #2c3e50; }
    .stars { color: #f6ad55; display: flex; }
    .count { color: #718096; padding-bottom: 8px; }
    .review-item {
        background: #f8fafc;
        padding: 16px;
        border-radius: 12px;
    }
    .review-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
    .review-header .avatar {
        width: 32px; height: 32px; background: #ebf4ff; color: #4299e1;
        border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;
    }
    .review-header .author { display: flex; flex-direction: column; line-height: 1.2; }
    .review-header .name { font-weight: 600; font-size: 0.9rem; }
    .review-header .date { font-size: 0.75rem; color: #718096; }
    .review-text { margin: 0; color: #4a5568; line-height: 1.5; font-style: italic; }

    /* Sidebar Items */
    .contact-list { display: flex; flex-direction: column; gap: 16px; }
    .contact-item { display: flex; align-items: center; gap: 12px; color: #4a5568; }
    .contact-item mat-icon { color: #a0aec0; }
    .contact-item a { color: #3182ce; text-decoration: none; font-weight: 500; }

    .map-card-placeholder {
        height: 200px;
        background: #e2e8f0;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: opacity 0.2s;
    }
    .map-bg { display: flex; flex-direction: column; align-items: center; gap: 8px; color: #718096; font-weight: 500; }
    .map-card-placeholder:hover { opacity: 0.9; }

    .instructor-preview { display: flex; align-items: center; gap: 16px; }
    .instructor-avatar {
        width: 48px; height: 48px; background: #e2e8f0; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-weight: 700; color: #4a5568; font-size: 1.2rem;
    }
    .instructor-info { display: flex; flex-direction: column; }
    .instructor-info .name { font-weight: 600; color: #2c3e50; }
    .instructor-info .role { font-size: 0.85rem; color: #718096; }
  `]
})
export class SchoolProfileComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private schoolService = inject(SchoolService);
    private classService = inject(ClassService);
    private cdr = inject(ChangeDetectorRef);

    school: any = null;
    classes: any[] = [];
    loading = true;
    error = false;

    ngOnInit() {
        this.route.paramMap.subscribe(params => {
            const id = params.get('id');
            if (id) {
                this.loadSchool(+id);
            }
        });
    }

    loadSchool(id: number) {
        this.loading = true;
        this.error = false;

        // Load school first to get instructor username
        this.schoolService.getSchoolById(id).subscribe({
            next: (schoolData) => {
                this.school = schoolData;

                // If we have an instructor, load their classes in parallel
                if (schoolData.instructorUsername) {
                    this.classService.getInstructorClasses(schoolData.instructorUsername).pipe(
                        catchError(err => {
                            console.error("Error loading classes", err);
                            return of([]);
                        })
                    ).subscribe({
                        next: (classData) => {
                            this.classes = classData;
                            this.loading = false;
                            this.cdr.markForCheck();
                        }
                    });
                } else {
                    this.loading = false;
                    this.cdr.markForCheck();
                }
            },
            error: (err) => {
                console.error("Error loading school", err);
                this.loading = false;
                this.error = true;
                this.cdr.markForCheck();
            }
        });
    }


    getCoverImage() {
        if (this.school?.imageUrl) return this.school.imageUrl;
        // Deterministic mock image based on school name length or something to vary it?
        // Or just a nice static one.
        return 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?q=80&w=2070&auto=format&fit=crop';
    }
}
