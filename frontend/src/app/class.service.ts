import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ClassService {
    private http = inject(HttpClient);
    private API_URL = 'http://localhost:4000/api/classes';

    getClasses(): Observable<any[]> {
        return this.http.get<any[]>(this.API_URL);
    }

    createClass(yogaClass: any, username: string): Observable<any> {
        return this.http.post(`${this.API_URL}?username=${username}`, yogaClass);
    }

    getInstructorClasses(username: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.API_URL}/instructor/${username}`);
    }

    getClassById(id: number): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/${id}`);
    }
}
