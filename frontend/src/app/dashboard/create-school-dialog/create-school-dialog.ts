import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { SchoolService } from '@app/school.service';
import { AuthService } from '@app/auth.service';
import { GeocodingService, GeocodingResult } from '@app/geocoding.service';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
    selector: 'app-create-school-dialog',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatAutocompleteModule
    ],
    template: `
    <h2 mat-dialog-title>Register Yoga School</h2>
    <mat-dialog-content>
      <form class="create-school-form">
        <mat-form-field appearance="outline">
          <mat-label>School Name</mat-label>
          <input matInput [(ngModel)]="school.name" name="name" required>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Address Search</mat-label>
          <input matInput [formControl]="addressControl" [matAutocomplete]="auto" placeholder="Type address...">
          <mat-autocomplete #auto="matAutocomplete" (optionSelected)="onAddressSelected($event)">
             <mat-option *ngFor="let option of filteredAddresses | async" [value]="option">
                {{ option.display_name }}
             </mat-option>
          </mat-autocomplete>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Selected Address</mat-label>
          <input matInput [(ngModel)]="school.address" name="address" required readonly>
        </mat-form-field>

        <div class="coord-row">
            <mat-form-field appearance="outline">
            <mat-label>Latitude</mat-label>
            <input matInput type="number" [(ngModel)]="school.latitude" name="latitude" required readonly>
            </mat-form-field>

            <mat-form-field appearance="outline">
            <mat-label>Longitude</mat-label>
            <input matInput type="number" [(ngModel)]="school.longitude" name="longitude" required readonly>
            </mat-form-field>
        </div>

        <mat-form-field appearance="outline">
          <mat-label>Website</mat-label>
          <input matInput [(ngModel)]="school.website" name="website">
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" (click)="saveSchool()" [disabled]="!isValid()">Register</button>
    </mat-dialog-actions>
  `,
    styles: [`
    .create-school-form {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 400px;
    }
    .coord-row {
        display: flex;
        gap: 10px;
        mat-form-field { flex: 1; }
    }
  `]
})
export class CreateSchoolDialog implements OnInit {
    private dialogRef = inject(MatDialogRef<CreateSchoolDialog>);
    private schoolService: SchoolService = inject(SchoolService);
    private authService: AuthService = inject(AuthService);
    private geocodingService = inject(GeocodingService);

    school: {
        name: string;
        address: string;
        latitude: number | null;
        longitude: number | null;
        website: string;
    } = {
            name: '',
            address: '',
            latitude: null,
            longitude: null,
            website: ''
        };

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
        this.addressControl.setValue(result.display_name, { emitEvent: false });
        this.school.address = result.display_name;
        this.school.latitude = parseFloat(result.lat);
        this.school.longitude = parseFloat(result.lon);
    }

    isValid() {
        return this.school.name && this.school.address && this.school.latitude && this.school.longitude;
    }

    saveSchool() {
        if (this.isValid()) {
            const username = this.authService.username();
            if (username) {
                this.schoolService.createSchool(this.school, username).subscribe({
                    next: (newSchool: any) => {
                        this.dialogRef.close(newSchool);
                    },
                    error: (err: any) => console.error('Error creating school', err)
                });
            }
        }
    }
}
