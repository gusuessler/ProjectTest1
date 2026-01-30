import { Component, inject, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';
import { SchoolService } from '../school.service';
import { TeacherDashboard } from './teacher-dashboard';
import { StudentDashboard } from './student-dashboard';
import { PractitionerDashboard } from './practitioner-dashboard';
import { CreateSchoolDialog } from './create-school-dialog/create-school-dialog';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatCardModule,
    MatMenuModule,
    MatIconModule,
    MatDividerModule,
    TeacherDashboard,
    StudentDashboard,
    PractitionerDashboard
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class Dashboard implements OnInit {
  public authService = inject(AuthService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private schoolService = inject(SchoolService);

  mySchools: any[] = [];

  ngOnInit() {
    if (this.authService.userRole() === 'TEACHER') {
      const username = this.authService.username();
      if (username) {
        this.schoolService.getSchoolsByInstructor(username).subscribe({
          next: (schools) => {
            this.mySchools = schools;
          },
          error: (err) => console.error('Error fetching schools', err)
        });
      }
    }
  }

  logout() {
    this.authService.removeToken();
    this.router.navigate(['/login']);
  }

  openCreateSchoolDialog() {
    // Deprecated: using full page route /dashboard/create-school
  }

  // Hover logic for School Menu
  schoolTimeout: any;
  schoolMenuEnter() {
    if (this.schoolTimeout) clearTimeout(this.schoolTimeout);
  }
  schoolMenuLeave(trigger: any) {
    this.schoolTimeout = setTimeout(() => {
      trigger.closeMenu();
    }, 400); // Increased delay to allow moving to menu
  }

  // Hover logic for Profile Menu
  profileTimeout: any;
  profileMenuEnter() {
    if (this.profileTimeout) clearTimeout(this.profileTimeout);
  }
  profileMenuLeave(trigger: any) {
    this.profileTimeout = setTimeout(() => {
      trigger.closeMenu();
    }, 400);
  }

  // Hover logic for Classes Menu
  classTimeout: any;
  classMenuEnter() {
    if (this.classTimeout) clearTimeout(this.classTimeout);
  }
  classMenuLeave(trigger: any) {
    this.classTimeout = setTimeout(() => {
      trigger.closeMenu();
    }, 400);
  }
}