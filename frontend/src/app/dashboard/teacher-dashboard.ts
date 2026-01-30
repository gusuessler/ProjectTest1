import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { ClassService } from '../class.service';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule],
  template: `
    <div class="teacher-dashboard">
      <div class="header">
        <h3>My Classes</h3>
        <div class="actions">
            <button mat-raised-button color="primary" (click)="goToCreateClass()">Create Class</button>
        </div>
      </div>
      
      <div class="class-grid">
        <mat-card class="class-card" *ngFor="let yogaClass of classes">
          <mat-card-header>
            <mat-card-title>{{ yogaClass.title }}</mat-card-title>
            <mat-card-subtitle>{{ yogaClass.startTime | date:'short' }} ({{ yogaClass.durationMinutes }} min)</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>{{ yogaClass.description }}</p>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button (click)="goToClass(yogaClass.id)">Manage</button>
          </mat-card-actions>
        </mat-card>

        <p *ngIf="classes.length === 0">No classes found. Create one to get started!</p>
      </div>
    </div>
  `,
  styles: [`
    .teacher-dashboard { padding: 20px; }
    .header { 
      display: flex; 
      justify-content: space-between; 
      align-items: center; 
      margin-bottom: 20px; 
    }
    .class-grid { display: grid; gap: 20px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
  `]
})
export class TeacherDashboard implements OnInit {
  private classService = inject(ClassService);
  private authService = inject(AuthService);
  private router = inject(Router);

  classes: any[] = [];

  ngOnInit() {
    this.loadClasses();
  }

  loadClasses() {
    const username = this.authService.username();
    if (username) {
      this.classService.getInstructorClasses(username).subscribe({
        next: (data) => this.classes = data,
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
