import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';
import { ClassService } from '../class.service';
import { EventService } from '../event.service';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';

interface FeedItem {
  type: 'class' | 'school' | 'announcement' | 'event';
  timestamp: Date;
  data: any;
}

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatTabsModule, MatIconModule, MatChipsModule, MatDividerModule, MatMenuModule],
  template: `
    <div class="feed-dashboard">
      <div class="feed-header">
        <h2>Your Activity Feed</h2>
        <button mat-raised-button color="primary" [matMenuTriggerFor]="createMenu">
          <mat-icon>add</mat-icon>
          My Activities
        </button>
        <mat-menu #createMenu="matMenu">
          <button mat-menu-item (click)="goToCreateClass()">
            <mat-icon>fitness_center</mat-icon>
            <span>Create Class</span>
          </button>
          <button mat-menu-item (click)="goToCreateEvent()">
            <mat-icon>event</mat-icon>
            <span>Create Event</span>
          </button>
        </mat-menu>
      </div>

      <!-- Feed Container -->
      <div class="feed-container">
        <div class="feed-item" *ngFor="let item of feedItems">
          
          <!-- Class Feed Item -->
          <mat-card class="feed-card" *ngIf="item.type === 'class'">
            <mat-card-header>
              <div mat-card-avatar class="feed-avatar class-avatar">
                <mat-icon>{{item.data.startTime > now ? 'event' : 'history'}}</mat-icon>
              </div>
              <mat-card-title>
                <span class="feed-title">{{ item.data.title }}</span>
                <mat-chip *ngIf="item.data.classType === 'ONLINE'" class="type-chip online-chip">
                  <mat-icon>videocam</mat-icon> Online
                </mat-chip>
                <mat-chip *ngIf="item.data.classType === 'REMOTE'" class="type-chip remote-chip">
                  <mat-icon>cloud</mat-icon> Remote
                </mat-chip>
                <mat-chip *ngIf="item.data.inviteOnly" class="invite-chip">
                  <mat-icon>lock</mat-icon> Invite Only
                </mat-chip>
              </mat-card-title>
              <mat-card-subtitle>
                <mat-icon inline class="time-icon">schedule</mat-icon>
                {{ item.data.startTime | date:'EEEE, MMM d, y \\'at\\' h:mm a' }}
              </mat-card-subtitle>
            </mat-card-header>

            <mat-card-content>
              <p class="feed-description">{{ item.data.description }}</p>
              <div class="feed-meta">
                <span class="meta-item">
                  <mat-icon inline>timer</mat-icon>
                  {{ item.data.durationMinutes }} minutes
                </span>
                <span class="meta-item" *ngIf="item.data.startTime > now">
                  <mat-icon inline>people</mat-icon>
                  {{ getTimeUntil(item.data.startTime) }}
                </span>
              </div>
            </mat-card-content>

            <mat-divider></mat-divider>

            <mat-card-actions>
              <button mat-button (click)="goToClass(item.data.id)">
                <mat-icon>visibility</mat-icon>
                View Details
              </button>
              <button mat-button *ngIf="item.data.startTime > now">
                <mat-icon>edit</mat-icon>
                Edit
              </button>
              <button mat-button>
                <mat-icon>share</mat-icon>
                Share
              </button>
            </mat-card-actions>
          </mat-card>

          <!-- Event Feed Item -->
          <mat-card class="feed-card event-card" *ngIf="item.type === 'event'">
            <mat-card-header>
              <div mat-card-avatar class="feed-avatar event-avatar">
                <mat-icon>event</mat-icon>
              </div>
              <mat-card-title>
                <span class="feed-title">{{ item.data.title }}</span>
                <mat-chip class="type-chip event-chip">
                  <mat-icon>star</mat-icon> Event
                </mat-chip>
              </mat-card-title>
              <mat-card-subtitle>
                <mat-icon inline class="time-icon">schedule</mat-icon>
                {{ item.data.startTime | date:'EEEE, MMM d, y \\'at\\' h:mm a' }}
              </mat-card-subtitle>
            </mat-card-header>

            <mat-card-content>
              <p class="feed-description">{{ item.data.description }}</p>
              <div class="feed-meta">
                <span class="meta-item">
                   <mat-icon inline>attach_money</mat-icon>
                   {{ item.data.price ? (item.data.price | currency) : 'Free' }}
                </span>
                <span class="meta-item">
                  <mat-icon inline>location_on</mat-icon>
                  {{ item.data.locationName }}
                </span>
              </div>
              <p class="activities-preview" *ngIf="item.data.activities">
                <strong>Includes:</strong> {{ item.data.activities }}
              </p>
            </mat-card-content>

            <mat-divider></mat-divider>

            <mat-card-actions>
              <button mat-button>
                <mat-icon>visibility</mat-icon>
                Details
              </button>
            </mat-card-actions>
          </mat-card>

          <!-- Announcement Feed Item -->
          <mat-card class="feed-card announcement-card" *ngIf="item.type === 'announcement'">
            <mat-card-header>
              <div mat-card-avatar class="feed-avatar announcement-avatar">
                <mat-icon>campaign</mat-icon>
              </div>
              <mat-card-title>{{ item.data.title }}</mat-card-title>
              <mat-card-subtitle>
                <mat-icon inline class="time-icon">access_time</mat-icon>
                {{ item.timestamp | date:'short' }}
              </mat-card-subtitle>
            </mat-card-header>

            <mat-card-content>
              <p class="feed-description">{{ item.data.message }}</p>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Empty State -->
        <div *ngIf="feedItems.length === 0" class="empty-feed">
          <mat-icon>inbox</mat-icon>
          <h3>No activity yet</h3>
          <p>Start by creating your first activity!</p>
          <button mat-raised-button color="primary" [matMenuTriggerFor]="createMenuEmpty">
            <mat-icon>add</mat-icon>
            Create Activity
          </button>
          <mat-menu #createMenuEmpty="matMenu">
            <button mat-menu-item (click)="goToCreateClass()">
              <mat-icon>fitness_center</mat-icon>
              <span>Create Class</span>
            </button>
            <button mat-menu-item (click)="goToCreateEvent()">
              <mat-icon>event</mat-icon>
              <span>Create Event</span>
            </button>
          </mat-menu>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feed-dashboard {
      max-width: 800px;
      margin: 0 auto;
      padding: 24px;
    }

    .feed-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
      
      h2 {
        margin: 0;
        font-size: 2rem;
        font-weight: 600;
        color: var(--text-color);
      }

      button {
        mat-icon {
          margin-right: 8px;
        }
      }
    }

    .feed-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .feed-card {
      background: var(--bg-color);
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      &:hover {
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
        transform: translateY(-2px);
      }

      mat-card-header {
        padding: 20px 20px 16px;
      }

      mat-card-content {
        padding: 0 20px 16px;
      }

      mat-card-actions {
        padding: 12px 20px;
        display: flex;
        gap: 8px;

        button {
          mat-icon {
            margin-right: 4px;
            font-size: 18px;
            width: 18px;
            height: 18px;
          }
        }
      }
    }

    .feed-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      &.class-avatar {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
      }

      &.announcement-avatar {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        color: white;
      }

      &.event-avatar {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
        color: #1a1a1a;
      }

      mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
      }
    }

    .feed-title {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-color);
    }

    .invite-chip {
      margin-left: 12px;
      height: 24px;
      font-size: 0.75rem;

      mat-icon {
        font-size: 14px;
        width: 14px;
        height: 14px;
        margin-right: 4px;
      }
    }

    .type-chip {
      margin-left: 12px;
      height: 24px;
      font-size: 0.75rem;

      mat-icon {
        font-size: 14px;
        width: 14px;
        height: 14px;
        margin-right: 4px;
      }

      &.online-chip {
        background-color: #e3f2fd;
        color: #1565c0;
      }

      &.remote-chip {
        background-color: #f3e5f5;
        color: #7b1fa2;
      }

      &.event-chip {
        background-color: #e0f2f1;
        color: #00695c;
      }
    }

    .time-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      vertical-align: middle;
      margin-right: 4px;
    }

    .feed-description {
      color: var(--text-color);
      line-height: 1.6;
      margin: 0 0 16px;
    }

    .feed-meta {
      display: flex;
      gap: 24px;
      flex-wrap: wrap;

      .meta-item {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--text-muted);
        font-size: 0.9rem;

        mat-icon {
          font-size: 18px;
          width: 18px;
          height: 18px;
        }
      }
    }

    .empty-feed {
      text-align: center;
      padding: 80px 24px;
      color: var(--text-muted);

      mat-icon {
        font-size: 80px;
        width: 80px;
        height: 80px;
        opacity: 0.3;
        margin-bottom: 16px;
      }

      h3 {
        font-size: 1.5rem;
        margin: 16px 0 8px;
        color: var(--text-color);
      }

      p {
        margin-bottom: 24px;
      }

      button mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        margin-right: 8px;
      }
    }

    .announcement-card {
      border-left: 4px solid #f5576c;
    }
  `]
})
export class TeacherDashboard implements OnInit {
  private classService = inject(ClassService);
  private eventService = inject(EventService); // Inject EventService
  private authService = inject(AuthService);
  private router = inject(Router);

