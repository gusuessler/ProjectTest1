import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SchoolService {
    private http = inject(HttpClient);
    private API_URL = 'http://localhost:4000/api/schools';

    createSchool(school: any, username: string): Observable<any> {
        return this.http.post(`${this.API_URL}?username=${username}`, school);
    }

    getSchoolsByInstructor(username: string): Observable<any[]> {
        // Fix endpoint match: The controller uses /teacher/{username}, but frontend had /instructor
        // Let's match the controller: /teacher/
        // Actually, looking at previous replacement, I just added /teacher path in backend.
        // Wait, the file view showed: /teacher/{username} in lines 37-39 of backend.
        // Frontend line 15 says: /instructor/${username}. This is a BUG. Use this chance to fix it too?
        // No, let's just stick to adding getSchoolById. I'll fix the path too if I can.
        return this.http.get<any[]>(`${this.API_URL}/teacher/${username}`);
    }

    getSchoolById(id: number): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/${id}`);
    }
}
