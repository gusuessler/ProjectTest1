import { Component, OnInit, ChangeDetectionStrategy, inject, ViewEncapsulation, ChangeDetectorRef, PLATFORM_ID, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { MapComponent, MarkerComponent, PopupComponent, ControlComponent } from '@maplibre/ngx-maplibre-gl';
import { MapService } from '../../map.service';
import { ClassService } from '../../class.service';
import { ThemeService } from '../../theme.service';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SchoolMapCardComponent } from './school-map-card.component';
import { combineLatest } from 'rxjs';
import { startWith, map } from 'rxjs/operators';

@Component({
    selector: 'app-map-view',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MapComponent,
        MarkerComponent,
        PopupComponent,
        MatButtonModule,
        SchoolMapCardComponent,
        MatProgressSpinnerModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatIconModule,
        MatCheckboxModule,
        MatSlideToggleModule,
        DatePipe
    ],
    template: `
    <div class="map-layout">
        <!-- Sidebar -->
        <div class="map-sidebar">
            <div class="filters-section">
                <h3>Find Classes</h3>
                <div class="date-filters">
                    <mat-form-field appearance="outline" class="full-width">
                        <mat-label>From</mat-label>
                        <input matInput [matDatepicker]="startPicker" [formControl]="startDateControl">
                        <mat-datepicker-toggle matSuffix [for]="startPicker"></mat-datepicker-toggle>
                        <mat-datepicker #startPicker></mat-datepicker>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="full-width">
                        <mat-label>To</mat-label>
                        <input matInput [matDatepicker]="endPicker" [formControl]="endDateControl">
                        <mat-datepicker-toggle matSuffix [for]="endPicker"></mat-datepicker-toggle>
                        <mat-datepicker #endPicker></mat-datepicker>
                    </mat-form-field>
                </div>

                <div class="toggle-filters">
                    <mat-slide-toggle [(ngModel)]="showClasses" (change)="updateMapFeatures()" color="primary">
                        Show Classes
                    </mat-slide-toggle>
                    <mat-slide-toggle [(ngModel)]="showSchools" (change)="updateMapFeatures()" color="warn">
                        Show Schools
                    </mat-slide-toggle>
                </div>
            </div>

            <div class="results-list">
                <h4>Nearest Classes ({{ filteredClasses.length }})</h4>
                
                <div *ngIf="filteredClasses.length === 0" class="empty-results">
                    <p>No classes found in this time range.</p>
                </div>

                <mat-card *ngFor="let cls of filteredClasses" class="class-result-card" (click)="flyToLocation(cls.coordinates)">
                    <div class="class-time-badge">
                        <span class="day">{{ cls.startTime | date:'d' }}</span>
                        <span class="month">{{ cls.startTime | date:'MMM' }}</span>
                    </div>
                    <div class="class-info">
                        <h5>{{ cls.title }}</h5>
                        <p class="time">{{ cls.startTime | date:'shortTime' }} • {{ cls.durationMinutes }} min</p>
                        <p class="location" *ngIf="cls.locationName"><mat-icon inline>location_on</mat-icon> {{ cls.locationName }}</p>
                    </div>
                </mat-card>
            </div>
        </div>

        <!-- Map Container -->
        <div class="map-container">
            <!-- Loading State -->
            <div class="loading-overlay" *ngIf="!isLocationLoaded">
                <mat-spinner diameter="50"></mat-spinner>
                <p>Locating...</p>
            </div>

            <mgl-map *ngIf="isLocationLoaded"
              [mapStyle]="mapStyle()"
              [zoom]="[13]"
              [center]="center"
              [pitch]="[45]"
              [bearing]="[-15]"
              (mapLoad)="onMapLoad($event)"
            >
              <ng-container *ngFor="let feature of mapFeatures">
                
                <!-- SCHOOL MARKER -->
                <mgl-marker *ngIf="feature.properties.type === 'school' && showSchools"
                  [lngLat]="feature.geometry.coordinates"
                  [className]="'school-marker-container'"
                >
                  <div class="school-marker" 
                       [class.expanded]="expandedFeatureId === feature.properties.id"
                       (mouseenter)="onMarkerHover(feature.properties.id, true)"
                       (mouseleave)="onMarkerHover(feature.properties.id, false)"
                       (click)="onSchoolClick(feature.properties)"
                  >
                     <div class="marker-collapsed">
                        <img [src]="feature.properties.imageUrl || 'assets/placeholder-school.png'" 
                             class="school-img-circle" 
                             onerror="this.src='https://ui-avatars.com/api/?name=Yoga+School&background=2196F3&color=fff&size=64'">
                     </div>
                     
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

                <!-- CLASS MARKER -->
                <mgl-marker *ngIf="feature.properties.type === 'class' && showClasses && isClassVisible(feature.properties)"
                   [lngLat]="feature.geometry.coordinates"
                   [className]="'custom-marker'"
                >
                   <div class="class-marker"
                        [class.expanded]="expandedFeatureId === feature.properties.id"
                        (mouseenter)="onMarkerHover(feature.properties.id, true)"
                        (mouseleave)="onMarkerHover(feature.properties.id, false)"
                        (click)="onClassClick(feature.properties)"
                   >
                        <!-- Collapsed: Small Dot -->
                        <div class="marker-collapsed-pin"></div>

                        <!-- Expanded: Info Card -->
                        <div class="marker-expanded-card">
                            <div class="class-badge">
                                <span>{{ feature.properties.startTime | date:'MMM d' }}</span>
                            </div>
                            <div class="info">
                                <h4>{{ feature.properties.title }}</h4>
                                <p class="time">{{ feature.properties.startTime | date:'shortTime' }} • {{ feature.properties.durationMinutes }} min</p>
                                <span class="tap-hint">View Details</span>
                            </div>
                        </div>
                   </div>
                </mgl-marker>

              </ng-container>

            </mgl-map>
        </div>
    </div>
  `,
    styles: [`
    :host {
      display: block;
      height: 100%;
      width: 100%;
    }

    .map-layout {
        display: flex;
        height: 100%;
        overflow: hidden;
    }

    /* Sidebar */
    .map-sidebar {
        width: 350px;
        background: var(--bg-color);
        box-shadow: 2px 0 10px rgba(0,0,0,0.1);
        z-index: 20;
        display: flex;
        flex-direction: column;
        border-right: 1px solid var(--border-color);
        color: var(--text-color);
    }

    .filters-section {
        padding: 20px;
        background: var(--header-bg);
        border-bottom: 1px solid var(--border-color);
    }
    .filters-section h3 { margin: 0 0 16px; font-size: 1.2rem; color: var(--text-color); }
    
    .date-filters {
        display: flex;
        gap: 12px;
    }
    .full-width { width: 100%; }

    .results-list {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        background: var(--bg-color);
    }
    .results-list h4 { margin: 0 0 12px; color: var(--icon-color); font-size: 0.9rem; text-transform: uppercase; }

    .empty-results {
        text-align: center;
        padding: 40px 0;
        color: var(--icon-color);
    }

    .class-result-card {
        display: flex;
        flex-direction: row;
        padding: 12px;
        margin-bottom: 12px;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;
        border-left: 4px solid transparent;
        background: var(--menu-bg);
        color: var(--text-color);
    }
    .class-result-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        border-left-color: #4CAF50;
        background: var(--menu-hover-bg);
    }

    .class-time-badge {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: #e8f5e9;
        color: #2e7d32;
        padding: 4px 8px;
        border-radius: 8px;
        min-width: 50px;
        margin-right: 12px;
    }
    .class-time-badge .day { font-size: 1.2rem; font-weight: 700; line-height: 1; }
    .class-time-badge .month { font-size: 0.75rem; text-transform: uppercase; }

    .class-info { flex: 1; }
    .class-info h5 { margin: 0 0 4px; font-size: 1rem; color: var(--text-color); font-weight: 600; }
    .class-info .time { font-size: 0.85rem; color: var(--icon-color); margin: 0 0 4px; }
    .class-info .location { font-size: 0.8rem; color: var(--icon-color); display: flex; align-items: center; gap: 4px; margin: 0; }


    /* Map Container */
    .map-container {
        flex: 1;
        position: relative;
    }

    .loading-overlay {
        position: absolute;
        inset: 0;
        background: rgba(255,255,255,0.8);
        z-index: 50;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;
    }

    .toggle-filters {
        display: flex;
        flex-direction: row;
        gap: 16px;
        margin-top: 8px; /* Closer to filter */
        padding-top: 12px;
        border-top: 1px solid var(--border-color);
        align-items: center;
        flex-wrap: wrap;
    }

    .toggle-filters mat-slide-toggle {
        font-size: 0.9rem;
        color: var(--text-color) !important;
    }
    
    /* Ensure label color in dark mode */
    .toggle-filters mat-slide-toggle label {
        color: var(--text-color);
    }

    mgl-map { height: 100%; width: 100%; }

    /* CLASS MARKER LOGIC */
    .custom-marker {
        z-index: 12; /* Slightly higher than school */
        width: 30px !important;
        height: 30px !important;
    }
    .custom-marker:hover, .custom-marker:has(.expanded) { z-index: 110; }

    .class-marker {
        position: relative;
        cursor: pointer;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .marker-collapsed-pin {
        width: 14px;
        height: 14px;
        background-color: #4CAF50;
        border: 2px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        transition: transform 0.2s;
    }

    .marker-expanded-card {
        position: absolute;
        bottom: 24px; /* Above the pin */
        left: 50%;
        transform: translateX(-50%) scale(0.8);
        width: 200px;
        background: var(--menu-bg);
        color: var(--text-color);
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.2);
        padding: 12px;
        opacity: 0;
        pointer-events: none;
        transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
    
    .class-marker:hover .marker-expanded-card,
    .class-marker.expanded .marker-expanded-card {
        transform: translateX(-50%) scale(1);
        opacity: 1;
        pointer-events: auto;
    }
    .class-marker:hover .marker-collapsed-pin,
    .class-marker.expanded .marker-collapsed-pin {
        transform: scale(1.2);
    }

    .class-badge {
        background: #e8f5e9;
        color: #2e7d32;
        border-radius: 4px;
        font-size: 0.75rem;
        font-weight: 700;
        text-align: center;
        padding: 2px 6px;
        align-self: flex-start;
    }

    /* Simplified School Marker for Map View */
    .school-marker-container { width: 40px !important; height: 40px !important; z-index: 10; cursor: pointer; }
    .school-marker { width: 100%; height: 100%; cursor: pointer; position: relative; }
    .marker-collapsed {
        width: 40px; height: 40px; border-radius: 50%; background: white;
        overflow: hidden; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        position: absolute; top:0; left:0;
        transition: opacity 0.3s;
    }
    .school-img-circle { width: 100%; height: 100%; object-fit: cover; }

    /* Expanded State for School */
    .marker-expanded {
        position: absolute;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%) scale(0.8); /* Start small */
        width: 220px;
        background: var(--menu-bg);
        color: var(--text-color);
        border-radius: 16px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.25);
        overflow: hidden;
        opacity: 0;
        pointer-events: none;
        transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        display: flex;
        flex-direction: column;
        z-index: 120;
    }

    .school-img-rect {
        width: 100%;
        height: 100px;
        object-fit: cover;
    }

    .info {
        padding: 12px;
    }
    .info h4 {
        margin: 0 0 4px 0;
        font-size: 14px;
        font-weight: 700;
        color: var(--text-color);
    }
    .info .desc {
        margin: 0;
        font-size: 11px;
        color: var(--icon-color);
        line-height: 1.3;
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

    /* STATES - Schools */
    .school-marker:hover .marker-collapsed,
    .school-marker.expanded .marker-collapsed {
        opacity: 0;
    }

    .school-marker:hover .marker-expanded,
    .school-marker.expanded .marker-expanded {
        transform: translateX(-50%) scale(1);
        opacity: 1;
        pointer-events: auto;
    }

    ::ng-deep .maplibregl-popup-content { padding: 0 !important; }
    
    @media (max-width: 768px) {
        .map-layout { flex-direction: column-reverse; }
        .map-sidebar { width: 100%; height: 40%; border-right: none; border-top: 1px solid var(--border-color); }
        .map-container { height: 60%; }
    }
    `],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class MapViewComponent implements OnInit {
    private themeService = inject(ThemeService);
    private mapService = inject(MapService);
    private classService = inject(ClassService);
    private cdr = inject(ChangeDetectorRef);
    private platformId = inject(PLATFORM_ID);
    private router = inject(Router);

    // Map Style switching
    mapStyle = computed(() => {
        const apiKey = 'get_your_own_OpIi9ZULNHzrESv6T2vL';
        return this.themeService.isDarkMode()
            ? `https://api.maptiler.com/maps/streets-v2-dark/style.json?key=${apiKey}`
            : `https://api.maptiler.com/maps/streets/style.json?key=${apiKey}`;
    });

    // Filter Controls
    startDateControl = new FormControl(new Date());
    endDateControl = new FormControl(new Date(new Date().setMonth(new Date().getMonth() + 1)));

    mapFeatures: any[] = [];
    allClasses: any[] = []; // Store raw class data for filtering
    filteredClasses: any[] = []; // Store filtered result for list
    center: [number, number] = [-0.09, 51.505];
    isLocationLoaded = false;
    mapInstance: any;

    // Track expanded marker for click/mobile logic
    expandedFeatureId: number | null = null;
    isMobile = false;

    // Toggle filters
    showClasses = true;
    showSchools = true;

    ngOnInit() {
        this.initializeLocation();
        this.loadData();

        // Subscribe to form changes
        combineLatest([
            this.startDateControl.valueChanges.pipe(startWith(this.startDateControl.value)),
            this.endDateControl.valueChanges.pipe(startWith(this.endDateControl.value))
        ]).subscribe(([start, end]) => {
            if (start && end) {
                this.applyFilters(start, end);
            }
        });
    }

    initializeLocation() {
        if (isPlatformBrowser(this.platformId)) {
            this.isMobile = window.innerWidth <= 768;

            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        this.center = [position.coords.longitude, position.coords.latitude];
                        this.isLocationLoaded = true;
                        this.sortClassesByDistance();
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
    }

    loadData() {
        // Load Schools
        this.mapService.getMapData().subscribe((data: any) => {
            if (data && data.features) {
                // Keep existing schools
                const currentSchools = this.mapFeatures.filter(f => f.properties.type === 'school');
                const newSchools = data.features;
                // Merge simply for now or just set. Let's just set schools from mapService 
                // BUT we also need to load public classes as features.
                this.processMapFeatures(newSchools, []);
            }
        });

        // Load Classes
        this.classService.getClasses().subscribe({
            next: (data) => {
                this.allClasses = data;
                const convertedFeatures = data.map(cls => ({
                    type: 'Feature',
                    geometry: {
                        type: 'Point',
                        coordinates: [cls.longitude || 0, cls.latitude || 0] // Handle missing coords
                    },
                    properties: {
                        id: cls.id,
                        type: 'class',
                        title: cls.title,
                        startTime: cls.startTime,
                        durationMinutes: cls.durationMinutes,
                        locationName: cls.locationName,
                        inviteOnly: cls.inviteOnly
                    }
                })).filter(f => f.geometry.coordinates[0] !== 0); // Filter invalid

                // Start filter
                this.applyFilters(this.startDateControl.value!, this.endDateControl.value!);
            }
        });
    }

    // Combine schools and visible classes into mapFeatures
    processMapFeatures(schools: any[], classes: any[]) {
        this.mapFeatures = [...schools, ...classes];
        this.cdr.markForCheck();
    }

    applyFilters(start: Date, end: Date) {
        if (!this.allClasses.length) return;

        // 1. Filter by Invite Only & Time
        const visibleClasses = this.allClasses.filter(cls => {
            if (cls.inviteOnly) return false;
            const clsDate = new Date(cls.startTime);
            return clsDate >= start && clsDate <= end;
        });

        // 2. Sort by distance (simplistic euclidean for now, considering user center)
        // Store visible classes with coordinates for map
        this.filteredClasses = visibleClasses.map(cls => ({
            ...cls,
            coordinates: [cls.longitude, cls.latitude]
        }));

        this.sortClassesByDistance();

        // 3. Update Map Features
        // We need to fetch schools again or keep them in memory. 
        // For simplicity, let's assume mapService call handles the refresh or we keep schools separate.
        // Re-fetching schools from current mapFeatures state:
        const schools = this.mapFeatures.filter(f => f.properties.type === 'school');

        const classFeatures = visibleClasses.filter(c => c.latitude && c.longitude).map(cls => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [cls.longitude, cls.latitude] },
            properties: { ...cls, type: 'class' }
        }));

        this.processMapFeatures(schools, classFeatures);
    }

    updateMapFeatures() {
        // Trigger change detection when toggles change
        this.cdr.markForCheck();
    }

    sortClassesByDistance() {
        if (!this.center || this.filteredClasses.length === 0) return;
        const [userLon, userLat] = this.center;

        this.filteredClasses.sort((a, b) => {
            // Simple distance squared check (accurate enough for sorting local area)
            const distA = Math.pow(a.latitude - userLat, 2) + Math.pow(a.longitude - userLon, 2);
            const distB = Math.pow(b.latitude - userLat, 2) + Math.pow(b.longitude - userLon, 2);
            return distA - distB;
        });
        this.cdr.markForCheck();
    }

    isClassVisible(props: any): boolean {
        // Double check visibility logic if needed, but handled in applyFilters mostly
        return !props.inviteOnly;
    }

    onMapLoad(map: any) {
        this.mapInstance = map;
    }

    flyToLocation(coords: [number, number]) {
        if (this.mapInstance && coords) {
            this.mapInstance.flyTo({
                center: coords,
                zoom: 15,
                essential: true
            });
        }
    }

    onSchoolClick(props: any) {
        if (this.isMobile) {
            if (this.expandedFeatureId === props.id) {
                this.router.navigate(['/dashboard/school', props.id]);
            } else {
                this.expandedFeatureId = props.id;
            }
        } else {
            this.router.navigate(['/dashboard/school', props.id]);
        }
    }

    onClassClick(props: any) {
        if (this.isMobile) {
            if (this.expandedFeatureId === props.id) {
                this.router.navigate(['/dashboard/class', props.id]);
            } else {
                this.expandedFeatureId = props.id;
            }
        } else {
            this.router.navigate(['/dashboard/class', props.id]);
        }
    }

    onMarkerHover(id: number, isHovering: boolean) {
        if (!this.isMobile) {
            this.expandedFeatureId = isHovering ? id : null;
        }
    }
}
