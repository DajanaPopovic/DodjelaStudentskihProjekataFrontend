import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Project, ProjectCreate } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/Projects`;

  getAll(): Observable<Project[]> {
    return this.http.get<ApiResponse<Project[]>>(this.baseUrl).pipe(map(r => r.data));
  }

  getById(id: number): Observable<Project> {
    return this.http.get<ApiResponse<Project>>(`${this.baseUrl}/${id}`).pipe(map(r => r.data));
  }

  create(dto: ProjectCreate): Observable<Project> {
    return this.http.post<ApiResponse<Project>>(this.baseUrl, dto).pipe(map(r => r.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
