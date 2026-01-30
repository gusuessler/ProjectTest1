import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface GeocodingResult {
    display_name: string;
    lat: string;
    lon: string;
}

@Injectable({
    providedIn: 'root'
})
export class GeocodingService {
    private http = inject(HttpClient);
    private readonly NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

    searchAddress(query: string): Observable<GeocodingResult[]> {
        if (!query || query.length < 3) return of([]);

        const params = {
            q: query,
            format: 'json',
            addressdetails: '1',
            limit: '5'
        };

        return this.http.get<any[]>(this.NOMINATIM_URL, { params }).pipe(
            map(results => results.map(item => ({
                display_name: item.display_name,
                lat: item.lat,
                lon: item.lon
            }))),
            catchError(err => {
                console.warn('Geocoding error', err);
                return of([]);
            })
        );
    }
}
