import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ThemeService } from '../theme.service';

@Component({
    selector: 'app-landing',
    standalone: true,
    imports: [CommonModule, RouterModule, MatButtonModule, MatCardModule, MatIconModule],
    templateUrl: './landing.html',
    styleUrls: ['./landing.scss']
})
export class LandingComponent {
    public themeService = inject(ThemeService);
}
