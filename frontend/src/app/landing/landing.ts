import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
    selector: 'app-landing',
    standalone: true,
    imports: [CommonModule, RouterModule, MatButtonModule, MatCardModule],
    templateUrl: './landing.html',
    styleUrls: ['./landing.scss']
})
export class LandingComponent { }
