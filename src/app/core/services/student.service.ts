import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { AssignProject, Student, StudentCreate } from '../models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/Students`;

  getAll(): Observable<Student[]> {
    return this.http.get<ApiResponse<Student[]>>(this.baseUrl).pipe(map(r => r.data));
  }

  getById(id: number): Observable<Student> {
    return this.http.get<ApiResponse<Student>>(`${this.baseUrl}/${id}`).pipe(map(r => r.data));
  }

  create(dto: StudentCreate): Observable<Student> {
    return this.http.post<ApiResponse<Student>>(this.baseUrl, dto).pipe(map(r => r.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  assign(dto: AssignProject): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/assign`, dto);
  }

  unassign(studentId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${studentId}/unassign`, {});
  }
}
