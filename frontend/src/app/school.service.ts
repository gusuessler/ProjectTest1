import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, shareReplay } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SchoolService {
    private http = inject(HttpClient);
    private API_URL = 'http://localhost:4000/api/schools';
    private schoolCache = new Map<number, Observable<any>>();

    createSchool(school: any, username: string): Observable<any> {
        return this.http.post(`${this.API_URL}?username=${username}`, school);
    }

    getSchoolsByInstructor(username: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.API_URL}/teacher/${username}`);
    }

    getSchoolById(id: number): Observable<any> {
        // Check cache first
        if (!this.schoolCache.has(id)) {
            // Cache the observable with shareReplay so multiple subscribers get the same result
            const request$ = this.http.get<any>(`${this.API_URL}/${id}`).pipe(
                shareReplay(1)
            );
            this.schoolCache.set(id, request$);
        }
        return this.schoolCache.get(id)!;
    }

    // Method to clear cache if needed (e.g., after updates)
    clearCache(id?: number) {
        if (id) {
            this.schoolCache.delete(id);
        } else {
            this.schoolCache.clear();
        }
    }
}