  feedItems: FeedItem[] = [];
  now = new Date();

  ngOnInit() {
    this.loadFeed();
  }

  loadFeed() {
    const username = this.authService.username();
    if (!username) return;

    forkJoin({
      classes: this.classService.getInstructorClasses(username),
      events: this.eventService.getEventsByOrganizer(username)
    }).subscribe({
      next: (results) => {
        const { classes, events } = results;

        // Convert classes to feed items
        const classFeedItems: FeedItem[] = classes.map((cls: any) => ({
          type: 'class',
          timestamp: new Date(cls.startTime),
          data: cls
        }));

        // Convert events to feed items
        const eventFeedItems: FeedItem[] = events.map((evt: any) => ({
          type: 'event',
          timestamp: new Date(evt.startTime),
          data: evt
        }));

        let allItems = [...classFeedItems, ...eventFeedItems];

        // Add a welcome announcement if nothing exists
        if (allItems.length === 0) {
          allItems.push({
            type: 'announcement',
            timestamp: new Date(),
            data: {
              title: 'Welcome to Yuj Academy!',
              message: 'Start your journey by creating your first class or event. Share your knowledge and connect with students around the world.'
            }
          });
        }

        // Sort by timestamp (most recent first)
        this.feedItems = allItems.sort((a, b) =>
          b.timestamp.getTime() - a.timestamp.getTime()
        );
      },
      error: (err: any) => console.error('Failed to load feed', err)
    });
  }

  getTimeUntil(date: Date): string {
    const now = new Date();
    const diff = new Date(date).getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) {
      return `Starts in ${days} day${days > 1 ? 's' : ''}`;
    } else if (hours > 0) {
      return `Starts in ${hours} hour${hours > 1 ? 's' : ''}`;
    } else {
      return 'Starting soon';
    }
  }

  goToClass(classId: number) {
    this.router.navigate(['/dashboard/class', classId]);
  }

  goToCreateClass() {
    this.router.navigate(['/dashboard/create-class']);
  }

  goToCreateEvent() {
    this.router.navigate(['/dashboard/create-event']);
  }
}
