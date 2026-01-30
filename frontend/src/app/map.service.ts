import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MapService {
    private http = inject(HttpClient);
    private API_URL = 'http://localhost:4000/api/map';

    getMapData(): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/data`);
    }
}
