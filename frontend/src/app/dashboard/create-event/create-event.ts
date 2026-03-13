import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { EventService } from '../../event.service';
import { AuthService } from '../../auth.service';
import { DataRefreshService } from '../../data-refresh.service';
import { GeocodingService, GeocodingResult } from '../../geocoding.service';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-create-event',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatIconModule,
    MatAutocompleteModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule
  ],
  template: `
    <div class="create-page-container">
      <mat-card class="create-card">
        <mat-card-header>
          <mat-card-title>Create New Event</mat-card-title>
          <mat-card-subtitle>Organize workshops, retreats, and special activities</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="eventForm" class="create-form">
            
            <div class="form-section">
              <h3>Event Details</h3>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Event Title</mat-label>
                <input matInput formControlName="title" placeholder="e.g. Weekend Yoga Retreat">
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="description" rows="3" placeholder="Describe the event..."></textarea>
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
                        <mat-option [value]="60">1 hour</mat-option>
                        <mat-option [value]="90">1.5 hours</mat-option>
                        <mat-option [value]="120">2 hours</mat-option>
                        <mat-option [value]="150">2.5 hours</mat-option>
                        <mat-option [value]="180">3 hours</mat-option>
                        <mat-option [value]="240">4 hours</mat-option>
                        <mat-option [value]="300">5 hours</mat-option>
                        <mat-option [value]="360">6 hours</mat-option>
                        <mat-option [value]="480">8 hours (Full Day)</mat-option>
                    </mat-select>
                 </mat-form-field>
              </div>

              <div class="row">
                  <mat-form-field appearance="outline" class="half-width">
                    <mat-label>Price ($)</mat-label>
                    <input matInput type="number" formControlName="price" placeholder="0.00">
                  </mat-form-field>
              </div>

               <mat-form-field appearance="outline" class="full-width">
                <mat-label>Additional Activities</mat-label>
                <textarea matInput formControlName="activities" rows="3" placeholder="e.g. Ice immersion, vegan lunch, nature hike..."></textarea>
              </mat-form-field>
            </div>

            <div class="form-section">
              <h3>Location</h3>
              <mat-form-field appearance="outline" class="full-width search-field">
                <mat-label>Address / Venue</mat-label>
                <input matInput formControlName="locationName" [matAutocomplete]="auto" placeholder="Search location...">
                <mat-autocomplete #auto="matAutocomplete" (optionSelected)="onAddressSelected($event)">
                    <mat-option *ngFor="let option of filteredAddresses | async" [value]="option">
                        {{ option.display_name }}
                    </mat-option>
                </mat-autocomplete>
                <mat-icon matSuffix>search</mat-icon>
              </mat-form-field>
            </div>

          </form>
        </mat-card-content>

        <mat-card-actions align="end">
            <button mat-button (click)="cancel()">Cancel</button>
            <button mat-raised-button color="primary" (click)="onSubmit()" [disabled]="eventForm.invalid">Create Event</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    mat-card-subtitle { color: var(--icon-color); }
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
    .full-width { width: 100%; }
    .row { display: flex; gap: 16px; }
    .half-width { flex: 1; }
  `]
})
export class CreateEventComponent implements OnInit {
  private fb = inject(FormBuilder);
  private eventService = inject(EventService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private geocodingService = inject(GeocodingService);
  private refreshService = inject(DataRefreshService);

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

  filteredAddresses: Observable<GeocodingResult[]> | undefined;

  eventForm = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    startDate: ['', Validators.required],
    time: ['', Validators.required],
    durationMinutes: [120, Validators.required],
    price: [null],
    activities: ['', Validators.required],
    locationName: ['', Validators.required],
    latitude: [null],
    longitude: [null]
  });

  ngOnInit() {
    this.filteredAddresses = this.eventForm.get('locationName')!.valueChanges.pipe(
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
    this.eventForm.patchValue({
      locationName: result.display_name,
      latitude: parseFloat(result.lat) as any,
      longitude: parseFloat(result.lon) as any
    }, { emitEvent: false });
  }

  cancel() {
    this.router.navigate(['/dashboard']);
  }

  onSubmit() {
    if (this.eventForm.valid) {
      const formValue = this.eventForm.value;
      const username = this.authService.username();

      // Calculate Start Time
      const date = new Date(formValue.startDate!);
      const timeParts = formValue.time!.split(':');
      date.setHours(parseInt(timeParts[0], 10), parseInt(timeParts[1], 10), 0);

      // Format ISO string manually to ensure standard format
      const startTimeIso = this.formatDate(date);

      // Calculate End Time
      const durationMs = (formValue.durationMinutes || 0) * 60 * 1000;
      const endDate = new Date(date.getTime() + durationMs);
      const endTimeIso = this.formatDate(endDate);

      const payload = {
        title: formValue.title,
        description: formValue.description,
        startTime: startTimeIso,
        endTime: endTimeIso,
        price: formValue.price,
        activities: formValue.activities,
        locationName: formValue.locationName,
        latitude: formValue.latitude,
        longitude: formValue.longitude
        // 'activities' is single string or array? Backend YogaEvent has 'String activities'.
      };

      if (username) {
        this.eventService.createEvent(payload, username).subscribe({
          next: () => {
            this.router.navigate(['/dashboard']);
          },
          error: (err) => {
            console.error('Failed to create event', err);
            alert('Error creating event: ' + (err.error || err.message));
          }
        });
      }
    }
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    const hours = ('0' + date.getHours()).slice(-2);
    const minutes = ('0' + date.getMinutes()).slice(-2);
    return `${year}-${month}-${day}T${hours}:${minutes}:00`;
  }
}
