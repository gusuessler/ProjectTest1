import { Component, inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SchoolService } from '../school.service';
import { ClassService } from '../class.service';
import { EventService } from '../event.service';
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
      <div class="hero-section" [style.backgroundImage]="'url(' + getCoverImage() + ')'">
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

                <!-- Upcoming Classes -->
                <mat-card class="section-card">
                    <mat-card-header>
                        <mat-card-title>
                            <mat-icon class="title-icon">fitness_center</mat-icon>
                            Upcoming Classes
                        </mat-card-title>
                        <span class="count-badge" *ngIf="upcomingClasses.length > 0">{{ upcomingClasses.length }}</span>
                    </mat-card-header>
                    <mat-card-content>
                        <div *ngIf="upcomingClasses.length > 0; else noClasses" class="classes-list">
                            <div class="class-item" *ngFor="let cls of upcomingClasses" (click)="navigateToClass(cls.id)">
                                <div class="class-time">
                                    <span class="time">{{ cls.startTime | date:'shortTime' }}</span>
                                    <span class="date">{{ cls.startTime | date:'MMM d' }}</span>
                                </div>
                                <div class="class-info">
                                    <h4>{{ cls.title }}</h4>
                                    <span class="duration">
                                        <mat-icon inline>schedule</mat-icon>
                                        {{ cls.durationMinutes }} mins
                                        <span class="type-badge">{{ cls.classType }}</span>
                                    </span>
                                </div>
                                <button mat-stroked-button color="primary" (click)="navigateToClass(cls.id); $event.stopPropagation()">View</button>
                            </div>
                        </div>
                        <ng-template #noClasses>
                            <div class="empty-state">
                                <mat-icon class="empty-icon">event_busy</mat-icon>
                                <h3>No classes scheduled</h3>
                                <p>Check back later for updates to the schedule.</p>
                            </div>
                        </ng-template>
                    </mat-card-content>
                </mat-card>

                <!-- Upcoming Events -->
                <mat-card class="section-card">
                    <mat-card-header>
                        <mat-card-title>
                            <mat-icon class="title-icon">celebration</mat-icon>
                            Upcoming Events
                        </mat-card-title>
                        <span class="count-badge" *ngIf="upcomingEvents.length > 0">{{ upcomingEvents.length }}</span>
                    </mat-card-header>
                    <mat-card-content>
                        <div *ngIf="upcomingEvents.length > 0; else noEvents" class="classes-list">
                            <div class="class-item event-item" *ngFor="let evt of upcomingEvents">
                                <div class="class-time">
                                    <span class="time">{{ evt.startTime | date:'shortTime' }}</span>
                                    <span class="date">{{ evt.startTime | date:'MMM d' }}</span>
                                </div>
                                <div class="class-info">
                                    <h4>{{ evt.title }}</h4>
                                    <span class="duration">
                                        <mat-icon inline>schedule</mat-icon>
                                        Until {{ evt.endTime | date:'shortTime' }}
                                        <span *ngIf="evt.price" class="price-badge">\${{ evt.price }}</span>
                                        <span *ngIf="!evt.price" class="price-badge free">Free</span>
                                    </span>
                                    <span class="location" *ngIf="evt.locationName">
                                        <mat-icon inline>place</mat-icon> {{ evt.locationName }}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <ng-template #noEvents>
                            <div class="empty-state">
                                <mat-icon class="empty-icon">event_busy</mat-icon>
                                <h3>No events scheduled</h3>
                                <p>Check back later for upcoming retreat and event announcements.</p>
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
                        <div class="instructor-preview" (click)="navigateToProfile(school.owner?.username)" style="cursor:pointer">
                            <div class="instructor-avatar" [title]="school.owner?.username || 'Instructor'">
                                {{ (school.owner?.username || 'T').charAt(0).toUpperCase() }}
                            </div>
                            <div class="instructor-info">
                                <span class="name">{{ school.owner?.username || 'Lead Instructor' }}</span>
                                <span class="role">Head Teacher</span>
                            </div>
                        </div>
                    </mat-card-content>
                </mat-card>

                <!-- Stats Card -->
                <mat-card class="section-card stats-card">
                    <mat-card-content>
                        <div class="stats-grid">
                            <div class="stat">
                                <span class="stat-num">{{ upcomingClasses.length }}</span>
                                <span class="stat-label">Classes</span>
                            </div>
                            <div class="stat">
                                <span class="stat-num">{{ upcomingEvents.length }}</span>
                                <span class="stat-label">Events</span>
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
        background: var(--school-bg);
        padding-bottom: 60px;
    }

    .loading-container, .error-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 60vh;
        gap: 16px;
        color: var(--icon-color);
    }
    .error-container h2 { margin: 0; color: var(--text-color); }

    .hero-section {
        height: 440px;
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
        padding-bottom: 80px;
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
    .hero-actions { display: flex; gap: 16px; }
    .white-btn { color: white !important; border-color: rgba(255,255,255,0.5) !important; }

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
        background: var(--menu-bg);
        margin-bottom: 24px;
        overflow: hidden;
    }
    mat-card-header { padding: 24px 24px 0; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; }
    mat-card-title { font-size: 1.4rem; font-weight: 600; color: var(--text-color); display: flex; align-items: center; gap: 8px; }
    .title-icon { font-size: 1.4rem; width: 1.4rem; height: 1.4rem; color: var(--icon-active); }
    mat-card-content { padding: 0 24px 24px; }

    .count-badge {
        background: var(--icon-active);
        color: white;
        font-size: 0.75rem;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 12px;
        min-width: 24px;
        text-align: center;
    }

    .description { line-height: 1.7; font-size: 1.05rem; color: var(--text-color); }
    .tags { margin-top: 20px; }
    .tags mat-chip {
        background-color: var(--menu-hover-bg) !important;
        color: var(--text-color) !important;
        --mdc-chip-label-text-color: var(--text-color) !important;
    }

    .classes-list { display: flex; flex-direction: column; gap: 16px; }
    .class-item {
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 16px;
        border: 1px solid var(--border-color);
        border-radius: 12px;
        transition: all 0.2s;
        background: var(--menu-bg);
        cursor: pointer;
    }
    .class-item:hover {
        border-color: var(--icon-active);
        box-shadow: 0 4px 16px rgba(0,0,0,0.08);
        transform: translateY(-2px);
    }
    .event-item { border-left: 3px solid #f6ad55; }
    .event-item:hover { border-left-color: #f6ad55; box-shadow: 0 4px 16px rgba(246,173,85,0.15); }

    .class-time {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 70px;
        padding: 8px 12px;
        background: var(--menu-hover-bg);
        border-radius: 8px;
        color: var(--text-color);
        flex-shrink: 0;
    }
    .class-time .time { font-weight: 700; font-size: 1.1rem; }
    .class-time .date { font-size: 0.75rem; text-transform: uppercase; color: var(--icon-color); }
    .class-info { flex: 1; }
    .class-info h4 { margin: 0 0 6px; font-size: 1.05rem; color: var(--text-color); }
    .class-info .duration { font-size: 0.88rem; color: var(--icon-color); display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .class-info .location { font-size: 0.85rem; color: var(--icon-color); display: flex; align-items: center; gap: 4px; margin-top: 4px; }

    .type-badge {
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 0.75rem;
        font-weight: 600;
        background: var(--menu-hover-bg);
        color: var(--icon-active);
        text-transform: capitalize;
    }
    .price-badge {
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 0.75rem;
        font-weight: 600;
        background: rgba(246,173,85,0.15);
        color: #d97706;
    }
    .price-badge.free { background: rgba(76,175,80,0.12); color: #4CAF50; }

    .empty-state {
        text-align: center;
        padding: 40px 20px;
        background: var(--menu-hover-bg);
        border-radius: 8px;
        border: 2px dashed var(--border-color);
    }
    .empty-icon { font-size: 48px; width: 48px; height: 48px; color: var(--icon-color); margin-bottom: 16px; }
    .empty-state h3 { margin: 0 0 8px; color: var(--text-color); }
    .empty-state p { margin: 0; color: var(--icon-color); }

    .rating-summary {
        display: flex;
        align-items: flex-end;
        gap: 12px;
        margin-bottom: 24px;
        padding-bottom: 24px;
        border-bottom: 1px solid var(--border-color);
    }
    .big-score { font-size: 3rem; font-weight: 800; line-height: 1; color: var(--text-color); }
    .stars { color: #f6ad55; display: flex; }
    .count { color: var(--icon-color); padding-bottom: 8px; }
    .review-item { background: var(--menu-hover-bg); padding: 16px; border-radius: 12px; }
    .review-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
    .review-header .avatar {
        width: 32px; height: 32px; background: var(--menu-hover-bg); color: var(--icon-active);
        border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;
        border: 1px solid var(--border-color);
    }
    .review-header .author { display: flex; flex-direction: column; line-height: 1.2; }
    .review-header .name { font-weight: 600; font-size: 0.9rem; color: var(--text-color); }
    .review-header .date { font-size: 0.75rem; color: var(--icon-color); }
    .review-text { margin: 0; color: var(--text-color); line-height: 1.5; font-style: italic; }

    .contact-list { display: flex; flex-direction: column; gap: 16px; }
    .contact-item { display: flex; align-items: center; gap: 12px; color: var(--text-color); }
    .contact-item mat-icon { color: var(--icon-color); }
    .contact-item a { color: var(--icon-active); text-decoration: none; font-weight: 500; }

    .map-card-placeholder {
        height: 200px;
        background: var(--menu-hover-bg);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: opacity 0.2s;
    }
    .map-bg { display: flex; flex-direction: column; align-items: center; gap: 8px; color: var(--icon-color); font-weight: 500; }

    .instructor-preview { display: flex; align-items: center; gap: 16px; }
    .instructor-avatar {
        width: 48px; height: 48px; background: var(--menu-hover-bg); border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-weight: 700; color: var(--text-color); font-size: 1.2rem;
    }
    .instructor-info { display: flex; flex-direction: column; }
    .instructor-info .name { font-weight: 600; color: var(--text-color); }
    .instructor-info .role { font-size: 0.85rem; color: var(--icon-color); }

    .stats-card mat-card-content { padding: 16px 24px !important; }
    .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .stat { display: flex; flex-direction: column; align-items: center; padding: 12px; background: var(--menu-hover-bg); border-radius: 12px; }
    .stat-num { font-size: 2rem; font-weight: 800; color: var(--icon-active); line-height: 1; }
    .stat-label { font-size: 0.8rem; color: var(--icon-color); margin-top: 4px; text-transform: uppercase; letter-spacing: 0.5px; }
  `]
})
export class SchoolProfileComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private schoolService = inject(SchoolService);
    private classService = inject(ClassService);
    private eventService = inject(EventService);
    private cdr = inject(ChangeDetectorRef);

    school: any = null;
    upcomingClasses: any[] = [];
    upcomingEvents: any[] = [];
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

        this.schoolService.getSchoolById(id).subscribe({
            next: (schoolData) => {
                this.school = schoolData;
                const ownerUsername = schoolData.owner?.username;

                if (ownerUsername) {
                    forkJoin({
                        classes: this.classService.getInstructorClasses(ownerUsername).pipe(catchError(() => of([]))),
                        events: this.eventService.getEventsByOrganizer(ownerUsername).pipe(catchError(() => of([])))
                    }).subscribe({
                        next: ({ classes, events }) => {
                            const now = new Date();
                            this.upcomingClasses = classes
                                .filter((c: any) => new Date(c.startTime) >= now)
                                .sort((a: any, b: any) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
                            this.upcomingEvents = events
                                .filter((e: any) => new Date(e.startTime) >= now)
                                .sort((a: any, b: any) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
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
                console.error('Error loading school', err);
                this.loading = false;
                this.error = true;
                this.cdr.markForCheck();
            }
        });
    }

    navigateToClass(id: number) {
        this.router.navigate(['/dashboard/class', id]);
    }

    navigateToProfile(username: string) {
        if (username) this.router.navigate(['/dashboard/profile', username]);
    }

    getCoverImage() {
        if (this.school?.imageUrl) return this.school.imageUrl;
        return 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?q=80&w=2070&auto=format&fit=crop';
    }
}
