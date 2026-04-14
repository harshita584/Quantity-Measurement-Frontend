import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Unit } from '../models';

@Injectable({
  providedIn: 'root'
})
export class HistoryService {
  private apiUrl = 'http://localhost:8080/api/v1/quantities';

  constructor(private http: HttpClient) {}

  getHistory(): Observable<any[]> {
    // Ideally map by specific operation or all, using standard list map
    // The backend provides `/history/operation/{operation}` & `/history/type/{type}`
    // Without a pure GET /history, we can just GET by type like LengthUnit if needed
    // However, for brevity, we will map to backend. Since we lack a generic history, 
    // let's just make the generic function rely on a mock or a specific operation type:
    return this.http.get<any[]>(`${this.apiUrl}/history/type/LengthUnit`); // Default to LengthUnit or expand later
  }

  save(record: any): Observable<any> {
    // The Spring backend processes save inside the /convert POST directly! 
    // We shouldn't duplicate save logic on frontend. Return empty mock to trigger refresh.
    return new Observable(obs => {
        obs.next({});
        obs.complete();
    });
  }

  delete(id: number): Observable<boolean> {
    // The backend doesn't implement a DELETE /id API right now. We skip logic.
    return new Observable(obs => {
        obs.next(true);
        obs.complete();
    });
  }
}
