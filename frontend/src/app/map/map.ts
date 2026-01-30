import { Component, OnInit, OnDestroy, AfterViewInit, inject, PLATFORM_ID, Inject, NgZone, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MapService } from '../map.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MapInfoBox } from './map-info-box';
import { Subscription, fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
    selector: 'app-map',
    standalone: true,
    imports: [CommonModule, MatProgressSpinnerModule, MatButtonModule, MatIconModule, MapInfoBox],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <div class="map-container">
      <div id="map"></div>
      
      <div class="controls-overlay" *ngIf="!loading">
         <button mat-mini-fab color="primary" (click)="refreshData()" title="Refresh Data">
            <mat-icon>refresh</mat-icon>
         </button>
      </div>

      <div class="loading-overlay" *ngIf="loading">
        <mat-spinner diameter="50"></mat-spinner>
      </div>

      <app-map-info-box 
        [data]="selectedItem" 
        [isMobile]="isMobile" 
        (close)="clearSelection()">
      </app-map-info-box>
    </div>
  `,
    styles: [`
    .map-container { position: relative; height: calc(100vh - 65px); width: 100%; overflow: hidden; }
    #map { height: 100%; width: 100%; z-index: 1; }
    .loading-overlay { 
      position: absolute; top: 0; left: 0; right: 0; bottom: 0; 
      background: rgba(255,255,255,0.7); z-index: 1000; 
      display: flex; justify-content: center; align-items: center; 
    }
    .controls-overlay {
        position: absolute; top: 10px; right: 10px; z-index: 999;
    }
  `]
})
export class MapComponent implements OnInit, AfterViewInit, OnDestroy {
    private mapService = inject(MapService);
    private ngZone = inject(NgZone);
    private cdr = inject(ChangeDetectorRef);

    private map: any; // Leaflet Map
    private markersLayer: any; // Leaflet LayerGroup
    private resizeSubscription?: Subscription;

    loading = true;
    private isDestroyed = false;

    selectedItem: any = null;
    isMobile = false;

    constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

    ngOnInit() {
        this.checkMobile();

        // safe resize listener using RxJS debounce
        if (isPlatformBrowser(this.platformId)) {
            this.resizeSubscription = fromEvent(window, 'resize')
                .pipe(debounceTime(200))
                .subscribe(() => {
                    this.ngZone.run(() => {
                        this.checkMobile();
                    });
                    // Invalidate map size to prevent gray tiles
                    if (this.map) {
                        this.ngZone.runOutsideAngular(() => {
                            this.map.invalidateSize();
                        });
                    }
                });
        }
    }

    ngAfterViewInit() {
        if (isPlatformBrowser(this.platformId)) {
            this.ngZone.runOutsideAngular(() => {
                // Slight delay to ensure DOM is ready
                setTimeout(() => {
                    this.initMap();
                }, 200);
            });
        }
    }

    ngOnDestroy() {
        this.isDestroyed = true;
        if (this.resizeSubscription) {
            this.resizeSubscription.unsubscribe();
        }
        this.destroyMap();
    }

    private destroyMap() {
        try {
            if (this.map) {
                this.map.off();
                this.map.remove();
                this.map = null;
            }
        } catch (e) {
            console.warn('Error destroying map', e);
        }
    }

    private checkMobile() {
        if (isPlatformBrowser(this.platformId)) {
            this.isMobile = window.innerWidth <= 768;
            this.cdr.markForCheck();
        }
    }

    clearSelection() {
        this.selectedItem = null;
        this.cdr.markForCheck();
    }

    refreshData() {
        if (this.loading) return;
        this.loading = true;
        this.cdr.markForCheck();

        // Re-load data outside Angular
        this.ngZone.runOutsideAngular(() => {
            import('leaflet').then(L => {
                this.loadData(L);
            });
        });
    }

    private async initMap() {
        try {
            const L = await import('leaflet');

            if (this.isDestroyed || !document.getElementById('map')) return;

            // Ensure clean state
            this.destroyMap();

            this.map = L.map('map', {
                zoomControl: false,
                attributionControl: false
            }).setView([51.505, -0.09], 13); // Default London

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '© OpenStreetMap contributors'
            }).addTo(this.map);

            L.control.zoom({ position: 'bottomright' }).addTo(this.map);

            // Initialize the LayerGroup for markers
            this.markersLayer = L.layerGroup().addTo(this.map);

            // Try geolocation, but don't block
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        if (!this.isDestroyed && this.map) {
                            this.map.setView([position.coords.latitude, position.coords.longitude], 13);
                            L.circleMarker([position.coords.latitude, position.coords.longitude], {
                                radius: 6, fillColor: '#3388ff', color: '#fff', weight: 2, fillOpacity: 0.8
                            }).addTo(this.map);
                        }
                    },
                    (err) => console.warn('Geolocation denied or failed', err)
                );
            }

            this.loadData(L);

        } catch (err) {
            console.error('Error initializing Leaflet:', err);
            this.ngZone.run(() => {
                this.loading = false;
                this.cdr.markForCheck();
            });
        }
    }

    private loadData(L: any) {
        this.mapService.getMapData().subscribe({
            next: (geoJsonData: any) => {
                if (this.isDestroyed || !this.map) return;

                this.ngZone.runOutsideAngular(() => {
                    this.updateMarkers(L, geoJsonData);
                });

                this.ngZone.run(() => {
                    this.loading = false;
                    this.cdr.markForCheck();
                });
            },
            error: (err) => {
                console.error('Error loading map data', err);
                this.ngZone.run(() => {
                    this.loading = false;
                    this.cdr.markForCheck();
                });
            }
        });
    }

    private updateMarkers(L: any, data: any) {
        if (!this.map || !this.markersLayer) return;

        // Clear existing markers to prevent duplicates/memory leaks
        this.markersLayer.clearLayers();

        const geoJsonLayer = L.geoJSON(data, {
            pointToLayer: (feature: any, latlng: any) => {
                const type = feature.properties?.type;
                // School: Purple, Class: Green
                const color = type === 'school' ? '#9c27b0' : '#2e7d32';

                return L.circleMarker(latlng, {
                    radius: 8,
                    fillColor: color,
                    color: "#fff",
                    weight: 2,
                    opacity: 1,
                    fillOpacity: 0.8
                });
            },
            onEachFeature: (feature: any, layer: any) => {
                // Decoupled Interaction: On click, update component state
                layer.on('click', () => {
                    this.ngZone.run(() => {
                        this.selectedItem = feature.properties;
                        this.cdr.markForCheck();
                    });
                });
            }
        });

        // Add the new GeoJSON layer to the group
        this.markersLayer.addLayer(geoJsonLayer);

        // Safe Fit bounds
        try {
            const bounds = geoJsonLayer.getBounds();
            if (bounds && Object.keys(bounds).length > 0 && bounds.isValid()) {
                // Validate bounds aren't infinite
                const corner1 = bounds.getSouthWest();
                const corner2 = bounds.getNorthEast();
                if (corner1 && corner2 && corner1.lat && corner2.lat) {
                    this.map.fitBounds(bounds, { padding: [50, 50] });
                }
            }
        } catch (e) {
            console.warn('Could not fit bounds', e);
        }
    }
}
