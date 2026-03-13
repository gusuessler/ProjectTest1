import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Router } from '@angular/router';
import { ClassService } from '../../class.service';
import { SchoolService } from '../../school.service';
import { AuthService } from '../../auth.service';
import { DataRefreshService } from '../../data-refresh.service';
import { GeocodingService, GeocodingResult } from '../../geocoding.service';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-create-class',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
    MatIconModule,
    MatAutocompleteModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  template: `
    <div class="create-page-container">
      <mat-card class="create-card">
        <mat-card-header>
          <mat-card-title>Create New Class</mat-card-title>
          <mat-card-subtitle>Share your practice with the world</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="classForm" class="create-form">
            
            <div class="form-section">
              <h3>Class Details</h3>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Class Title</mat-label>
                <input matInput formControlName="title" placeholder="e.g. Sunset Vinyasa Flow">
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="description" rows="3" placeholder="Describe the flow, intensity, and focus..."></textarea>
              </mat-form-field>
              
              <div class="row">
                 <mat-form-field appearance="outline" class="half-width">
                    <mat-label>Date</mat-label>
                    <input matInput [matDatepicker]="picker" formControlName="startDate">
                    <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                    <mat-datepicker #picker></mat-datepicker>
                 </mat-form-field>

                 <mat-form-field appearance="outline" class="half-width">
                    <mat-label>Time</mat-label>
                    <mat-select formControlName="time">
                        <mat-option *ngFor="let t of timeOptions" [value]="t">{{ t }}</mat-option>
                    </mat-select>
                 </mat-form-field>

                 <mat-form-field appearance="outline" class="half-width">
                    <mat-label>Duration</mat-label>
                    <mat-select formControlName="durationMinutes">
                        <mat-option [value]="15">15 min</mat-option>
                        <mat-option [value]="30">30 min</mat-option>
                        <mat-option [value]="45">45 min</mat-option>
                        <mat-option [value]="60">60 min (1 hr)</mat-option>
                        <mat-option [value]="75">75 min (1 hr 15m)</mat-option>
                        <mat-option [value]="90">90 min (1 hr 30m)</mat-option>
                        <mat-option [value]="120">120 min (2 hrs)</mat-option>
                    </mat-select>
                 </mat-form-field>
              </div>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Class Type</mat-label>
                <mat-select formControlName="classType" (selectionChange)="onClassTypeChange($event)">
                  <mat-option value="IN_PERSON">
                    <mat-icon class="option-icon">place</mat-icon> In-Person
                  </mat-option>
                  <mat-option value="ONLINE">
                    <mat-icon class="option-icon">videocam</mat-icon> Online (Live)
                  </mat-option>
                  <mat-option value="REMOTE">
                    <mat-icon class="option-icon">cloud</mat-icon> Remote (Recorded/Async)
                  </mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width" *ngIf="classForm.get('classType')?.value !== 'IN_PERSON'">
                <mat-label>Meeting Link</mat-label>
                <input matInput formControlName="meetingLink" placeholder="https://zoom.us/j/...">
                <mat-icon matSuffix>link</mat-icon>
              </mat-form-field>
            </div>

            <div class="form-section" *ngIf="classForm.get('classType')?.value === 'IN_PERSON'">
              <h3>Location & Venue</h3>
              <p class="section-hint">Select a school you are registered with, or search for a custom location.</p>
              
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Host School</mat-label>
                <mat-select formControlName="schoolId" (selectionChange)="onSchoolSelected($event)">
                  <mat-option [value]="null">-- Custom Location --</mat-option>
                  <mat-option *ngFor="let school of schools" [value]="school.id">
                    {{ school.name }}
                  </mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width search-field">
                <mat-label>Address / Location Note</mat-label>
                <input matInput formControlName="location" [matAutocomplete]="auto" placeholder="Start typing address...">
                <mat-autocomplete #auto="matAutocomplete" (optionSelected)="onAddressSelected($event)">
                    <mat-option *ngFor="let option of filteredAddresses | async" [value]="option">
                        {{ option.display_name }}
                    </mat-option>
                </mat-autocomplete>
                <mat-icon matSuffix>search</mat-icon>
              </mat-form-field>

              <!-- Hidden inputs for logic, but visible for debugging if needed (or just relied on internal form state) -->
              <!-- We'll just rely on form state -->

            </div>

            <div class="form-section">
              <h3>Media</h3>
               <div class="file-upload-container">
                <label class="file-label">
                  <mat-icon>add_photo_alternate</mat-icon>
                  <span>Upload Class Image</span>
                  <input type="file" (change)="onFileSelected($event)" accept="image/*" hidden>
                </label>
                <div *ngIf="selectedFileName" class="selected-file">
                   Selected: {{ selectedFileName }}
                </div>
              </div>
            </div>

            <div class="form-section">
                <h3>Visibility</h3>
                <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Who can join?</mat-label>
                    <mat-select formControlName="inviteOnly">
                        <mat-option [value]="false">
                            <mat-icon class="option-icon">public</mat-icon> Open to Everyone
                        </mat-option>
                        <mat-option [value]="true">
                            <mat-icon class="option-icon">lock</mat-icon> Invite Only
                        </mat-option>
                    </mat-select>
                </mat-form-field>
                <p class="section-hint" *ngIf="classForm.get('inviteOnly')?.value">
                    <mat-icon inline>info</mat-icon> This class will not appear in public search results. You must share the link with students directly.
                </p>
            </div>

          </form>
        </mat-card-content>

        <mat-card-actions align="end">
            <button mat-button (click)="cancel()">Cancel</button>
            <button mat-raised-button color="primary" (click)="onSubmit()" [disabled]="classForm.invalid">Publish Class</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    mat-card-subtitle { color: var(--icon-color); }
    /* Ensure default buttons (like Cancel) use theme text color, unlike raised primary buttons */
    button[mat-button] { color: var(--text-color); }
    
    .create-page-container {
      padding: 40px;
      display: flex;
      justify-content: center;
      background: var(--page-gradient);
      min-height: calc(100vh - 64px);
    }
    .create-card {
      width: 100%;
      max-width: 800px;
      padding: 24px;
    }
    .create-form {
      display: flex;
      flex-direction: column;
      gap: 32px;
      margin-top: 24px;
    }
    .form-section h3 {
      margin-bottom: 16px;
      color: var(--text-color);
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 8px;
    }
    .section-hint {
        color: var(--icon-color);
        margin-bottom: 16px;
        font-size: 0.9em;
    }
    .full-width { width: 100%; }
    .row { display: flex; gap: 16px; }
    .half-width { flex: 1; }

    .file-upload-container {
      border: 2px dashed var(--border-color);
      border-radius: 8px;
      padding: 20px;
      text-align: center;
      cursor: pointer;
      transition: background 0.3s;
      color: var(--text-color);
    }
    .file-upload-container:hover {
      background-color: var(--menu-hover-bg);
      border-color: var(--icon-active);
    }
    .file-label {
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      color: var(--icon-color);
    }
    .file-label mat-icon { font-size: 32px; width: 32px; height: 32px; margin-bottom: 8px; }
    .selected-file { margin-top: 8px; font-size: 0.9em; color: var(--icon-active); }
  `]
})
export class CreateClassComponent implements OnInit {
  private fb = inject(FormBuilder);
  private classService = inject(ClassService);
  private schoolService = inject(SchoolService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private geocodingService = inject(GeocodingService);
  private refreshService = inject(DataRefreshService);

  schools: any[] = [];
  selectedFileName: string | null = null;
  filteredAddresses: Observable<GeocodingResult[]> | undefined;
  timeOptions = this.generateTimeOptions();

  private generateTimeOptions(): string[] {
    const times = [];
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 15) {
        const hour = h.toString().padStart(2, '0');
        const minute = m.toString().padStart(2, '0');
        times.push(`${hour}:${minute}`);
      }
    }
    return times;
  }

  classForm = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    startDate: ['', Validators.required],
    time: ['', Validators.required],
    durationMinutes: [60, [Validators.required, Validators.min(15)]],
    classType: ['IN_PERSON', Validators.required],
    meetingLink: [''],
    schoolId: [null],
    location: [''],
    latitude: [null],
    longitude: [null],
    inviteOnly: [false]
  });

  ngOnInit() {
    const username = this.authService.username();
    if (username) {
      this.schoolService.getSchoolsByInstructor(username).subscribe({
        next: (data) => this.schools = data,
        error: (err) => console.error('Failed to load schools', err)
      });
    }

    this.filteredAddresses = this.classForm.get('location')!.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      switchMap(value => {
        if (typeof value === 'string' && value.length > 3) {
          return this.geocodingService.searchAddress(value);
        }
        return of([]);
      })
    );
  }

  onAddressSelected(event: any) {
    const result: GeocodingResult = event.option.value;
    this.classForm.patchValue({
      location: result.display_name,
      latitude: parseFloat(result.lat) as any,
      longitude: parseFloat(result.lon) as any
    }, { emitEvent: false });
  }

  onSchoolSelected(event: any) {
    const schoolId = event.value;
    if (schoolId) {
      const school = this.schools.find(s => s.id === schoolId);
      if (school) {
        this.classForm.patchValue({
          location: school.address,
          latitude: school.latitude,
          longitude: school.longitude
        });
      }
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFileName = file.name;
    }
  }

  onClassTypeChange(event: any) {
    const classType = event.value;
    const meetingLinkControl = this.classForm.get('meetingLink');

    if (classType !== 'IN_PERSON') {
      // Make meeting link required for online/remote classes
      meetingLinkControl?.setValidators([Validators.required]);
    } else {
      // Clear meeting link requirement for in-person classes
      meetingLinkControl?.clearValidators();
      meetingLinkControl?.setValue('');
    }
    meetingLinkControl?.updateValueAndValidity();
  }

  cancel() {
    this.router.navigate(['/dashboard']);
  }

  onSubmit() {
    if (this.classForm.valid) {
      const formValue = this.classForm.value;
      const username = this.authService.username();

      // Combine Date and Time into 'startTime'
      const date = new Date(formValue.startDate!);
      const timeParts = formValue.time!.split(':');
      date.setHours(parseInt(timeParts[0], 10), parseInt(timeParts[1], 10), 0);

      // Adjust for timezone offset to send correct ISO string or local time
      // Spring Boot backend likely expects ISO string.
      // However, typical datetime-local sends 'YYYY-MM-DDTHH:mm'.
      // Let's format manually to 'YYYY-MM-DDTHH:mm:00' to be safe and consistent with previous implementation.
      const year = date.getFullYear();
      const month = ('0' + (date.getMonth() + 1)).slice(-2);
      const day = ('0' + date.getDate()).slice(-2);
      const hours = ('0' + date.getHours()).slice(-2);
      const minutes = ('0' + date.getMinutes()).slice(-2);
      const formattedStartTime = `${year}-${month}-${day}T${hours}:${minutes}:00`;

      const payload = {
        title: formValue.title,
        description: formValue.description,
        startTime: formattedStartTime, // Combined start time
        durationMinutes: formValue.durationMinutes,
        classType: formValue.classType,
        meetingLink: formValue.meetingLink,
        schoolId: formValue.schoolId,
        locationName: formValue.location, // Backend expects locationName
        latitude: formValue.latitude,
        longitude: formValue.longitude,
        inviteOnly: formValue.inviteOnly
      };

      if (username) {
        this.classService.createClass(payload, username).subscribe({
          next: () => {
            this.refreshService.triggerClassesRefresh();
            this.router.navigate(['/dashboard']);
          },
          error: (err) => {
            console.error('Failed to create class', err);
            alert('Error creating class: ' + (err.error || err.message));
          }
        });
      }
    }
  }
}
