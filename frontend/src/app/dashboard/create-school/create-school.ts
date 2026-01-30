import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { Router } from '@angular/router';
import { SchoolService } from '../../school.service';
import { AuthService } from '../../auth.service';
import { DataRefreshService } from '../../data-refresh.service';
import { GeocodingService, GeocodingResult } from '../../geocoding.service';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-create-school',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatIconModule,
    MatAutocompleteModule
  ],
  template: `
    <div class="create-page-container">
      <mat-card class="create-card">
        <div class="card-header-image"></div>
        <mat-card-header>
          <div class="header-content">
            <mat-card-title>Create New School</mat-card-title>
            <mat-card-subtitle>Establish your digital dojo</mat-card-subtitle>
          </div>
        </mat-card-header>
        
        <mat-card-content>
          <form class="create-form">
            <div class="form-section">
              <h3>Basic Information</h3>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>School Name</mat-label>
                <input matInput [(ngModel)]="school.name" name="name" required placeholder="e.g. Lotus Sanctuary">
                <mat-icon matSuffix>school</mat-icon>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Website</mat-label>
                <input matInput [(ngModel)]="school.website" name="website" placeholder="https://...">
                <mat-icon matSuffix>language</mat-icon>
              </mat-form-field>
              
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Description</mat-label>
                <textarea matInput [(ngModel)]="school.description" name="description" rows="3" placeholder="Tell us about your school..."></textarea>
              </mat-form-field>
            </div>

            <div class="form-section">
              <h3>Location</h3>
              <mat-form-field appearance="outline" class="full-width search-field">
                <mat-label>Address Search</mat-label>
                <input matInput [formControl]="addressControl" [matAutocomplete]="auto" placeholder="Start typing address...">
                <mat-autocomplete #auto="matAutocomplete" (optionSelected)="onAddressSelected($event)">
                    <mat-option *ngFor="let option of filteredAddresses | async" [value]="option">
                        {{ option.display_name }}
                    </mat-option>
                </mat-autocomplete>
                <mat-icon matSuffix>search</mat-icon>
              </mat-form-field>

              <div *ngIf="school.address" class="selected-address-card">
                <mat-icon>location_on</mat-icon>
                <div class="address-details">
                    <span class="label">Selected Location</span>
                    <span class="value">{{ school.address }}</span>
                </div>
                <button mat-icon-button (click)="school.address = ''; school.latitude = null; school.longitude = null" title="Clear">
                    <mat-icon>close</mat-icon>
                </button>
              </div>
            </div>

            <div class="form-section">
              <h3>Media & Branding</h3>
              
              <div class="media-grid">
                <div class="file-upload-container" [class.has-file]="selectedFileName">
                    <label class="file-label">
                    <mat-icon>add_photo_alternate</mat-icon>
                    <span *ngIf="!selectedFileName">Upload Cover Image</span>
                    <span *ngIf="selectedFileName" class="file-name">{{ selectedFileName }}</span>
                    <input type="file" (change)="onFileSelected($event)" accept="image/*" hidden>
                    </label>
                </div>

                <div class="file-upload-container" [class.has-file]="selectedVideoName">
                    <label class="file-label">
                    <mat-icon>video_library</mat-icon>
                    <span *ngIf="!selectedVideoName">Upload Intro Video</span>
                    <span *ngIf="selectedVideoName" class="file-name">{{ selectedVideoName }}</span>
                    <input type="file" (change)="onVideoSelected($event)" accept="video/*" hidden>
                    </label>
                </div>
              </div>
            </div>

          </form>
        </mat-card-content>
        
        <mat-card-actions align="end">
          <button mat-button (click)="cancel()">Cancel</button>
          <button mat-raised-button color="primary" (click)="saveSchool()" [disabled]="!isValid() || isSaving">
            <span *ngIf="!isSaving">Create School</span>
            <mat-icon *ngIf="isSaving" class="spinning">sync</mat-icon>
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .create-page-container {
      padding: 40px 20px;
      display: flex;
      justify-content: center;
      background: var(--page-gradient);
      min-height: calc(100vh - 64px);
    }
    .create-card {
      width: 100%;
      max-width: 800px;
      padding: 0;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
      background-color: var(--menu-bg);
      color: var(--text-color);
    }
    
    /* Ensure action buttons (like Cancel) use theme text color */
    button[mat-button] { color: var(--text-color); }

    .card-header-image {
        height: 120px;
        background: var(--header-gradient);
        margin-bottom: -40px;
    }
    mat-card-header {
        position: relative;
        padding: 0 24px;
        margin-bottom: 24px;
    }
    .header-content {
        background: var(--menu-bg);
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        width: 100%;
    }
    mat-card-title { font-size: 1.5rem; color: var(--text-color); margin-bottom: 8px; }
    mat-card-subtitle { margin-bottom: 0; color: var(--icon-color); }

    mat-card-content { padding: 0 32px 32px; }

    .create-form {
      display: flex;
      flex-direction: column;
      gap: 32px;
      margin-top: 20px;
    }
    .form-section h3 {
      margin-bottom: 20px;
      color: var(--text-color);
      font-size: 1.1rem;
      border-left: 4px solid var(--icon-active);
      padding-left: 12px;
      font-weight: 500;
    }
    .full-width { width: 100%; }
    
    .media-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
    }
    @media (max-width: 600px) { .media-grid { grid-template-columns: 1fr; } }

    .file-upload-container {
      border: 2px dashed var(--border-color);
      border-radius: 12px;
      padding: 30px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      background: var(--menu-bg);
    }
    .file-upload-container:hover {
      background-color: var(--menu-hover-bg);
      border-color: var(--icon-active);
      transform: translateY(-2px);
    }
    .file-upload-container.has-file {
        border-style: solid;
        border-color: #4caf50;
        background-color: rgba(76, 175, 80, 0.1);
    }
    .file-label {
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      color: var(--icon-color);
    }
    .file-label mat-icon { font-size: 40px; width: 40px; height: 40px; margin-bottom: 12px; color: var(--icon-color); }
    .has-file .file-label mat-icon { color: #4caf50; }
    .file-name { font-weight: 500; color: var(--text-color); word-break: break-all; }

    .selected-address-card {
        display: flex;
        align-items: center;
        gap: 16px;
        background: var(--menu-hover-bg);
        padding: 12px 16px;
        border-radius: 8px;
        margin-top: -10px; /* Pull up closer to search */
        border: 1px solid var(--border-color);
    }
    .selected-address-card mat-icon { color: var(--icon-active); }
    .address-details { flex: 1; display: flex; flex-direction: column; }
    .address-details .label { font-size: 0.75rem; color: var(--icon-color); text-transform: uppercase; }
    .address-details .value { font-weight: 500; color: var(--icon-active); }
    
    mat-card-actions { 
        padding: 16px 24px; 
        background: var(--menu-bg);
        border-top: 1px solid var(--border-color);
    }
    
    .spinning {
        animation: spin 1s linear infinite;
    }
    @keyframes spin { 
        0% { transform: rotate(0deg); } 
        100% { transform: rotate(360deg); } 
    }
  `]
})
export class CreateSchoolComponent implements OnInit {
  private router = inject(Router);
  private schoolService: SchoolService = inject(SchoolService);
  private authService: AuthService = inject(AuthService);
  private geocodingService = inject(GeocodingService);
  private refreshService = inject(DataRefreshService);

