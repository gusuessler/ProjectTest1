import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-school-map-card',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="school-card">
      <div class="card-header">
        <span class="role-badge" 
              [class.teacher]="data?.type === 'school'" 
              [class.student]="data?.type === 'class'">
          {{ (data?.type === 'school' ? 'TEACHER' : 'STUDENT') | uppercase }}
        </span>
        <button mat-icon-button (click)="close.emit()" class="close-btn">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="card-body">
        <h3>{{ data?.name || data?.title }}</h3>
        
        <div class="info-row">
          <mat-icon class="small-icon">location_on</mat-icon>
          <span class="info-text">{{ data?.address || (data?.startTime | date:'short') }}</span>
        </div>

        <p class="description" *ngIf="data?.description">
          {{ data?.description }}
        </p>
      </div>

      <div class="card-actions">
        <button mat-flat-button color="primary" class="action-btn">
          Connect
        </button>
        <button mat-stroked-button class="action-btn">
          View Profile
        </button>
      </div>
    </div>
  `,
  styles: [`
    .school-card {
      width: 280px;
      padding: 16px;
      background: var(--menu-bg);
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15);
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .role-badge {
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .role-badge.teacher { background-color: #E3F2FD; color: #1976D2; }
    .role-badge.student { background-color: #E8F5E9; color: #388E3C; }

    .close-btn {
      width: 24px;
      height: 24px;
      line-height: 24px;
      padding: 0;
      min-width: 0;
    }
    .close-btn mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--icon-color); }

    h3 {
      margin: 0 0 8px 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--text-color);
    }

    .info-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 12px;
      color: var(--icon-color);
    }

    .small-icon { font-size: 16px; width: 16px; height: 16px; }
    .info-text { font-size: 13px; }

    .description {
      margin: 0 0 16px 0;
      font-size: 13px;
      color: var(--text-color);
      line-height: 1.4;
    }

    .card-actions {
      display: flex;
      gap: 8px;
    }

    .action-btn {
      flex: 1;
      font-size: 12px;
      border-radius: 8px;
    }
  `]
})
export class SchoolMapCardComponent {
  @Input() data: any;
  @Output() close = new EventEmitter<void>();
}
