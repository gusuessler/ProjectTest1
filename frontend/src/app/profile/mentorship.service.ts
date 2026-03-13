import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../auth.service';

export interface Lineage {
    id: number;
    name: string;
    founder: string;
    description: string;
    method: string;
}

export interface Mentorship {
    id: number;
    student: any;
    teacher: any;
    status: string;
    startDate: string;
}

@Injectable({
    providedIn: 'root'
})
export class MentorshipService {
    private http = inject(HttpClient);
    private authService = inject(AuthService);
    private apiUrl = 'http://localhost:8080/api';

    getLineages(): Observable<Lineage[]> {
        return this.http.get<Lineage[]>(`${this.apiUrl}/lineages`);
    }

    updateUserLineages(username: string, lineages: Lineage[]): Observable<any> {
        return this.http.put(`${this.apiUrl}/users/${username}/lineages`, lineages, { responseType: 'text' });
    }

    getTeachers(username: string): Observable<Mentorship[]> {
        return this.http.get<Mentorship[]>(`${this.apiUrl}/mentorship/teachers/${username}`);
    }

    getStudents(username: string): Observable<Mentorship[]> {
        return this.http.get<Mentorship[]>(`${this.apiUrl}/mentorship/students/${username}`);
    }

    requestMentorship(teacherUsername: string): Observable<Mentorship> {
        const studentUsername = this.authService.username();
        return this.http.post<Mentorship>(`${this.apiUrl}/mentorship/request`, {
            studentUsername,
            teacherUsername
        });
    }

    acceptMentorship(id: number): Observable<Mentorship> {
        return this.http.post<Mentorship>(`${this.apiUrl}/mentorship/${id}/accept`, {});
    }
}
