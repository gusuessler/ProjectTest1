import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { ClassService } from '../class.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule],
  template: `
    <div class="student-dashboard">
      <h3>Find Your Practice</h3>
      
      <div class="search-section">
        <p>Search for known teachers or browse latest classes:</p>
      </div>

      <div class="recommendations">
        <h4>Available Classes</h4>
        <div class="course-list">
          <mat-card class="course-card" *ngFor="let yogaClass of classes">
            <mat-card-header>
              <mat-card-title>{{ yogaClass.title }}</mat-card-title>
              <mat-card-subtitle>with {{ yogaClass.instructor?.username }} • {{ yogaClass.startTime | date:'medium' }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <p>{{ yogaClass.description }}</p>
              <p><small>{{ yogaClass.durationMinutes }} mins</small></p>
            </mat-card-content>
            <mat-card-actions>
              <button mat-button color="primary" (click)="goToClass(yogaClass.id)">Join Class</button>
            </mat-card-actions>
          </mat-card>

          <p *ngIf="classes.length === 0">No available classes found.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .student-dashboard { padding: 20px; }
    .course-list { display: grid; gap: 20px; margin-top: 15px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
  `]
})
export class StudentDashboard implements OnInit {
  private classService = inject(ClassService);
  private router = inject(Router);
  classes: any[] = [];

  ngOnInit() {
    this.classService.getClasses().subscribe({
      next: (data) => this.classes = data,
      error: (err) => console.error('Error fetching classes', err)
    });
  }

  goToClass(id: number) {
    this.router.navigate(['/dashboard/class', id]);
  }
}
