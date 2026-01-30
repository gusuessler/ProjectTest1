import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../auth.service';
import { TeacherDashboard } from '../teacher-dashboard';
import { StudentDashboard } from '../student-dashboard';
import { PractitionerDashboard } from '../practitioner-dashboard';

@Component({
    selector: 'app-dashboard-overview',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        TeacherDashboard,
        StudentDashboard,
        PractitionerDashboard
    ],
    templateUrl: './dashboard-overview.html',
    styleUrls: ['./dashboard-overview.scss']
})
export class DashboardOverview {
    authService = inject(AuthService);
}
