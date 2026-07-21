import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Mentor, MentorCreate } from '../models/mentor.model';

@Injectable({ providedIn: 'root' })
export class MentorService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/Mentors`;

  getAll(): Observable<Mentor[]> {
    return this.http.get<ApiResponse<Mentor[]>>(this.baseUrl).pipe(map(r => r.data));
  }

  getById(id: number): Observable<Mentor> {
    return this.http.get<ApiResponse<Mentor>>(`${this.baseUrl}/${id}`).pipe(map(r => r.data));
  }

  create(dto: MentorCreate): Observable<Mentor> {
    return this.http.post<ApiResponse<Mentor>>(this.baseUrl, dto).pipe(map(r => r.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
