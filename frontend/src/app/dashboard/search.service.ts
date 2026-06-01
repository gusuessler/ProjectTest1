import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SearchResultDTO {
    users: any[];
    schools: any[];
    classes: any[];
    lineages: any[];
}

@Injectable({
    providedIn: 'root'
})
export class SearchService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:4000/api/search';

    search(query: string): Observable<SearchResultDTO> {
        return this.http.get<SearchResultDTO>(this.apiUrl, { params: { query } });
    }
}
