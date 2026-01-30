import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ClassService } from '../class.service';
import { AuthService } from '../auth.service';

@Component({
    selector: 'app-create-class-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule
    ],
    template: `
    <h2 mat-dialog-title>Create New Class</h2>
    
    <mat-dialog-content>
      <form [formGroup]="classForm">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Class Title</mat-label>
          <input matInput formControlName="title" placeholder="e.g. Sunrise Yoga">
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="3"></textarea>
        </mat-form-field>

        <div class="row">
          <!-- Native datetime picker for simplicity and robustness -->
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Start Time</mat-label>
             <!-- Using type="datetime-local" with matInput -->
            <input matInput type="datetime-local" formControlName="startTime">
          </mat-form-field>

          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Duration (min)</mat-label>
            <input matInput type="number" formControlName="durationMinutes">
          </mat-form-field>
        </div>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" (click)="onSubmit()" [disabled]="classForm.invalid">Create</button>
    </mat-dialog-actions>
  `,
    styles: [`
    .full-width { width: 100%; margin-bottom: 10px; }
    .row { display: flex; gap: 10px; }
    .half-width { flex: 1; }
  `]
})
export class CreateClassDialog {
    private fb = inject(FormBuilder);
    private classService = inject(ClassService);
    private authService = inject(AuthService);
    private dialogRef = inject(MatDialogRef<CreateClassDialog>);

    classForm = this.fb.group({
        title: ['', Validators.required],
        description: [''],
        startTime: ['', Validators.required],
        durationMinutes: [60, [Validators.required, Validators.min(15)]]
    });

    onSubmit() {
        if (this.classForm.valid) {
            const formValue = this.classForm.value;
            const username = this.authService.username();

            console.log('Class Form Submit. Username:', username);

            // Ensure startTime has seconds for backend LocalDateTime compatibility
            if (formValue.startTime && formValue.startTime.length === 16) {
                formValue.startTime = formValue.startTime + ':00';
            }

            console.log('Form Value:', formValue);

            if (username) {
                this.classService.createClass(formValue, username).subscribe({
                    next: (res) => {
                        console.log('Class created successfully', res);
                        this.dialogRef.close(true); // Close and signal success
                    },
                    error: (err) => {
                        console.error('Failed to create class', err);
                        alert('Error creating class: ' + (err.error || err.message));
                    }
                });
            } else {
                console.error('No username found!');
                alert('User not identified. Please re-login.');
            }
        }
    }
}
