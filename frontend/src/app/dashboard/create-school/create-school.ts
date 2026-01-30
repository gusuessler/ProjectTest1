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
        <mat-card-header>
          <mat-card-title>Create New School</mat-card-title>
          <mat-card-subtitle>Establish your digital dojo</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <form class="create-form">
            <div class="form-section">
              <h3>Basic Information</h3>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>School Name</mat-label>
                <input matInput [(ngModel)]="school.name" name="name" required placeholder="e.g. Lotus Sanctuary">
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Website</mat-label>
                <input matInput [(ngModel)]="school.website" name="website" placeholder="https://...">
              </mat-form-field>
              
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Description</mat-label>
                <textarea matInput [(ngModel)]="school.description" name="description" rows="3" placeholder="Tell us about your school..."></textarea>
              </mat-form-field>
            </div>

            <div class="form-section">
              <h3>Location</h3>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Address Search</mat-label>
                <input matInput [formControl]="addressControl" [matAutocomplete]="auto" placeholder="Start typing address...">
                <mat-autocomplete #auto="matAutocomplete" (optionSelected)="onAddressSelected($event)">
                    <mat-option *ngFor="let option of filteredAddresses | async" [value]="option">
                        {{ option.display_name }}
                    </mat-option>
                </mat-autocomplete>
                <mat-icon matSuffix>search</mat-icon>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Selected Address</mat-label>
                <input matInput [(ngModel)]="school.address" name="address" required readonly>
              </mat-form-field>


            </div>

            <div class="form-section">
              <h3>Media & Branding</h3>
              
              <div class="file-upload-container">
                <label class="file-label">
                  <mat-icon>add_photo_alternate</mat-icon>
                  <span>Upload Cover Image</span>
                  <input type="file" (change)="onFileSelected($event)" accept="image/*" hidden>
                </label>
                <div *ngIf="selectedFileName" class="selected-file">
                   Selected: {{ selectedFileName }}
                </div>
              </div>

               <div class="file-upload-container">
                <label class="file-label">
                  <mat-icon>video_library</mat-icon>
                  <span>Upload Intro Video</span>
                  <input type="file" (change)="onVideoSelected($event)" accept="video/*" hidden>
                </label>
                 <div *ngIf="selectedVideoName" class="selected-file">
                   Selected: {{ selectedVideoName }}
                </div>
              </div>
            </div>

          </form>
        </mat-card-content>
        
        <mat-card-actions align="end">
          <button mat-button (click)="cancel()">Cancel</button>
          <button mat-raised-button color="primary" (click)="saveSchool()" [disabled]="!isValid()">Create School</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .create-page-container {
      padding: 40px;
      display: flex;
      justify-content: center;
      background-color: #f8f9fa; /* Light background */
      min-height: calc(100vh - 64px);
    }
    .create-card {
      width: 100%;
      max-width: 800px;
      padding: 20px;
    }
    .create-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
      margin-top: 20px;
    }
    .form-section h3 {
      margin-bottom: 16px;
      color: #333;
      border-bottom: 1px solid #eee;
      padding-bottom: 8px;
    }
    .full-width { width: 100%; }
    .row { display: flex; gap: 16px; }
    .half-width { flex: 1; }
    
    .file-upload-container {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 20px;
      text-align: center;
      cursor: pointer;
      margin-bottom: 16px;
      transition: background 0.3s;
    }
    .file-upload-container:hover {
      background-color: #fafafa;
      border-color: #3f51b5;
    }
    .file-label {
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      color: #666;
    }
    .file-label mat-icon { font-size: 32px; width: 32px; height: 32px; margin-bottom: 8px; }
    .selected-file { margin-top: 8px; font-size: 0.9em; color: #3f51b5; }
  `]
})
export class CreateSchoolComponent implements OnInit {
  private router = inject(Router);
  private schoolService: SchoolService = inject(SchoolService);
  private authService: AuthService = inject(AuthService);
  private geocodingService = inject(GeocodingService);

  school = {
    name: '',
    address: '',
    latitude: null,
    longitude: null,
    website: '',
    description: ''
  };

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
        // Note: Currently handling as JSON. Future update should handle FormData for file uploads.
        const schoolData = { ...this.school };
        this.schoolService.createSchool(schoolData, username).subscribe({
          next: () => {
            this.router.navigate(['/dashboard']);
          },
          error: (err) => console.error('Error creating school', err)
        });
      }
    }
  }
}
