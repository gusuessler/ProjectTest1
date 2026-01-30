import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { trigger, state, style, animate, transition } from '@angular/animations';

@Component({
    selector: 'app-map-info-box',
    standalone: true,
    imports: [CommonModule, MatButtonModule, MatIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    animations: [
        trigger('slideInOut', [
            state('desktop', style({ transform: 'translateX(0)', opacity: 1, boxShadow: '-2px 0 8px rgba(0,0,0,0.1)' })),
            state('mobile', style({ transform: 'translateY(0)', opacity: 1, boxShadow: '0 -2px 8px rgba(0,0,0,0.1)' })),
            state('hidden-desktop', style({ transform: 'translateX(100%)', opacity: 0 })),
            state('hidden-mobile', style({ transform: 'translateY(100%)', opacity: 0 })),

            transition('* => desktop', animate('300ms ease-out')),
            transition('* => mobile', animate('300ms ease-out')),
            transition('desktop => hidden-desktop', animate('200ms ease-in')),
            transition('mobile => hidden-mobile', animate('200ms ease-in'))
        ])
    ],
    template: `
    <div class="info-box-container" 
         [class.mobile-view]="isMobile"
         [@slideInOut]="animationState">
         
      <div class="header">
        <span class="type-badge" [class.school]="data?.type === 'school'" [class.class]="data?.type === 'class'">
          {{ (data?.type === 'school' ? 'Yoga School' : 'Class') | uppercase }}
        </span>
        <button mat-icon-button (click)="close.emit()">
            <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="content" *ngIf="data">
        <h2>{{ data.name || data.title }}</h2>
        
        <div class="detail-row" *ngIf="data.address">
            <mat-icon>location_on</mat-icon>
            <span>{{ data.address }}</span>
        </div>

        <div class="detail-row" *ngIf="data.startTime">
             <mat-icon>event</mat-icon>
             <span>{{ data.startTime | date:'medium' }}</span>
        </div>

        <div class="actions">
            <button mat-flat-button color="primary" class="action-btn">View Profile</button>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .info-box-container {
      position: absolute;
      background: white;
      z-index: 1000;
      padding: 24px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
    }

    /* Desktop Styles (Side Panel) */
    :host:not(.mobile-host) .info-box-container:not(.mobile-view) {
      top: 0;
      right: 0;
      bottom: 0;
      width: 350px;
      height: 100%;
      border-left: 1px solid #eee;
    }

    /* Mobile Styles (Bottom Sheet) */
    .info-box-container.mobile-view {
      bottom: 0;
      left: 0;
      right: 0;
      width: 100%;
      height: auto;
      max-height: 50vh;
      border-top-left-radius: 16px;
      border-top-right-radius: 16px;
      box-shadow: 0 -4px 12px rgba(0,0,0,0.15);
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .type-badge {
      font-size: 10px;
      font-weight: bold;
      letter-spacing: 1px;
      padding: 4px 8px;
      border-radius: 4px;
      background: #eee;
      color: #666;
    }
    .type-badge.school { background: #f3e5f5; color: #7b1fa2; }
    .type-badge.class { background: #e8f5e9; color: #2e7d32; }

    h2 { margin: 0 0 16px 0; font-size: 20px; color: #333; }

    .detail-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
      color: #555;
    }

    .detail-row mat-icon { font-size: 20px; width: 20px; height: 20px; color: #777; }

    .actions { margin-top: 24px; }
    .action-btn { width: 100%; }
  `]
})
export class MapInfoBox {
    @Input() data: any = null;
    @Input() isMobile = false;
    @Output() close = new EventEmitter<void>();

    get animationState() {
        if (!this.data) return this.isMobile ? 'hidden-mobile' : 'hidden-desktop';
        return this.isMobile ? 'mobile' : 'desktop';
    }
}