  school = {
    name: '',
    address: '',
    latitude: null,
    longitude: null,
    website: '',
    description: ''
  };

  isSaving = false;


  selectedFileName: string | null = null;
  selectedVideoName: string | null = null;
  selectedFile: File | null = null;
  selectedVideo: File | null = null;

  addressControl = new FormControl();
  filteredAddresses: Observable<GeocodingResult[]> | undefined;

  ngOnInit() {
    this.filteredAddresses = this.addressControl.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      switchMap(value => {
        if (typeof value === 'string') {
          return this.geocodingService.searchAddress(value);
        }
        return of([]);
      })
    );
  }

  onAddressSelected(event: any) {
    const result: GeocodingResult = event.option.value;
    this.addressControl.setValue(result.display_name, { emitEvent: false }); // Show name in search box
    this.school.address = result.display_name;
    this.school.latitude = parseFloat(result.lat) as any;
    this.school.longitude = parseFloat(result.lon) as any;
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.selectedFileName = file.name;
    }
  }

  onVideoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedVideo = file;
      this.selectedVideoName = file.name;
    }
  }

  isValid() {
    return this.school.name && this.school.address && this.school.latitude !== null && this.school.longitude !== null;
  }

  cancel() {
    this.router.navigate(['/dashboard']);
  }

  saveSchool() {
    if (this.isValid()) {
      const username = this.authService.username();
      if (username) {
        this.isSaving = true;
        // Note: Currently handling as JSON. Future update should handle FormData for file uploads.
        const schoolData = { ...this.school };
        this.schoolService.createSchool(schoolData, username).subscribe({
          next: () => {
            this.isSaving = false;
            // Trigger dashboard refresh
            this.refreshService.triggerSchoolsRefresh();
            // Navigate to dashboard
            this.router.navigate(['/dashboard']);
          },
          error: (err) => {
            console.error('Error creating school', err);
            this.isSaving = false;
          }
        });
      }
    }
  }
}
