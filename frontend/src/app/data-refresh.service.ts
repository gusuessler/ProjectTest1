import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DataRefreshService {
    private classesRefresh = new Subject<void>();
    private schoolsRefresh = new Subject<void>();

    classesRefresh$ = this.classesRefresh.asObservable();
    schoolsRefresh$ = this.schoolsRefresh.asObservable();

    triggerClassesRefresh() {
        this.classesRefresh.next();
    }

    triggerSchoolsRefresh() {
        this.schoolsRefresh.next();
    }
}
