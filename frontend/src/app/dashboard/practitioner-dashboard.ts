import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-practitioner-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="practitioner-feed">
      <h3>Community Feed</h3>
      <p>Connect with your fellow practitioners.</p>
      <!-- Placeholder for feed -->
      <div class="feed-item">
        <p><strong>Upcoming Event:</strong> Full Moon Meditation</p>
      </div>
    </div>
  `,
    styles: [`
    .practitioner-feed { padding: 20px; }
    .feed-item { 
      background: #fff; 
      padding: 15px; 
      border-radius: 8px; 
      margin-top: 10px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }
  `]
})
export class PractitionerDashboard { }
