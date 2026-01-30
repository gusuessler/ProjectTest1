import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { ClassService } from '../class.service';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatTabsModule, MatIconModule],
  template: `
    <div class="teacher-dashboard">
      <div class="header">
        <h3>My Classes</h3>
      </div>
      
      <mat-tab-group>
        <mat-tab label="Upcoming Classes">
          <div class="class-grid">
            <mat-card class="class-card mt-4" *ngFor="let yogaClass of upcomingClasses">
              <mat-card-header>
                <div mat-card-avatar class="class-avatar">
                   <mat-icon>event</mat-icon>
                </div>
                <mat-card-title>{{ yogaClass.title }}</mat-card-title>
                <mat-card-subtitle>
                    {{ yogaClass.startTime | date:'medium' }}
                    <mat-icon inline *ngIf="yogaClass.inviteOnly" title="Invite Only" style="font-size: 16px; margin-left: 4px; vertical-align: middle;">lock</mat-icon>
                </mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <p class="description">{{ yogaClass.description }}</p>
                <div class="meta-info">
                   <span class="duration"><mat-icon inline>schedule</mat-icon> {{ yogaClass.durationMinutes }} min</span>
                </div>
              </mat-card-content>
              <mat-card-actions align="end">
                <button mat-stroked-button color="primary" (click)="goToClass(yogaClass.id)">Manage</button>
              </mat-card-actions>
            </mat-card>
            
            <div *ngIf="upcomingClasses.length === 0" class="empty-state">
                <mat-icon>event_available</mat-icon>
                <p>No upcoming classes scheduled.</p>
                <button mat-button color="primary" (click)="goToCreateClass()">Create a Class</button>
            </div>
          </div>
        </mat-tab>

        <mat-tab label="Past Classes">
          <div class="class-grid">
            <mat-card class="class-card mt-4 past-card" *ngFor="let yogaClass of pastClasses">
              <mat-card-header>
                 <div mat-card-avatar class="class-avatar past">
                   <mat-icon>history</mat-icon>
                </div>
                <mat-card-title>{{ yogaClass.title }}</mat-card-title>
                <mat-card-subtitle>{{ yogaClass.startTime | date:'medium' }}</mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <p class="description">{{ yogaClass.description }}</p>
              </mat-card-content>
              <mat-card-actions align="end">
                <button mat-button disabled>Concluded</button>
                <button mat-button (click)="goToClass(yogaClass.id)">View Details</button>
              </mat-card-actions>
            </mat-card>

            <div *ngIf="pastClasses.length === 0" class="empty-state">
                <mat-icon>history</mat-icon>
                <p>No past classes found.</p>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .teacher-dashboard { padding: 0; }
    .header { 
      display: flex; 
      justify-content: space-between; 
      align-items: center; 
      margin-bottom: 20px; 
    }
    .mt-4 { margin-top: 16px; }
    .class-grid { 
        display: grid; 
        gap: 20px; 
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); 
        padding: 10px 0;
    }
    
    .class-avatar {
        background-color: var(--menu-hover-bg);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--icon-active);
        border-radius: 50%;
        border: 1px solid var(--border-color);
    }
    .class-avatar.past {
        background-color: var(--menu-bg);
        color: var(--icon-color);
    }
    .past-card {
        opacity: 0.8;
        background-color: var(--menu-hover-bg);
    }

    .description {
        margin-top: 12px;
        color: var(--text-color);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    .meta-info {
        margin-top: 8px;
        color: var(--icon-color);
        display: flex;
        gap: 12px;
        font-size: 0.9rem;
    }

    .empty-state {
        grid-column: 1 / -1;
        text-align: center;
        padding: 40px;
        color: var(--icon-color);
        background: var(--menu-bg);
        border-radius: 8px;
        border: 2px dashed var(--border-color);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
    }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; opacity: 0.5; color: var(--icon-color); }
  `]
})
export class TeacherDashboard implements OnInit {
  private classService = inject(ClassService);
  private authService = inject(AuthService);
  private router = inject(Router);

  upcomingClasses: any[] = [];
  pastClasses: any[] = [];

  ngOnInit() {
    this.loadClasses();
  }

  loadClasses() {
    const username = this.authService.username();
    if (username) {
      this.classService.getInstructorClasses(username).subscribe({
        next: (data) => {
          const now = new Date();
          this.upcomingClasses = data.filter(c => new Date(c.startTime) >= now);
          this.pastClasses = data.filter(c => new Date(c.startTime) < now);
        },
        error: (err) => console.error('Error fetching classes', err)
      });
    }
  }

  goToCreateClass() {
    this.router.navigate(['/dashboard/create-class']);
  }

  goToClass(id: number) {
    this.router.navigate(['/dashboard/class', id]);
  }
}
