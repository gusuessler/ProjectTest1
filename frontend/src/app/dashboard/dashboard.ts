import { Component, inject, computed, OnInit, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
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
import { ThemeService } from '../theme.service';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SearchService, SearchResultDTO } from './search.service';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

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
    MatSlideToggleModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatListModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class Dashboard implements OnInit, OnDestroy {
  public authService = inject(AuthService);
  public themeService = inject(ThemeService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private dialog = inject(MatDialog);
  private schoolService = inject(SchoolService);
  private classService = inject(ClassService);
  private refreshService = inject(DataRefreshService);
  private searchService = inject(SearchService);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  mySchools: any[] = [];
  myClasses: any[] = [];
  private subscriptions = new Subscription();

  // Search
  isSearchOpen = false;
  searchQuery = '';
  searchResults: SearchResultDTO | null = null;
  isSearching = false;
  private searchFocused = false;
  private searchHovered = false;
  private closeTimeout: any;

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
    if (this.closeTimeout) clearTimeout(this.closeTimeout);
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
            // Filter to only upcoming classes and sort by start time
            const now = new Date();
            this.myClasses = classes
              .filter(cls => new Date(cls.startTime) > now)
              .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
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

  // Search Methods
  toggleSearch() {
    this.isSearchOpen = !this.isSearchOpen;
    if (this.isSearchOpen) {
      setTimeout(() => document.getElementById('global-search-input')?.focus(), 100);
    } else {
      this.searchQuery = '';
      this.searchResults = null;
    }
  }

  onButtonHover() {
    if (!this.isSearchOpen) {
      this.isSearchOpen = true;
      setTimeout(() => document.getElementById('global-search-input')?.focus(), 150);
    }
  }

  onSearchHover() {
    this.searchHovered = true;
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
      this.closeTimeout = null;
    }
  }

  onSearchLeave() {
    this.searchHovered = false;
    this.scheduleClose();
  }

  onSearchFocus() {
    this.searchFocused = true;
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
      this.closeTimeout = null;
    }
  }

  onSearchBlur() {
    this.searchFocused = false;
    this.scheduleClose();
  }

  private scheduleClose() {
    // Only close if not focused and not hovered
    if (!this.searchFocused && !this.searchHovered) {
      this.closeTimeout = setTimeout(() => {
        if (!this.searchFocused && !this.searchHovered) {
          this.isSearchOpen = false;
          this.searchQuery = '';
          this.searchResults = null;
        }
      }, 300);
    }
  }

  clearSearch() {
    this.searchQuery = '';
    this.searchResults = null;
    this.onSearch();
    setTimeout(() => document.getElementById('global-search-input')?.focus(), 50);
  }

  onSearch() {
    if (!this.searchQuery.trim()) {
      this.ngZone.run(() => {
        this.searchResults = null;
        this.cdr.detectChanges();
      });
      return;
    }

    this.ngZone.run(() => {
      this.isSearching = true;
      this.cdr.detectChanges();
    });

    this.searchService.search(this.searchQuery).subscribe({
      next: (results) => {
        this.ngZone.run(() => {
          this.searchResults = results;
          this.isSearching = false;
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('Search failed', err);
        this.ngZone.run(() => {
          this.isSearching = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  get hasResults(): boolean {
    if (!this.searchResults) return false;
    return (this.searchResults.users?.length > 0 ||
      this.searchResults.schools?.length > 0 ||
      this.searchResults.classes?.length > 0 ||
      this.searchResults.lineages?.length > 0);
  }

  navigateResult(type: 'user' | 'school' | 'class' | 'lineage', item: any) {
    this.isSearchOpen = false;
    this.searchQuery = '';
    this.searchResults = null;

    switch (type) {
      case 'user':
        this.router.navigate(['/dashboard/profile', item.username]);
        break;
      case 'school':
        this.router.navigate(['/dashboard/school', item.id]);
        break;
      case 'class':
        this.router.navigate(['/dashboard/class', item.id]);
        break;
      case 'lineage':
        // No lineage detail page yet, just close
        break;
    }
  }
}