import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EventService {
    private http = inject(HttpClient);
    private API_URL = 'http://localhost:8080/api/events';

    getEvents(): Observable<any[]> {
        return this.http.get<any[]>(this.API_URL);
    }

    createEvent(event: any, username: string): Observable<any> {
        return this.http.post(`${this.API_URL}?username=${username}`, event);
    }

    getEventsByOrganizer(username: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.API_URL}/organizer/${username}`);
    }

    getEventById(id: number): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/${id}`);
    }
}
