import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../auth.service';
import { ThemeService } from '../theme.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSnackBarModule,
    MatIconModule
  ],
  templateUrl: './register.html',
  styleUrls: ['./register.scss']
})
export class Register implements OnInit {
  public themeService = inject(ThemeService);
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute); // Inject ActivatedRoute
  private snackBar = inject(MatSnackBar);

  registerForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
    role: ['PRACTITIONER', Validators.required]
  });

  roles = [
    { value: 'STUDENT', viewValue: 'Student' },
    { value: 'TEACHER', viewValue: 'Teacher' },
    { value: 'PRACTITIONER', viewValue: 'Practitioner' }
  ];

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['role']) {
        this.registerForm.patchValue({ role: params['role'] });
      }
    });
  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.authService.register(this.registerForm.value).subscribe({
        next: () => {
          // Auto-login after successful registration
          const loginData = {
            username: this.registerForm.value.username,
            password: this.registerForm.value.password
          };
          this.authService.login(loginData).subscribe({
            next: () => {
              this.snackBar.open('Registration successful! Welcome.', 'Close', { duration: 3000 });
              this.router.navigate(['/dashboard']);
            },
            error: (e) => {
              console.error('Auto-login failed reason:', e);
              this.snackBar.open('Registration successful, but auto-login failed. Please login manually.', 'Close', { duration: 3000 });
              this.router.navigate(['/login']);
            }
          });
        },
        error: (err) => {
          this.snackBar.open('Registration failed: ' + (err.error || err.message), 'Close', { duration: 3000 });
        }
      });
    }
  }
}