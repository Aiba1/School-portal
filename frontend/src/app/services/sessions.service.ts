import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ClassSession, SessionCreate, Subject } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SessionsService {
  private readonly API_URL = `${environment.apiUrl}/sessions`;
  private readonly SUBJECTS_URL = `${environment.apiUrl}/subjects`;

  constructor(private http: HttpClient) {}

  getSessions(filters?: {
    day?: string;
    teacher_id?: number;
    student_id?: number;
    subject?: number;
  }): Observable<ClassSession[]> {
    let params = new HttpParams();
    if (filters) {
      if (filters.day) params = params.set('day', filters.day);
      if (filters.teacher_id) params = params.set('teacher_id', filters.teacher_id.toString());
      if (filters.student_id) params = params.set('student_id', filters.student_id.toString());
      if (filters.subject) params = params.set('subject', filters.subject.toString());
    }
    return this.http.get<ClassSession[]>(`${this.API_URL}/`, { params });
  }

  getSession(id: number): Observable<ClassSession> {
    return this.http.get<ClassSession>(`${this.API_URL}/${id}/`);
  }

  createSession(session: SessionCreate): Observable<ClassSession> {
    return this.http.post<ClassSession>(`${this.API_URL}/`, session);
  }

  updateSession(id: number, session: Partial<SessionCreate>): Observable<ClassSession> {
    return this.http.patch<ClassSession>(`${this.API_URL}/${id}/`, session);
  }

  deleteSession(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}/`);
  }

  assignStudents(sessionId: number, studentIds: number[]): Observable<ClassSession> {
    return this.http.post<ClassSession>(`${this.API_URL}/${sessionId}/assign-students/`, {
      student_ids: studentIds
    });
  }

  unassignStudents(sessionId: number, studentIds: number[]): Observable<ClassSession> {
    return this.http.post<ClassSession>(`${this.API_URL}/${sessionId}/unassign-students/`, {
      student_ids: studentIds
    });
  }

  // Subjects
  getSubjects(): Observable<Subject[]> {
    return this.http.get<Subject[]>(`${this.SUBJECTS_URL}/`);
  }

  createSubject(name: string): Observable<Subject> {
    return this.http.post<Subject>(`${this.SUBJECTS_URL}/`, { name });
  }
}
