import { Component, OnInit, ChangeDetectionStrategy, inject, ViewEncapsulation, ChangeDetectorRef, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { MapComponent, MarkerComponent, PopupComponent, ControlComponent } from '@maplibre/ngx-maplibre-gl';
import { MapService } from '../../map.service';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SchoolMapCardComponent } from './school-map-card.component';

@Component({
    selector: 'app-map-view',
    standalone: true,
    imports: [
        CommonModule,
        MapComponent,
        MarkerComponent,
        PopupComponent,
        MatButtonModule,
        SchoolMapCardComponent,
        MatProgressSpinnerModule
    ],
    template: `
    <!-- Loading State -->
    <div class="loading-container" *ngIf="!isLocationLoaded">
        <mat-spinner diameter="50"></mat-spinner>
        <p>Locating you...</p>
    </div>

    <!-- Map State -->
    <mgl-map *ngIf="isLocationLoaded"
      [mapStyle]="'https://api.maptiler.com/maps/streets/style.json?key=get_your_own_OpIi9ZULNHzrESv6T2vL'"
      [zoom]="[13]"
      [center]="center"
      [pitch]="[45]"
      [bearing]="[-15]"
    >
      <ng-container *ngFor="let feature of mapFeatures">
        
        <!-- SCHOOL MARKER (Expanding Card) -->
        <mgl-marker *ngIf="feature.properties.type === 'school'"
          [lngLat]="feature.geometry.coordinates"
          [className]="'school-marker-container'"
        >
          <div class="school-marker" 
               [class.expanded]="expandedFeatureId === feature.properties.id"
               (mouseenter)="onMarkerHover(feature.properties.id, true)"
               (mouseleave)="onMarkerHover(feature.properties.id, false)"
               (click)="onSchoolClick(feature.properties)"
          >
             <!-- Collapsed State: Circular Image -->
             <div class="marker-collapsed">
                <img [src]="feature.properties.imageUrl || 'assets/placeholder-school.png'" 
                     class="school-img-circle" 
                     onerror="this.src='https://ui-avatars.com/api/?name=Yoga+School&background=2196F3&color=fff&size=64'">
             </div>

             <!-- Expanded State: Card Info -->
             <div class="marker-expanded">
                <img [src]="feature.properties.imageUrl || 'assets/placeholder-school.png'" 
                     class="school-img-rect"
                     onerror="this.src='https://ui-avatars.com/api/?name=Yoga+School&background=2196F3&color=fff&size=120'">
                <div class="info">
                    <h4>{{ feature.properties.name }}</h4>
                    <p class="desc">{{ feature.properties.description | slice:0:60 }}{{ feature.properties.description?.length > 60 ? '...' : '' }}</p>
                    <span class="tap-hint">Tap to visit</span>
                </div>
             </div>
          </div>
        </mgl-marker>

        <!-- CLASS MARKER (Simple Dot) -->
        <mgl-marker *ngIf="feature.properties.type === 'class'"
           [lngLat]="feature.geometry.coordinates"
           [className]="'custom-marker'"
        >
           <div class="pin-visual student" title="Class"></div>
        </mgl-marker>

      </ng-container>

    </mgl-map>
  `,
    styles: [`
    :host {
      display: block;
      height: 100%; /* Fill the flex container */
      width: 100%;
      position: relative;
    }

    .loading-container {
        height: 100%;
        width: 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        background: #f8f9fa;
        color: #666;
        gap: 16px;
    }

    mgl-map { height: 100%; width: 100%; }

    /* Student Pin (Simple) */
    .pin-visual {
      width: 16px; 
      height: 16px;
      border-radius: 50%;
      border: 2px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      cursor: pointer;
    }
    .pin-visual.student { background-color: #4CAF50; }

    /* SCHOOL MARKER LOGIC */
    .school-marker-container {
        z-index: 10;
        /* Allow overflow for expansion */
        width: 50px !important;
        height: 50px !important;
    }
    /* Increase z-index when hovering or expanded */
    .school-marker-container:hover,
    .school-marker-container:has(.expanded) {
        z-index: 100;
    }

    .school-marker {
        position: relative;
        cursor: pointer;
        width: 100%;
        height: 100%;
    }

    /* Collapsed State */
    .marker-collapsed {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: white;
        overflow: hidden;
        border: 3px solid white;
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        transition: opacity 0.3s, transform 0.3s, border-radius 0.3s;
        position: absolute;
        top: 0; left: 0;
    }
    .school-img-circle {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    /* Expanded State */
    .marker-expanded {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0.5); /* Start small */
        width: 220px;
        background: white;
        border-radius: 16px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.25);
        overflow: hidden;
        opacity: 0;
        pointer-events: none;
        transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        display: flex;
        flex-direction: column;
    }

    .school-img-rect {
        width: 100%;
        height: 120px;
        object-fit: cover;
    }

    .info {
        padding: 12px;
    }
    .info h4 {
        margin: 0 0 6px 0;
        font-size: 16px;
        font-weight: 700;
        color: #222;
    }
    .info .desc {
        margin: 0;
        font-size: 12px;
        color: #666;
        line-height: 1.4;
    }
    .tap-hint {
        display: block;
        margin-top: 8px;
        font-size: 10px;
        font-weight: 600;
        color: #2196F3;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    /* STATES */
    /* Hover on desktop OR .expanded class on mobile triggers expansion */
    .school-marker:hover .marker-collapsed,
    .school-marker.expanded .marker-collapsed {
        opacity: 0;
    }

    .school-marker:hover .marker-expanded,
    .school-marker.expanded .marker-expanded {
        transform: translate(-50%, -50%) scale(1);
        opacity: 1;
        pointer-events: auto;
    }

    ::ng-deep .maplibregl-popup-content { padding: 0 !important; }
    `],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class MapViewComponent implements OnInit {
    private mapService = inject(MapService);
    private cdr = inject(ChangeDetectorRef);
    private platformId = inject(PLATFORM_ID);
    private router = inject(Router);

    mapFeatures: any[] = [];
    center: [number, number] = [-0.09, 51.505];
    isLocationLoaded = false;

    // Track expanded marker for click/mobile logic
    expandedFeatureId: number | null = null;
    isMobile = false;

    ngOnInit() {
        if (isPlatformBrowser(this.platformId)) {
            this.isMobile = window.innerWidth <= 768; // Simple check

            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        this.center = [position.coords.longitude, position.coords.latitude];
                        this.isLocationLoaded = true;
                        this.cdr.markForCheck();
                    },
                    (err) => {
                        console.warn(err);
                        this.isLocationLoaded = true;
                        this.cdr.markForCheck();
                    },
                    { timeout: 5000 }
                );
            } else {
                this.isLocationLoaded = true;
            }
        } else {
            this.isLocationLoaded = true;
        }

        this.mapService.getMapData().subscribe((data: any) => {
            if (data && data.features) {
                this.mapFeatures = data.features.filter((f: any) => {
                    const [lng, lat] = f.geometry.coordinates;
                    return Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
                });
                this.cdr.markForCheck();
            }
        });
    }

    onMarkerHover(id: number, isHovering: boolean) {
        if (!this.isMobile) {
            this.expandedFeatureId = isHovering ? id : null;
        }
    }

    onSchoolClick(props: any) {
        if (this.isMobile) {
            // Mobile: Click 1 = Expand, Click 2 = Navigate
            if (this.expandedFeatureId === props.id) {
                this.navigateToSchool(props.id);
            } else {
                this.expandedFeatureId = props.id;
            }
        } else {
            // Desktop: Click = Navigate (since hover expands)
            this.navigateToSchool(props.id);
        }
    }

    navigateToSchool(id: number) {
        this.router.navigate(['/dashboard/school', id]);
    }
}
