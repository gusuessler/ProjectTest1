import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ClassService {
    private http = inject(HttpClient);
    private API_URL = 'http://localhost:4000/api/classes';
    private classCache = new Map<number, Observable<any>>();

    getClasses(): Observable<any[]> {
        return this.http.get<any[]>(this.API_URL);
    }

    createClass(yogaClass: any, username: string): Observable<any> {
        return this.http.post(`${this.API_URL}?username=${username}`, yogaClass);
    }

    getInstructorClasses(username: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.API_URL}/instructor/${username}`);
    }

    getParticipantClasses(username: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.API_URL}/participant/${username}`);
    }

    getClassById(id: number): Observable<any> {
        // Check cache first
        if (!this.classCache.has(id)) {
            const request$ = this.http.get<any>(`${this.API_URL}/${id}`).pipe(
                shareReplay(1)
            );
            this.classCache.set(id, request$);
        }
        return this.classCache.get(id)!;
    }

    joinClass(classId: number, username: string): Observable<any> {
        // Clear cache after joining to get updated participant list
        return this.http.post(`${this.API_URL}/${classId}/join?username=${username}`, {}, { responseType: 'text' });
    }

    leaveClass(classId: number, username: string): Observable<any> {
        // Clear cache after leaving to get updated participant list
        return this.http.post(`${this.API_URL}/${classId}/leave?username=${username}`, {}, { responseType: 'text' });
    }

    // Method to clear cache if needed
    clearCache(id?: number) {
        if (id) {
            this.classCache.delete(id);
        } else {
            this.classCache.clear();
        }
    }
}
