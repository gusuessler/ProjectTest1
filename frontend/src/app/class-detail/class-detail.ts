import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ClassService } from '../class.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
    selector: 'app-class-detail',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule
    ],
    templateUrl: './class-detail.html',
    styleUrls: ['./class-detail.scss']
})
export class ClassDetail implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private classService = inject(ClassService);

    classDetails: any = null;
    loading = true;
    error = '';

    ngOnInit() {
        const classId = this.route.snapshot.paramMap.get('id');
        if (classId) {
            this.loadClass(Number(classId));
        } else {
            this.error = 'Invalid Class ID';
            this.loading = false;
        }
    }

    loadClass(id: number) {
        this.classService.getClassById(id).subscribe({
            next: (data) => {
                this.classDetails = data;
                this.loading = false;
            },
            error: (err) => {
                console.error('Error loading class', err);
                this.error = 'Failed to load class details.';
                this.loading = false;
            }
        });
    }

    goBack() {
        this.router.navigate(['/dashboard']);
    }
}
