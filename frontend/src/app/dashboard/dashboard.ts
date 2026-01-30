import { Component, inject, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../auth.service';
import { SchoolService } from '../school.service';
import { ClassService } from '../class.service';
import { DataRefreshService } from '../data-refresh.service';
import { TeacherDashboard } from './teacher-dashboard';
import { StudentDashboard } from './student-dashboard';
import { PractitionerDashboard } from './practitioner-dashboard';
import { CreateSchoolDialog } from './create-school-dialog/create-school-dialog';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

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
export class Dashboard implements OnInit, OnDestroy {
  public authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private dialog = inject(MatDialog);
  private schoolService = inject(SchoolService);
  private classService = inject(ClassService);
  private refreshService = inject(DataRefreshService);

  mySchools: any[] = [];
  myClasses: any[] = [];
  private subscriptions = new Subscription();

  ngOnInit() {
    this.loadData();

    // Listen for query params to reload data
    this.subscriptions.add(
      this.route.queryParams.subscribe(params => {
        if (params['reload']) {
          if (params['reload'] === 'schools') {
            this.loadSchools();
          } else if (params['reload'] === 'classes') {
            this.loadClasses();
          }
          // Clear the query param
          this.router.navigate([], {
            queryParams: {},
            queryParamsHandling: 'merge'
          });
        }
      })
    );

    // Listen for refresh events from other components
    this.subscriptions.add(
      this.refreshService.classesRefresh$.subscribe(() => {
        this.loadClasses();
      })
    );

    this.subscriptions.add(
      this.refreshService.schoolsRefresh$.subscribe(() => {
        this.loadSchools();
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  loadData() {
    const username = this.authService.username();
    const role = this.authService.userRole();

    if (username) {
      // Load schools for teachers
      if (role === 'TEACHER') {
        this.loadSchools();
        this.loadClasses();
      } else {
        this.loadClasses();
      }
    }
  }

  loadSchools() {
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

  loadClasses() {
    const username = this.authService.username();
    const role = this.authService.userRole();

    if (username) {
      if (role === 'TEACHER') {
        // Load classes taught by teacher
        this.classService.getInstructorClasses(username).subscribe({
          next: (classes) => {
            this.myClasses = classes;
          },
          error: (err) => console.error('Error fetching classes', err)
        });
      } else {
        // Load classes joined by student/practitioner
        this.classService.getParticipantClasses(username).subscribe({
          next: (classes) => {
            console.log('Participant classes received:', classes);
            // Filter to only upcoming classes and sort by start time
            const now = new Date();
            this.myClasses = classes
              .filter(cls => new Date(cls.startTime) > now)
              .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
            console.log('Filtered upcoming classes:', this.myClasses);
          },
          error: (err) => console.error('Error fetching classes', err)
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